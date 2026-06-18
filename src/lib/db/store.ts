import fs from "fs/promises";
import path from "path";
import type { Course } from "@/lib/types";
import type { UploadedFile } from "@/lib/types/admin";
import { courses as seedCourses } from "@/data/courses";

const DB_DIR = path.join(process.cwd(), "data");
const COURSES_FILE = path.join(DB_DIR, "courses-db.json");
const UPLOADS_FILE = path.join(DB_DIR, "uploads-db.json");

async function ensureDb(): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });

  try {
    await fs.access(COURSES_FILE);
  } catch {
    await fs.writeFile(COURSES_FILE, JSON.stringify(seedCourses, null, 2), "utf-8");
  }

  try {
    await fs.access(UPLOADS_FILE);
  } catch {
    await fs.writeFile(UPLOADS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export async function readCourses(): Promise<Course[]> {
  await ensureDb();
  const data = await fs.readFile(COURSES_FILE, "utf-8");
  return JSON.parse(data) as Course[];
}

export async function writeCourses(courses: Course[]): Promise<void> {
  await ensureDb();
  await fs.writeFile(COURSES_FILE, JSON.stringify(courses, null, 2), "utf-8");
}

export async function readUploads(): Promise<UploadedFile[]> {
  await ensureDb();
  const data = await fs.readFile(UPLOADS_FILE, "utf-8");
  return JSON.parse(data) as UploadedFile[];
}

export async function writeUploads(uploads: UploadedFile[]): Promise<void> {
  await ensureDb();
  await fs.writeFile(UPLOADS_FILE, JSON.stringify(uploads, null, 2), "utf-8");
}

export async function addUpload(upload: UploadedFile): Promise<UploadedFile> {
  const uploads = await readUploads();
  uploads.push(upload);
  await writeUploads(uploads);
  return upload;
}

export async function deleteUpload(id: string): Promise<boolean> {
  const uploads = await readUploads();
  const index = uploads.findIndex((u) => u.id === id);
  if (index === -1) return false;

  const [removed] = uploads.splice(index, 1);
  await writeUploads(uploads);

  const filePath = path.join(process.cwd(), "public", removed.url);
  try {
    await fs.unlink(filePath);
  } catch {
    // file may already be missing
  }

  return true;
}

export async function getUploadById(id: string): Promise<UploadedFile | undefined> {
  const uploads = await readUploads();
  return uploads.find((u) => u.id === id);
}

export function getUploadsDir(type: string): string {
  return path.join(process.cwd(), "public", "uploads", type);
}

export async function ensureUploadDirs(): Promise<void> {
  for (const dir of ["videos", "pdfs", "presentations"]) {
    await fs.mkdir(getUploadsDir(dir), { recursive: true });
  }
}
