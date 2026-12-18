// Minimal type declarations for the few Node APIs the renderer uses.
//
// The project has no @types/node (nothing else needs it), so instead of
// adding a dependency these declare just what render/ calls. If @types/node
// is ever installed, delete this file.
declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
  export function readFileSync(path: string): Uint8Array;
  export function readdirSync(path: string): string[];
  export function existsSync(path: string): boolean;
  export function statSync(path: string): { mtimeMs: number };
}

declare module "node:path" {
  export function join(...parts: string[]): string;
  export function relative(from: string, to: string): string;
  export function basename(path: string, suffix?: string): string;
}
