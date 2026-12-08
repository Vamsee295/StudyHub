"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { MemberHelp } from "@/components/help/MemberHelp";
import { PublicHelp } from "@/components/help/PublicHelp";

// Signed-in learners get help for their study workflow; visitors get an overview of StudyHub and sign-in help.
export default function HelpPage() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-dvh" aria-busy="true" />;
  return user ? <MemberHelp /> : <PublicHelp />;
}
