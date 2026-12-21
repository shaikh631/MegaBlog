import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const tinyMceSource = path.join(projectRoot, "node_modules", "tinymce");
const tinyMceTarget = path.join(projectRoot, "public", "tinymce");

await mkdir(path.dirname(tinyMceTarget), { recursive: true });
await cp(tinyMceSource, tinyMceTarget, { recursive: true, force: true });
