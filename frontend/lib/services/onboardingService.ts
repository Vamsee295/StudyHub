import { UserProfile } from '@/types';
import { profileApi } from '@/lib/api/profile';

const DRAFT_KEY = 'pathward-onboarding-draft';
const PROFILE_KEY = 'pathward-user-profile';

export const BLANK_USER_PROFILE: UserProfile = {
  identity: {
    fullName: "",
    email: "",
    college: "",
    degree: "B.Tech — Computer Science & Engineering",
    branch: "Computer Science & Engineering",
    graduationYear: "2026",
    currentSemester: "Final Year",
    driveCycle: "Campus & Off-Campus 2026–27",
    targetRole: "Software Development Engineer (SDE-1)",
    preferredJobType: "Full-Time Campus & Off-Campus",
    locationPreference: "Bangalore / Hyderabad / Pune / Remote",
    avatarUrl: ""
  },
  careerTracks: ["Software Engineer"],
  skillBaseline: {
    programming: "Beginner",
    dsa: "Beginner",
    sql: "Beginner",
    coreCS: "Beginner",
    aptitude: "Beginner"
  },
  targets: {
    objectives: ["Campus Placements"],
    companies: []
  },
  profileCompleted: false,
  completionPercentage: 0,
  updatedAt: new Date().toISOString()
};

export const DEFAULT_USER_PROFILE = BLANK_USER_PROFILE;

/** Share of the profile's fields that are filled in (avatar and branch are optional). Measured, never stored as a
 *  fixed 100, so "Profile complete" can't claim a field is filled when it shows "—". */
export function profileCompletion(p: Partial<UserProfile>): number {
  const id = p.identity;
  const fields = [
    id?.fullName, id?.email, id?.college, id?.degree, id?.currentSemester, id?.graduationYear, id?.driveCycle,
    id?.targetRole, id?.preferredJobType, id?.locationPreference,
    p.careerTracks?.length, p.targets?.objectives?.length, p.targets?.companies?.length,
  ];
  return Math.round((100 * fields.filter((f) => (typeof f === "string" ? f.trim() : f)).length) / fields.length);
}

export const onboardingService = {
  // LocalStorage methods for draft
  saveDraft(data: Partial<UserProfile>) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    }
  },

  getDraft(): Partial<UserProfile> | null {
    if (typeof window !== 'undefined') {
      const data = localStorage.getItem(DRAFT_KEY);
      if (data) {
        try {
          return JSON.parse(data);
        } catch (e) {
          console.error('Failed to parse onboarding draft:', e);
          return null;
        }
      }
    }
    return null;
  },

  clearDraft() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DRAFT_KEY);
    }
  },

  // Save the final completed profile
  async completeOnboarding(profile: UserProfile, userId?: string): Promise<void> {
    const finalProfile: UserProfile = {
      ...profile,
      profileCompleted: true,
      onboardingCompletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completionPercentage: profileCompletion(profile)
    };

    if (typeof window !== 'undefined') {
      if (userId) {
        localStorage.setItem(`${PROFILE_KEY}:${userId}`, JSON.stringify(finalProfile));
      }
      // Set a cookie so middleware knows onboarding is complete
      document.cookie = "onboarding-complete=true; path=/; max-age=31536000"; // 1 year
      this.clearDraft();
    }
    
    try {
      await profileApi.completeOnboarding({
        identity: {
          fullName: profile.identity?.fullName || "",
          university: profile.identity?.college || "",
          college: profile.identity?.college || "",
          degree: profile.identity?.degree || "B.Tech",
          branch: profile.identity?.branch || "CSE",
          graduationYear: profile.identity?.graduationYear || "2026",
          driveCycle: profile.identity?.driveCycle || "Campus 2026",
          targetRole: profile.identity?.targetRole || profile.careerTracks?.[0] || "Software Engineer"
        },
        tracks: {
          selectedPathIds: profile.careerTracks || [],
          primaryPathId: profile.careerTracks?.[0] || null
        },
        baseline: {
          programming: profile.skillBaseline?.programming || "Intermediate",
          dsa: profile.skillBaseline?.dsa || "Intermediate",
          sql: profile.skillBaseline?.sql || "Beginner",
          coreCS: profile.skillBaseline?.coreCS || "Beginner",
          aptitude: profile.skillBaseline?.aptitude || "Intermediate"
        },
        targets: {
          placementObjective: profile.targets?.objectives?.[0] || "Campus Placements",
          companyIds: profile.targets?.companies || []
        }
      });
    } catch (e) {
      console.error("Failed to sync profile to backend", e);
    }
  },
};
