import type { TeamMember, PlatformStats, StudentProfile } from "@/lib/types";

export const platformStats: PlatformStats = {
  students: 12500,
  courses: 1,
  lessons: 8,
  instructors: 1,
};

export const teamMembers: TeamMember[] = [
  {
    id: "team-1",
    name: "Alex Thompson",
    role: "Founder & CEO",
    bio: "Former ed-tech executive passionate about making quality education accessible to everyone.",
    avatar: "AT",
  },
  {
    id: "team-2",
    name: "Priya Sharma",
    role: "Head of Curriculum",
    bio: "Instructional designer with 10+ years creating engaging online learning experiences.",
    avatar: "PS",
  },
  {
    id: "team-3",
    name: "David Kim",
    role: "Lead Developer",
    bio: "Full-stack engineer building scalable platforms that power the future of online education.",
    avatar: "DK",
  },
  {
    id: "team-4",
    name: "Lisa Nguyen",
    role: "Student Success Manager",
    bio: "Dedicated to helping learners achieve their goals and providing exceptional support.",
    avatar: "LN",
  },
];

export const defaultStudent: StudentProfile = {
  id: "student-1",
  name: "Zhigerli Nursulu",
  email: "student@skillub.com",
  avatar: "ZH",
  joinedDate: "2025-09-15",
  bio: "Lifelong learner passionate about productivity tools and data skills.",
};
