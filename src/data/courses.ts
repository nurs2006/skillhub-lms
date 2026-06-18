import type { Instructor } from "@/lib/types";

export const defaultInstructor: Instructor = {
  id: "instructor-1",
  name: "Dr. Sarah Mitchell",
  title: "Senior Data Analyst & Excel Expert",
  bio: "Dr. Sarah Mitchell has over 15 years of experience teaching data analysis and spreadsheet skills at leading universities and corporations. She specializes in making complex Excel concepts accessible to beginners.",
  avatar: "SM",
  coursesCount: 3,
  studentsCount: 12500,
};

export const excelLessons = [
  {
    id: "lesson-1",
    slug: "introduction-to-excel",
    title: "Introduction to Excel",
    description:
      "Discover what Microsoft Excel is, why it matters in the workplace, and how spreadsheets power modern business decisions.",
    duration: 25,
    order: 1,
    hasVideo: true,
    notes:
      "Excel is a powerful spreadsheet application developed by Microsoft. It is used worldwide for data organization, calculation, analysis, and visualization. In this lesson, you will learn the fundamental concepts that form the foundation of all Excel work.",
    materials: [
      {
        id: "mat-1-1",
        type: "video" as const,
        title: "Welcome to Excel",
        url: "/placeholders/video-intro.mp4",
        fileSize: "45 MB",
      },
      {
        id: "mat-1-2",
        type: "pdf" as const,
        title: "Introduction to Excel - Study Guide",
        url: "/placeholders/lesson-1-guide.pdf",
        fileSize: "2.1 MB",
      },
      {
        id: "mat-1-3",
        type: "presentation" as const,
        title: "Introduction to Excel - Slides",
        url: "/placeholders/lesson-1-slides.pptx",
        fileSize: "4.5 MB",
      },
    ],
  },
  {
    id: "lesson-2",
    slug: "excel-interface",
    title: "Excel Interface",
    description:
      "Navigate the Excel workspace confidently — ribbons, toolbars, cells, rows, columns, and sheets.",
    duration: 30,
    order: 2,
    hasVideo: true,
    notes:
      "The Excel interface consists of the ribbon, formula bar, worksheet grid, and status bar. Understanding where everything is located will dramatically speed up your workflow.",
    materials: [
      {
        id: "mat-2-1",
        type: "video" as const,
        title: "Navigating the Excel Interface",
        url: "/placeholders/video-interface.mp4",
        fileSize: "52 MB",
      },
      {
        id: "mat-2-2",
        type: "pdf" as const,
        title: "Excel Interface Reference Sheet",
        url: "/placeholders/lesson-2-guide.pdf",
        fileSize: "1.8 MB",
      },
      {
        id: "mat-2-3",
        type: "presentation" as const,
        title: "Excel Interface - Slides",
        url: "/placeholders/lesson-2-slides.pptx",
        fileSize: "3.9 MB",
      },
    ],
  },
  {
    id: "lesson-3",
    slug: "data-entry-and-editing",
    title: "Data Entry and Editing",
    description:
      "Master entering, editing, and managing data efficiently using keyboard shortcuts and best practices.",
    duration: 35,
    order: 3,
    hasVideo: true,
    notes:
      "Efficient data entry is the backbone of spreadsheet work. Learn techniques for entering numbers, text, and dates, as well as using AutoFill and Flash Fill to save time.",
    materials: [
      {
        id: "mat-3-1",
        type: "video" as const,
        title: "Data Entry Techniques",
        url: "/placeholders/video-data-entry.mp4",
        fileSize: "48 MB",
      },
      {
        id: "mat-3-2",
        type: "pdf" as const,
        title: "Data Entry Practice Exercises",
        url: "/placeholders/lesson-3-exercises.pdf",
        fileSize: "2.4 MB",
      },
      {
        id: "mat-3-3",
        type: "presentation" as const,
        title: "Data Entry - Slides",
        url: "/placeholders/lesson-3-slides.pptx",
        fileSize: "4.1 MB",
      },
    ],
  },
  {
    id: "lesson-4",
    slug: "formulas-and-functions",
    title: "Formulas and Functions",
    description:
      "Build powerful calculations with formulas, functions like SUM, AVERAGE, IF, and VLOOKUP.",
    duration: 45,
    order: 4,
    hasVideo: true,
    notes:
      "Formulas begin with an equals sign (=) and can reference other cells. Functions are pre-built formulas that perform specific calculations. This lesson covers the most essential functions every Excel user must know.",
    materials: [
      {
        id: "mat-4-1",
        type: "video" as const,
        title: "Essential Formulas & Functions",
        url: "/placeholders/video-formulas.mp4",
        fileSize: "62 MB",
      },
      {
        id: "mat-4-2",
        type: "pdf" as const,
        title: "Formula Reference Cheat Sheet",
        url: "/placeholders/lesson-4-cheatsheet.pdf",
        fileSize: "1.5 MB",
      },
      {
        id: "mat-4-3",
        type: "presentation" as const,
        title: "Formulas & Functions - Slides",
        url: "/placeholders/lesson-4-slides.pptx",
        fileSize: "5.2 MB",
      },
    ],
  },
  {
    id: "lesson-5",
    slug: "table-formatting",
    title: "Table Formatting",
    description:
      "Transform raw data into professional, readable tables with formatting, styles, and conditional formatting.",
    duration: 30,
    order: 5,
    hasVideo: false,
    notes:
      "Good formatting makes your data easier to read and understand. Learn about cell styles, borders, number formats, and conditional formatting rules that highlight important data automatically.",
    materials: [
      {
        id: "mat-5-1",
        type: "pdf" as const,
        title: "Table Formatting Guide",
        url: "/placeholders/lesson-5-guide.pdf",
        fileSize: "3.2 MB",
      },
      {
        id: "mat-5-2",
        type: "presentation" as const,
        title: "Table Formatting - Slides",
        url: "/placeholders/lesson-5-slides.pptx",
        fileSize: "4.8 MB",
      },
    ],
  },
  {
    id: "lesson-6",
    slug: "charts-and-visualization",
    title: "Charts and Visualization",
    description:
      "Create compelling charts and graphs to communicate data insights visually and effectively.",
    duration: 40,
    order: 6,
    hasVideo: false,
    notes:
      "Charts transform numbers into visual stories. This lesson covers column charts, line charts, pie charts, and best practices for choosing the right chart type for your data.",
    materials: [
      {
        id: "mat-6-1",
        type: "pdf" as const,
        title: "Chart Creation Workbook",
        url: "/placeholders/lesson-6-workbook.pdf",
        fileSize: "2.8 MB",
      },
      {
        id: "mat-6-2",
        type: "presentation" as const,
        title: "Charts & Visualization - Slides",
        url: "/placeholders/lesson-6-slides.pptx",
        fileSize: "6.1 MB",
      },
    ],
  },
  {
    id: "lesson-7",
    slug: "data-analysis",
    title: "Data Analysis",
    description:
      "Use Excel's built-in analysis tools — sorting, filtering, pivot tables, and data validation.",
    duration: 50,
    order: 7,
    hasVideo: false,
    notes:
      "Data analysis tools help you extract meaningful insights from large datasets. Pivot tables are one of Excel's most powerful features — they let you summarize and explore data interactively.",
    materials: [
      {
        id: "mat-7-1",
        type: "pdf" as const,
        title: "Data Analysis Techniques",
        url: "/placeholders/lesson-7-guide.pdf",
        fileSize: "3.5 MB",
      },
      {
        id: "mat-7-2",
        type: "presentation" as const,
        title: "Data Analysis - Slides",
        url: "/placeholders/lesson-7-slides.pptx",
        fileSize: "5.7 MB",
      },
    ],
  },
  {
    id: "lesson-8",
    slug: "final-project",
    title: "Final Project",
    description:
      "Apply everything you've learned in a comprehensive real-world project building a complete business report.",
    duration: 60,
    order: 8,
    hasVideo: false,
    notes:
      "Congratulations on reaching the final project! You will create a complete sales analysis report using formulas, formatting, charts, and pivot tables. This project demonstrates your mastery of Excel fundamentals.",
    materials: [
      {
        id: "mat-8-1",
        type: "pdf" as const,
        title: "Final Project Brief",
        url: "/placeholders/lesson-8-brief.pdf",
        fileSize: "1.9 MB",
      },
      {
        id: "mat-8-2",
        type: "pdf" as const,
        title: "Project Template Workbook",
        url: "/placeholders/lesson-8-template.pdf",
        fileSize: "4.2 MB",
      },
      {
        id: "mat-8-3",
        type: "presentation" as const,
        title: "Final Project - Slides",
        url: "/placeholders/lesson-8-slides.pptx",
        fileSize: "3.3 MB",
      },
    ],
  },
];

