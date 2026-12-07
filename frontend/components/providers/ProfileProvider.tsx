'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { UserProfile } from '@/types';
import { useAuth } from './AuthProvider';
import { profileApi } from '@/lib/api/profile';
import { BLANK_USER_PROFILE, profileCompletion } from '@/lib/services/onboardingService';
import { errorMessage } from "@/lib/utils";

type ProfileState = {
  savedProfile: UserProfile;
  draftProfile: UserProfile;
  isLoading: boolean;
  error: string | null;
  updateDraft: (updates: ProfilePatch) => void;
  saveProfile: (profileToSave?: UserProfile) => Promise<void>;
  cancelEdits: () => void;
  refreshProfile: () => Promise<void>;
};

/** A partial profile; identity, targets and skillBaseline are merged field by field. */
export type ProfilePatch = Omit<Partial<UserProfile>, "identity" | "targets" | "skillBaseline"> & {
  identity?: Partial<UserProfile["identity"]>;
  targets?: Partial<UserProfile["targets"]>;
  skillBaseline?: Partial<UserProfile["skillBaseline"]>;
};

const ProfileContext = createContext<ProfileState | null>(null);

export const ProfileProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [savedProfile, setSavedProfile] = useState<UserProfile>(BLANK_USER_PROFILE);
  const [draftProfile, setDraftProfile] = useState<UserProfile>(BLANK_USER_PROFILE);
  const [isLoading, setIsLoading] = useState(true);
  // Which user's profile is already on screen. Background refreshes for the same user must not
  // flip isLoading, because AppLayout replaces the whole page with a spinner while loading.
  const loadedFor = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (authLoading) return;
    
    if (!user) {
      loadedFor.current = null;
      setSavedProfile(BLANK_USER_PROFILE);
      setDraftProfile(BLANK_USER_PROFILE);
      setIsLoading(false);
      return;
    }

    if (loadedFor.current !== user.id) setIsLoading(true);
    setError(null);

    // 1. First hydrate from local cache if present to prevent redirect flicker
    let cachedProfile: UserProfile | null = null;
    if (typeof window !== 'undefined') {
      try {
        // only this account's own cache: a shared key would show the last account's profile to the next one
        const raw = localStorage.getItem(`pathward-user-profile:${user.id}`);
        if (raw) {
          cachedProfile = JSON.parse(raw);
          if (cachedProfile) {
            setSavedProfile(cachedProfile);
            setDraftProfile(cachedProfile);
          }
        }
      } catch (e) {
        console.warn("[PROFILE CACHE READ ERROR]", e);
      }
    }
    // Stale while revalidate: with this account's cached profile on screen there is nothing to wait for, so open the app now
    // and let the server copy replace it. Waiting here is what held the whole app behind a spinner while the free-tier
    // server woke up (up to a minute) on every reload.
    // (only when it says onboarding is done: a cache that says otherwise may be stale, and acting on it would send the user to onboarding)
    if (cachedProfile?.profileCompleted) {
      loadedFor.current = user.id;
      setIsLoading(false);
    }

    try {
      
      // Fetch authoritative profile from backend API
      const dbRes = await profileApi.getProfile();

      let targetsRes = { companies: [] };
      try {
        targetsRes = await profileApi.getTargetCompanies();
      } catch {}

      const isCompleted = dbRes.profile_completed || 
        (typeof document !== 'undefined' && document.cookie.includes('onboarding-complete=true')) ||
        (cachedProfile?.profileCompleted ?? false);

      const finalProfile: UserProfile = {
        ...BLANK_USER_PROFILE,
        identity: {
          ...BLANK_USER_PROFILE.identity,
          fullName: dbRes.full_name || cachedProfile?.identity?.fullName || '',
          email: dbRes.email || user.email || '',
          college: dbRes.university || cachedProfile?.identity?.college || '',
          degree: dbRes.degree || cachedProfile?.identity?.degree || '',
          branch: dbRes.branch || cachedProfile?.identity?.branch || '',
          graduationYear: dbRes.graduation_year || cachedProfile?.identity?.graduationYear || '',
          targetRole: dbRes.target_role || cachedProfile?.identity?.targetRole || '',
          currentSemester: dbRes.current_semester || cachedProfile?.identity?.currentSemester || '',
          driveCycle: dbRes.drive_cycle || cachedProfile?.identity?.driveCycle || '',
          preferredJobType: dbRes.preferred_job_type || cachedProfile?.identity?.preferredJobType || '',
          locationPreference: dbRes.location_preference || cachedProfile?.identity?.locationPreference || '',
        },
        careerTracks: (dbRes.career_tracks && dbRes.career_tracks.length > 0) ? dbRes.career_tracks : (cachedProfile?.careerTracks || []),
        skillBaseline: {
          ...BLANK_USER_PROFILE.skillBaseline,
          ...(dbRes.skill_baseline || cachedProfile?.skillBaseline || {})
        },
        targets: {
          ...BLANK_USER_PROFILE.targets,
          objectives: cachedProfile?.targets?.objectives?.length ? cachedProfile.targets.objectives : BLANK_USER_PROFILE.targets.objectives,
          companies: (targetsRes.companies && targetsRes.companies.length > 0) ? targetsRes.companies : (cachedProfile?.targets?.companies || [])
        },
        completionPercentage: dbRes.completion_percentage || cachedProfile?.completionPercentage || (isCompleted ? 100 : 0),
        profileCompleted: isCompleted,
      };

      setSavedProfile(finalProfile);
      setDraftProfile(finalProfile);
      loadedFor.current = user.id;

      // Persist to local cache
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`pathward-user-profile:${user.id}`, JSON.stringify(finalProfile));
          if (finalProfile.profileCompleted) {
            document.cookie = "onboarding-complete=true; path=/; max-age=31536000";
          }
        } catch {}
      }

    } catch (err) {
      console.warn("[PROFILE LOAD ERROR]", err);
      // If DB/backend fails, preserve existing cached profile or cookie state if available
      const isCookieComplete = typeof document !== 'undefined' && document.cookie.includes('onboarding-complete=true');
      const hasCompletedCache = cachedProfile?.profileCompleted || isCookieComplete;

      const fallbackProfile: UserProfile = cachedProfile || {
        ...BLANK_USER_PROFILE,
        identity: {
          ...BLANK_USER_PROFILE.identity,
          fullName: user.email ? user.email.split('@')[0] : "Learner",
          email: user.email || ''
        },
        profileCompleted: Boolean(hasCompletedCache),
      };

      setSavedProfile(fallbackProfile);
      setDraftProfile(fallbackProfile);
      setError("Unable to sync profile with server");
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.email, authLoading]);

  useEffect(() => {
    // Syncing with the server is what this effect is for: loadProfile shows the cached profile at once,
    // then replaces it with the server's copy.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfile();
  }, [loadProfile]);

  const updateDraft = useCallback((updates: ProfilePatch) => {
    setDraftProfile(prev => ({
      ...prev,
      ...updates,
      identity: {
        ...prev.identity,
        ...(updates.identity || {})
      },
      targets: {
        ...prev.targets,
        ...(updates.targets || {})
      },
      skillBaseline: {
        ...prev.skillBaseline,
        ...(updates.skillBaseline || {})
      }
    }));
  }, []);

  const saveProfile = useCallback(async (profileToSave?: UserProfile) => {
    if (!user) throw new Error("Must be logged in to save profile");
    setError(null);
    
    const targetProfile = profileToSave || draftProfile;

    try {

      // 1. Update auth metadata first
      if (targetProfile.identity?.fullName) {
        const { supabase } = await import('@/lib/supabase/client');
        const { error } = await supabase.auth.updateUser({
          data: { full_name: targetProfile.identity.fullName }
        });
        if (error) console.warn("Supabase auth metadata update failed (likely RLS/config), but DB will still be updated:", error);
      }

      // 2. Persist to Postgres profiles table
      await profileApi.updateProfile({
        full_name: targetProfile.identity?.fullName,
        fullName: targetProfile.identity?.fullName,
        university: targetProfile.identity?.college,
        college: targetProfile.identity?.college,
        degree: targetProfile.identity?.degree,
        branch: targetProfile.identity?.branch,
        graduation_year: targetProfile.identity?.graduationYear,
        graduationYear: targetProfile.identity?.graduationYear,
        current_semester: targetProfile.identity?.currentSemester,
        currentSemester: targetProfile.identity?.currentSemester,
        drive_cycle: targetProfile.identity?.driveCycle,
        driveCycle: targetProfile.identity?.driveCycle,
        target_role: targetProfile.identity?.targetRole,
        targetRole: targetProfile.identity?.targetRole,
        preferred_job_type: targetProfile.identity?.preferredJobType,
        preferredJobType: targetProfile.identity?.preferredJobType,
        location_preference: targetProfile.identity?.locationPreference,
        locationPreference: targetProfile.identity?.locationPreference,
        career_tracks: targetProfile.careerTracks,
        careerTracks: targetProfile.careerTracks,
        completion_percentage: profileCompletion(targetProfile),
        completionPercentage: profileCompletion(targetProfile)
      });


      // Refresh canonical state by performing a fresh SELECT from Supabase
      await loadProfile();

    } catch (err) {
      console.error("[PROFILE SAVE ERROR]", err);
      setError(errorMessage(err) || "Failed to save profile");
      throw err;
    }
  }, [user, draftProfile, loadProfile]);

  const cancelEdits = useCallback(() => {
    setDraftProfile(savedProfile);
    setError(null);
  }, [savedProfile]);

  return (
    <ProfileContext.Provider value={{
      savedProfile,
      draftProfile,
      isLoading,
      error,
      updateDraft,
      saveProfile,
      cancelEdits,
      refreshProfile: loadProfile
    }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
};
