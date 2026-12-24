#!/usr/bin/env node
/**
 * Deploys the site to Vercel production — but only when something that ships
 * actually changed since the last deploy.
 *
 * Wired to the Stop hook in .claude/settings.local.json, so it runs at the end
 * of every turn; the fingerprint check keeps read-only turns from deploying.
 * Run it by hand any time with `npm run deploy`.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const STAMP = join(root, ".claude", ".deploy-stamp");

// everything that ends up in the build; .vercel/, node_modules/, dist/ and the
// stamp itself are deliberately absent
const WATCH_DIRS = ["src", "public"];
const WATCH_FILES = ["index.html", "package.json", "package-lock.json", "vite.config.js"];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

/** size + mtime rather than content — the /public videos are tens of MB. */
function fingerprint() {
  const hash = createHash("sha256");
  const files = [
    ...WATCH_DIRS.flatMap((d) => walk(join(root, d))),
    ...WATCH_FILES.map((f) => join(root, f)),
  ].sort();

  for (const file of files) {
    try {
      const { size, mtimeMs } = statSync(file);
      hash.update(`${file.slice(root.length)}:${size}:${Math.round(mtimeMs)}\n`);
    } catch {
      // raced with a delete — the next run will settle it
    }
  }
  return hash.digest("hex");
}

function say(message) {
  process.stdout.write(JSON.stringify({ systemMessage: message }) + "\n");
}

const current = fingerprint();
let previous = "";
try {
  previous = readFileSync(STAMP, "utf8").trim();
} catch {
  // first run — no stamp yet, so treat as changed
}

if (current === previous) process.exit(0);

try {
  const out = execFileSync("vercel", ["deploy", "--prod", "--yes"], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    shell: process.platform === "win32",
    timeout: 4 * 60 * 1000,
  });
  const url = (out.match(/https:\/\/[^\s"']*\.vercel\.app/g) ?? []).pop();
  writeFileSync(STAMP, current);
  say(`Deployed to Vercel production${url ? ` — ${url}` : ""}`);
} catch (error) {
  const detail = (error.stderr || error.stdout || error.message || "").toString().trim().split("\n").slice(-3).join(" ");
  // no stamp write: the next turn retries instead of silently skipping
  say(`Vercel auto-deploy failed — ${detail || "see: vercel deploy --prod"}`);
}
