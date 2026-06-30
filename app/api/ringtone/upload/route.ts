import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getAuthSecret } from "@/app/lib/auth";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "ringtones", "uploaded");
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB
const ALLOWED_TYPES = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/x-wav"];

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: getAuthSecret() });
    if (token?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Provide an audio file upload" },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    const isAllowedExt = [".mp3", ".wav", ".ogg"].includes(ext);
    const isAllowedMime = ALLOWED_TYPES.includes(file.type);

    if (!isAllowedExt && !isAllowedMime) {
      return NextResponse.json(
        { error: "Only MP3, WAV, and OGG audio files are allowed" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum 15MB." },
        { status: 400 }
      );
    }

    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    const baseName = file.name.replace(ext, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const uniqueName = `${baseName}-${Date.now()}${ext || ".mp3"}`;
    const outputPath = path.join(UPLOAD_DIR, uniqueName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(outputPath, buffer);

    const finalPath = `/ringtones/uploaded/${uniqueName}`;
    return NextResponse.json({ path: finalPath });
  } catch (error) {
    console.error("Ringtone upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
