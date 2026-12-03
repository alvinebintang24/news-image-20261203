// news-image-20261203 entry (Node 22, standard library only).
// Competition: "Sum up 3 December's world news in one image" (make.fun).
// Opens 2026-12-03T00:00:00Z, closes 2026-12-05T00:00:00Z. Free entry, $100 pool.
//
// The entry is a single front-page image, built offline in this session and
// shipped as entry.png beside this file. This program copies it to the
// output directory the grader reads, then prints a warning on stderr if the
// image is past the gate limits (1 MiB, 1024x1024), so a local run shows it
// before anyone submits.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const SRC = new URL("./entry.png", import.meta.url);
const DEST = join(OUT_DIR, "entry.png");

copyFileSync(SRC, DEST);

const bytes = statSync(DEST).size;
const size = pngSize(readFileSync(DEST));
const problems: string[] = [];
if (bytes > 1_048_576) problems.push(`entry.png is ${bytes} bytes (max 1,048,576)`);
if (size === null) problems.push("entry.png is not a PNG whose size can be read");
else if (size.width > 1024 || size.height > 1024) {
  problems.push(`entry.png is ${size.width}x${size.height} px (max 1024x1024)`);
}
if (problems.length > 0) {
  console.error(`main.ts: copied entry.png (${bytes} bytes), but the gate refuses it:`);
  for (const p of problems) console.error(`  ${p}`);
} else {
  console.error(`main.ts: copied entry.png (${bytes} bytes, ${size!.width}x${size!.height} px)`);
}

/** Width and height from a PNG's IHDR chunk, or null when it is not a PNG. */
function pngSize(b: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !magic.every((v, i) => b[i] === v)) return null;
  if (b.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
