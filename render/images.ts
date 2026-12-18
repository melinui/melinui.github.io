// Photo files: finds the two web sizes of a photo and reads their real
// pixel sizes from the JPEG files, so content only has to name the photo.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ContentError } from "./content.ts";

export interface Size {
  width: number;
  height: number;
}

/** Both sizes of one photo, as `npm run images` makes them. */
export interface Photo {
  /** "/img/adventures/spain/huesca_arena" (add -800.jpg / -1600.jpg) */
  base: string;
  small: Size; // the -800.jpg file
  large: Size; // the -1600.jpg file
  /** width / height */
  ratio: number;
  portrait: boolean;
}

/**
 * Reads the pixel size from a JPEG's header (its "start of frame" marker),
 * without decoding the image. Photos made by scripts/optimize-images.sh are
 * already rotated upright, so this is the size they display at.
 */
function jpegSize(bytes: Uint8Array, file: string): Size {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error(`${file} is not a JPEG`);
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) throw new Error(`${file}: unexpected data in the JPEG header`);
    const marker = bytes[i + 1];
    // Markers with no length field.
    if (marker === 0xff) { i += 1; continue; }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) { i += 2; continue; }
    // SOF0-SOF15 hold the size (C4, C8 and CC are other tables with the same prefix).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return {
        height: (bytes[i + 5] << 8) | bytes[i + 6],
        width: (bytes[i + 7] << 8) | bytes[i + 8],
      };
    }
    i += 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
  }
  throw new Error(`${file}: no image size found in the JPEG header`);
}

// Sizes are cached per file and modification time: the dev server renders
// pages on every request, and reading 50+ photos each time adds up.
const cache = new Map<string, { mtime: number; size: Size }>();

function sizeOf(path: string): Size {
  const mtime = statSync(path).mtimeMs;
  const hit = cache.get(path);
  if (hit && hit.mtime === mtime) return hit.size;
  const size = jpegSize(readFileSync(path), path);
  cache.set(path, { mtime, size });
  return size;
}

/**
 * Looks up a photo named in content, e.g. "spain/huesca_arena", which must
 * exist as public/img/adventures/spain/huesca_arena-800.jpg and -1600.jpg.
 * `where` says which content file and field named it, for error messages.
 */
export function photo(root: string, name: string, where: string): Photo {
  const base = `/img/adventures/${name}`;
  const missing: string[] = [];
  const files = ["800", "1600"].map((w) => {
    const path = join(root, "public", `${base}-${w}.jpg`);
    if (!existsSync(path)) missing.push(`public${base}-${w}.jpg`);
    return path;
  });
  if (missing.length) {
    throw new ContentError(
      where,
      `photo "${name}" not found: ${missing.join(" and ")} missing. Make the files with: npm run images -- <your-folder> public/img/adventures/<trip>`,
    );
  }
  const [small, large] = files.map(sizeOf);
  const ratio = large.width / large.height;
  return { base, small, large, ratio, portrait: ratio < 1 };
}
