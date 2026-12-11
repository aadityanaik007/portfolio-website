import fs from "node:fs";
import path from "node:path";

export type Portrait = {
  src: string;
  width: number;
  height: number;
  /** Compressed cut-out for the WebGL effect (public/me-gl.webp), when present. */
  glSrc?: string;
  /** Depth map for the WebGL effect (public/me-depth.png), when present. */
  depthSrc?: string;
};

const publicFile = (name: string) => path.join(process.cwd(), "public", name);

/**
 * Reads public/me.png (a cut-out portrait with a transparent background) and returns its
 * size, or null when it doesn't exist yet so the hero shows a placeholder.
 * All three files are produced by `uv run scripts/portrait.py <photo>`.
 */
export function getPortrait(): Portrait | null {
  const file = publicFile("me.png");
  if (!fs.existsSync(file)) return null;

  // PNG stores width and height as big-endian integers in the IHDR chunk, bytes 16 to 23.
  const header = Buffer.alloc(24);
  const fd = fs.openSync(file, "r");
  try {
    fs.readSync(fd, header, 0, 24, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (header.toString("ascii", 1, 4) !== "PNG") return null;

  return {
    src: "/me.png",
    width: header.readUInt32BE(16),
    height: header.readUInt32BE(20),
    glSrc: fs.existsSync(publicFile("me-gl.webp")) ? "/me-gl.webp" : undefined,
    depthSrc: fs.existsSync(publicFile("me-depth.png")) ? "/me-depth.png" : undefined,
  };
}
