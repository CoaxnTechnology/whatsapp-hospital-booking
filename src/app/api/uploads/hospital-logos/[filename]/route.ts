import { readFile } from "fs/promises";
import path from "path";
import { NextRequest } from "next/server";

// Reads straight from disk per-request — unlike files under /public, this
// isn't snapshotted at build time, so logos uploaded after the server
// started are served without needing a restart.
const LOGO_DIR = path.join(process.cwd(), "uploads", "hospital-logos");
const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const match = /^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/.exec(filename);
  if (!match) return new Response("Not found", { status: 404 });

  try {
    const buffer = await readFile(path.join(LOGO_DIR, filename));
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": CONTENT_TYPE_BY_EXT[match[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
