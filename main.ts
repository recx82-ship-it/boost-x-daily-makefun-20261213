// boost-x-daily-makefun-20261213
//
// Entry for the make.fun boost-x-daily-20261213-2000 bounty.
//
// What this program does, in plain terms:
//   1. Finds POSTS.json in the bot directory (MAKEFUN_BOT_DIR, default ".").
//   2. Checks that the file lists between one and four X post URLs, that
//      every URL is a status post from @rexibeh8, and that no URL repeats.
//   3. Copies POSTS.json into the output directory (MAKEFUN_OUTPUT_DIR,
//      default "out"), creating that directory first if it is missing.
//   4. Reads the copy back and compares it byte for byte with the original,
//      so a truncated or corrupted copy fails loudly instead of passing.
//   5. Prints how many posts were staged and lists each URL.
//
// Only the Node 22 standard library is used: node:fs for file work and
// node:path for joining paths in a platform-safe way. TypeScript syntax is
// kept minimal so Node's built-in type stripping can run the file directly
// with `node main.ts` — no build step and no dependencies to install.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The shape we expect POSTS.json to have after parsing.
interface PostsFile {
  posts: string[];
}

// A valid entry is exactly an https://x.com/rexibeh8/status/<digits> URL.
// Anchoring both ends matters: a URL with extra path segments or a query
// string is not one of the plain status links this bounty asks for.
const STATUS_URL_PATTERN = /^https:\/\/x\.com\/rexibeh8\/status\/\d+$/;

// The bounty allows at most four quote-posts per daily edition, one per
// @makefunai post being boosted that day.
const MAX_POSTS = 4;

/**
 * Read and validate POSTS.json from the given directory.
 * Throws an Error with a readable message on any problem, so the caller
 * can print it and exit non-zero rather than staging a bad entry.
 */
function loadPosts(botDir: string): { posts: string[]; raw: Buffer } {
  const sourcePath = join(botDir, "POSTS.json");

  // Keep the raw bytes around: the byte-for-byte check later compares
  // against exactly what was on disk, not a re-serialised version.
  const raw = readFileSync(sourcePath);

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    throw new Error(`POSTS.json at ${sourcePath} is not valid JSON`);
  }

  const posts = (parsed as PostsFile)?.posts;
  if (!Array.isArray(posts)) {
    throw new Error('POSTS.json must contain a "posts" array');
  }
  if (posts.length === 0) {
    throw new Error("POSTS.json lists no posts; at least one is required");
  }
  if (posts.length > MAX_POSTS) {
    throw new Error(
      `POSTS.json lists ${posts.length} posts; the bounty allows at most ${MAX_POSTS}`,
    );
  }

  for (const post of posts) {
    if (typeof post !== "string" || !STATUS_URL_PATTERN.test(post)) {
      throw new Error(
        `Invalid post URL: ${JSON.stringify(post)} ` +
          "(expected https://x.com/rexibeh8/status/<digits>)",
      );
    }
  }

  // A Set collapses duplicates, so a size mismatch means a repeat snuck in.
  if (new Set(posts).size !== posts.length) {
    throw new Error("POSTS.json contains duplicate post URLs");
  }

  return { posts, raw };
}

/**
 * Copy POSTS.json into the output directory and verify the copy.
 * Returns the path of the staged file.
 */
function stagePosts(botDir: string, outputDir: string, raw: Buffer): string {
  // recursive: true makes this a no-op when the directory already exists.
  mkdirSync(outputDir, { recursive: true });

  const stagedPath = join(outputDir, "POSTS.json");
  copyFileSync(join(botDir, "POSTS.json"), stagedPath);

  // Read the staged file back and compare buffers directly. Buffer.equals
  // is a true byte comparison, unlike comparing parsed JSON, which would
  // miss whitespace or encoding changes.
  const staged = readFileSync(stagedPath);
  if (!staged.equals(raw)) {
    throw new Error(
      `Staged copy at ${stagedPath} does not match the source byte for byte`,
    );
  }

  return stagedPath;
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

  const { posts, raw } = loadPosts(botDir);
  const stagedPath = stagePosts(botDir, outputDir, raw);

  console.log(`Staged ${posts.length} post(s) to ${stagedPath}:`);
  for (const post of posts) {
    console.log(`  ${post}`);
  }
}

try {
  main();
} catch (error) {
  // One clear line on stderr and a non-zero exit code: enough for a human
  // or a checker script to see what went wrong.
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
