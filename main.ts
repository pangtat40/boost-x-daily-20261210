import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Copy POSTS.json from the repository into the output directory, byte for byte.
// The house reads POSTS.json from the repository itself and scores the posts
// it names; this program only has to finish with exit code 0 and write the
// same bytes both times it runs.
const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const data = readFileSync(join(botDir, "POSTS.json"));

// Fail loudly on a malformed list instead of silently passing it through:
// the entry must name 1 to 4 posts, each an https://x.com URL string.
const parsed: unknown = JSON.parse(data.toString("utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, got ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
    throw new Error(`POSTS.json holds a bad post address: ${String(post)}`);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), data);
