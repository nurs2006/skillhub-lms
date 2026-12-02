import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/server/with-admin";
import path from "path";
import { writeFile } from "fs/promises";
import {
  addUpload,
  ensureUploadDirs,
  getUploadsDir,
} from "@/lib/db/store";
import { validateFile, getUploadSubdir, contentMatchesType } from "@/lib/utils/file-validation";
import { formatFileSize } from "@/lib/utils/format-file-size";
import { generateId } from "@/lib/utils/slugify";
import type { UploadFileType } from "@/lib/utils/file-validation";

export const runtime = "nodejs";

async function handlePOST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const type = formData.get("type") as UploadFileType | null;

    if (!file || !type) {
      return NextResponse.json(
        { error: "File and type are required" },
        { status: 400 }
      );
    }

    if (!["video", "pdf", "presentation"].includes(type)) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    const validation = validateFile(file, type);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    await ensureUploadDirs();

    const ext = path.extname(file.name).toLowerCase();
    const filename = `${generateId("file")}${ext}`;
    const subdir = getUploadSubdir(type);
    const filePath = path.join(getUploadsDir(subdir), filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!contentMatchesType(buffer, type)) {
      return NextResponse.json(
        { error: "File content does not match its type" },
        { status: 400 }
      );
    }
    await writeFile(filePath, buffer);

    const upload = await addUpload({
      id: generateId("upload"),
      filename,
      originalName: file.name,
      url: `/uploads/${subdir}/${filename}`,
      type,
      mimeType: file.type || "application/octet-stream",
      fileSize: formatFileSize(file.size),
      fileSizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    });

    return NextResponse.json(upload, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export const POST = withAdmin(handlePOST, "upload_file");
