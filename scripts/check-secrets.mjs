#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const selfPath = fileURLToPath(import.meta.url);

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  ".expo",
  "dist",
  "build",
  "web-build",
  "coverage",
  "android",
  "ios",
]);

const SKIP_FILES = new Set([
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lockb",
]);

const SKIP_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".pdf",
  ".zip",
  ".gz",
  ".tgz",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".mp4",
  ".mov",
]);

const PATTERNS = [
  {
    name: "Stellar secret seed",
    pattern: /\bS[A-Z2-7]{55}\b/g,
  },
  {
    name: "private key block",
    pattern: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/g,
  },
  {
    name: "GitHub token",
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/g,
  },
  {
    name: "AWS access key id",
    pattern: /\bAKIA[0-9A-Z]{16}\b/g,
  },
  {
    name: "Stripe live secret",
    pattern: /\bsk_live_[0-9A-Za-z]{24,}\b/g,
  },
  {
    name: "Supabase service role JWT",
    pattern: /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g,
  },
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(fullPath, files);
      continue;
    }

    if (!entry.isFile()) continue;
    if (SKIP_FILES.has(entry.name)) continue;
    if (SKIP_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
    if (fullPath === selfPath) continue;

    files.push(fullPath);
  }

  return files;
}

const findings = [];

for (const file of walk(root)) {
  const relative = path.relative(root, file);
  const base = path.basename(file);

  if (base === ".env" || (base.startsWith(".env.") && base !== ".env.example")) {
    findings.push(`${relative}: committed environment file`);
    continue;
  }

  const content = fs.readFileSync(file, "utf8");

  for (const { name, pattern } of PATTERNS) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const line = content.slice(0, match.index).split("\n").length;
      findings.push(`${relative}:${line}: ${name}`);
    }
  }
}

if (findings.length > 0) {
  console.error("Secret scan failed:");
  for (const finding of findings) console.error(`  - ${finding}`);
  process.exit(1);
}

console.log("Secret scan passed: no credentials or environment files detected.");
