import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getAuthSecret } from "@/app/lib/auth";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "dishes", "uploaded");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 25 * 1024 * 1024; // 25MB for video
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4"];
const MAX_WIDTH = 1200;
const WEBP_QUALITY = 80;

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: getAuthSecret() });
    if (token?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const imageUrl = formData.get("url") as string | null;

    let finalPath: string;

    if (imageUrl) {
      if (
        !imageUrl.startsWith("https://") &&
        !imageUrl.startsWith("/dishes/")
      ) {
        return NextResponse.json(
          { error: "URL must be an HTTPS URL or a local /dishes/ path" },
          { status: 400 }
        );
      }
      finalPath = imageUrl;
    } else if (file) {
      const isVideo = file.type === "video/mp4" || file.name.toLowerCase().endsWith(".mp4");
      
      if (!isVideo && !ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: "Only JPEG, PNG, WebP, AVIF images and MP4 videos are allowed" },
          { status: 400 }
        );
      }

      if (isVideo) {
        if (file.size > MAX_VIDEO_SIZE) {
          return NextResponse.json(
            { error: "Video file too large. Maximum 25MB." },
            { status: 400 }
          );
        }

        await fs.mkdir(UPLOAD_DIR, { recursive: true });

        const ext = ".mp4";
        const baseName = file.name.replace(/\.mp4$/i, "").replace(/[^a-zA-Z0-9_-]/g, "_");
        const uniqueName = `${baseName}-${Date.now()}${ext}`;
        const outputPath = path.join(UPLOAD_DIR, uniqueName);

        const buffer = Buffer.from(await file.arrayBuffer());
        await fs.writeFile(outputPath, buffer);

        finalPath = `/dishes/uploaded/${uniqueName}`;
      } else {
        if (file.size > MAX_IMAGE_SIZE) {
          return NextResponse.json(
            { error: "Image file too large. Maximum 5MB." },
            { status: 400 }
          );
        }

        await fs.mkdir(UPLOAD_DIR, { recursive: true });

        const ext = path.extname(file.name) || ".jpg";
        const baseName = file.name.replace(ext, "").replace(/[^a-zA-Z0-9_-]/g, "_");
        const uniqueName = `${baseName}-${Date.now()}.webp`;
        const outputPath = path.join(UPLOAD_DIR, uniqueName);

        const buffer = Buffer.from(await file.arrayBuffer());

        await sharp(buffer)
          .resize(MAX_WIDTH, undefined, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: WEBP_QUALITY })
          .toFile(outputPath);

        finalPath = `/dishes/uploaded/${uniqueName}`;
      }
    } else {
      return NextResponse.json(
        { error: "Provide either a file upload or an image URL" },
        { status: 400 }
      );
    }

    return NextResponse.json({ path: finalPath });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