export const courses = [
  {
    id: "course-excel",
    slug: "excel-from-scratch",
    title: "Excel from Scratch",
    description:
      "Learn Microsoft Excel from basic operations to practical data analysis. This comprehensive course takes you from absolute beginner to confident Excel user through hands-on lessons, real-world exercises, and a capstone project.",
    shortDescription:
      "Learn Microsoft Excel from basic operations to practical data analysis.",
    coverImage: "/images/courses/excel-cover.jpg",
    coverGradient: "from-brand-600 via-brand-500 to-emerald-400",
    category: "Business & Productivity",
    categoryId: "business",
    level: "beginner" as const,
    duration: "5 hours 15 min",
    totalDurationMinutes: 315,
    lessons: excelLessons,
    instructor: defaultInstructor,
    featured: true,
    enrolledCount: 3847,
    rating: 4.8,
    reviewCount: 512,
    tags: ["Excel", "Spreadsheets", "Data Analysis", "Office Skills"],
    objectives: [
      "Navigate the Excel interface with confidence",
      "Enter, edit, and organize data efficiently",
      "Create and use formulas and functions",
      "Format professional-looking tables and reports",
      "Build charts and visualizations",
      "Analyze data with sorting, filtering, and pivot tables",
      "Complete a real-world business project",
    ],
    whatYouWillLearn: [
      "Master the Excel interface and navigation",
      "Work with cells, rows, columns, and worksheets",
      "Use essential formulas and functions",
      "Format data professionally",
      "Create charts and visualizations",
      "Analyze data with built-in tools",
      "Build a complete business report from scratch",
    ],
    targetAudience: [
      "Complete beginners with no prior Excel experience",
      "Students preparing for academic or professional work",
      "Office workers looking to improve productivity",
      "Anyone who wants to build confidence with spreadsheets",
    ],
  },
];
