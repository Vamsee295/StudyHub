import { HelpFrame } from "./HelpFrame";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Help — StudyHub",
  description: "What StudyHub is, how it works, and answers to common questions about accounts, practice, the SQL Lab, the AI assistant and your data.",
};

export default function HelpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HelpFrame>{children}</HelpFrame>;
}
