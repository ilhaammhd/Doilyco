import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const entries = formData.getAll("files");

    if (!entries || entries.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one image file." },
        { status: 400 }
      );
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    const urls: string[] = [];

    for (const entry of entries) {
      if (!(entry instanceof File)) continue;
      if (!entry.type.startsWith("image/")) continue;

      const extFromName = path.extname(entry.name || "").toLowerCase();
      const safeExt =
        extFromName && /^\.[a-z0-9]{2,5}$/.test(extFromName)
          ? extFromName
          : ".jpg";

      const base = (path.basename(entry.name || "photo", extFromName) || "photo")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 36);

      const unique = crypto.randomBytes(4).toString("hex");
      const filename = `${Date.now()}-${base || "img"}-${unique}${safeExt}`;
      const filePath = path.join(UPLOAD_DIR, filename);

      const buffer = Buffer.from(await entry.arrayBuffer());
      fs.writeFileSync(filePath, buffer);
      urls.push(`/uploads/${filename}`);
    }

    if (urls.length === 0) {
      return NextResponse.json(
        { error: "No valid image files were uploaded." },
        { status: 400 }
      );
    }

    return NextResponse.json({ urls }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Image upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
