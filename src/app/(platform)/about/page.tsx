import type { Metadata } from "next";
import { AboutContent } from "@/components/about/AboutContent";
import { getTeamMembers } from "@/lib/api/courses";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about SkillHub's mission, goals, and team",
};

export default async function AboutPage() {
  const teamMembers = await getTeamMembers();

  return <AboutContent teamMembers={teamMembers} />;
}
