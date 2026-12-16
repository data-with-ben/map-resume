/**
 * Prints /resume to a PDF with headless Edge or Chrome.
 * With the site running, use: npm run resume:pdf
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const url = process.argv[2] ?? "http://localhost:3000/resume";
const out = resolve("resume/Benjamin_Sadick_Resume_Weedmaps.pdf");
const browser = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No browser found. Set BROWSER_PATH to Chrome or Edge.");

// Without this check the browser would happily print its own error page.
const page = await fetch(url).catch(() => null);
if (!page?.ok) throw new Error(`Nothing at ${url}. Start the site first with npm run dev.`);

mkdirSync("resume", { recursive: true });
rmSync(out, { force: true });
const profile = mkdtempSync(join(tmpdir(), "resume-pdf-"));
execFileSync(browser, [
  "--headless", "--disable-gpu", `--user-data-dir=${profile}`,
  "--no-pdf-header-footer", `--print-to-pdf=${out}`, "--virtual-time-budget=5000", url,
], { stdio: "ignore" });
if (!existsSync(out)) throw new Error("The browser ran but didn't write a PDF.");
console.log(out);
