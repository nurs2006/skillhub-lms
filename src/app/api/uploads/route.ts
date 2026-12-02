import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/server/with-admin";
import { readUploads, deleteUpload } from "@/lib/db/store";

async function handleGET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    let uploads = await readUploads();

    if (type && ["video", "pdf", "presentation"].includes(type)) {
      uploads = uploads.filter((u) => u.type === type);
    }

    return NextResponse.json(uploads);
  } catch (error) {
    console.error("GET /api/uploads:", error);
    return NextResponse.json({ error: "Failed to fetch uploads" }, { status: 500 });
  }
}

async function handleDELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Upload ID required" }, { status: 400 });
    }

    const deleted = await deleteUpload(id);
    if (!deleted) {
      return NextResponse.json({ error: "Upload not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/uploads:", error);
    return NextResponse.json({ error: "Failed to delete upload" }, { status: 500 });
  }
}

export const runtime = "nodejs";

export const GET = withAdmin(handleGET);
export const DELETE = withAdmin(handleDELETE, "delete_upload");
