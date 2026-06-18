import type { Category } from "@/lib/types";

export const categories: Category[] = [
  {
    id: "business",
    name: "Business & Productivity",
    slug: "business",
    description: "Excel, project management, and workplace skills",
    icon: "Briefcase",
    courseCount: 1,
  },
  {
    id: "programming",
    name: "Programming",
    slug: "programming",
    description: "Software development and coding fundamentals",
    icon: "Code",
    courseCount: 0,
  },
  {
    id: "design",
    name: "Design",
    slug: "design",
    description: "UI/UX, graphic design, and creative tools",
    icon: "Palette",
    courseCount: 0,
  },
  {
    id: "data-science",
    name: "Data Science",
    slug: "data-science",
    description: "Analytics, machine learning, and statistics",
    icon: "BarChart3",
    courseCount: 0,
  },
  {
    id: "marketing",
    name: "Marketing",
    slug: "marketing",
    description: "Digital marketing, SEO, and social media",
    icon: "Megaphone",
    courseCount: 0,
  },
  {
    id: "languages",
    name: "Languages",
    slug: "languages",
    description: "Learn new languages for work and travel",
    icon: "Globe",
    courseCount: 0,
  },
];
