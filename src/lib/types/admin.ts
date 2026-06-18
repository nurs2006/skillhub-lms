import type { MaterialType } from "@/lib/types";

export interface UploadedFile {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  type: MaterialType;
  mimeType: string;
  fileSize: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

export interface CourseFormData {
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  level: "beginner" | "intermediate" | "advanced";
  coverGradient: string;
  featured: boolean;
  tags: string;
  objectives: string;
  whatYouWillLearn: string;
  targetAudience: string;
  instructorName: string;
  instructorTitle: string;
  instructorBio: string;
}

export interface LessonFormData {
  title: string;
  slug: string;
  description: string;
  duration: number;
  notes: string;
  order: number;
  videoFileId?: string;
  pdfFileIds: string[];
  presentationFileIds: string[];
}
