#!/usr/bin/env node
/**
 * LH-01 gate runner (docs/06-test-plan.md §2; task T-020: "wired to CI or
 * recorded per MF" — this repository records the scores per MF, so the runner
 * stays dependency-free: Lighthouse itself is executed through npx and nothing
 * is added to package.json).
 *
 * Usage (from the repository root, one process at a time):
 *   npm run build
 *   npx astro preview --port 4322 &
 *   CHROME_PATH=<chromium executable> node scripts/lighthouse-gate.mjs http://localhost:4322
 *
 * Runs Lighthouse on the three landing routes (ADR-003; e2e/routes.ts mirrors
 * the list) with its default (mobile, throttled) settings and fails when any
 * of the four categories scores below the LH-01 budget of 90 on any route
 * (docs/02-specification.md NFR-02). The table it prints is the record that
 * goes into the MF report; a JSON copy is written to the system temp dir so
 * the working tree stays clean.
 *
 * Environment:
 *   CHROME_PATH  optional; the Chrome/Chromium executable Lighthouse should
 *                drive (defaults to Lighthouse's own discovery). In this
 *                repository's sandboxes the Playwright Chromium is used.
 */

import { execFile } from 'node:child_process';
import { appendFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/** Lighthouse version pinned for reproducible MF reports. */
const LIGHTHOUSE_VERSION = '13.7.0';
/** The three landing routes (ADR-003). */
const ROUTES = ['/', '/es/', '/gl/'];
/** LH-01 budget: minimum score per category (NFR-02). */
const BUDGET = 90;
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

const baseUrl = process.argv[2];
if (!baseUrl) {
  console.error('Usage: node scripts/lighthouse-gate.mjs <preview-base-url>');
  process.exit(2);
}
const origin = baseUrl.replace(/\/$/, '');

/** Resolve the npx binary the same way on Linux and CI runners. */
const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';

/**
 * Runs Lighthouse on one route and returns its category scores (0-100).
 * `--only-categories` keeps the run fast; the headless flags match the
 * Playwright Chromium used by the E2E suite.
 */
async function runLighthouse(route) {
  const url = `${origin}${route}`;
  const args = [
    '--yes',
    `lighthouse@${LIGHTHOUSE_VERSION}`,
    url,
    '--output=json',
    '--output-path=stdout',
    '--only-categories=performance,accessibility,best-practices,seo',
    '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
  ];
  const env = { ...process.env };
  if (process.env.CHROME_PATH) env.CHROME_PATH = process.env.CHROME_PATH;
  else delete env.CHROME_PATH;
  const { stdout } = await execFileAsync(npxCommand, args, {
    maxBuffer: 64 * 1024 * 1024,
    env,
  });
  const report = JSON.parse(stdout);
  const scores = {};
  for (const category of CATEGORIES) {
    const score = report.categories[category]?.score;
    if (typeof score !== 'number') {
      throw new Error(`Lighthouse returned no numeric score for "${category}" on ${url}`);
    }
    scores[category] = Math.round(score * 100);
  }
  return { url, scores };
}

const results = [];
let failed = false;

for (const route of ROUTES) {
  const { url, scores } = await runLighthouse(route);
  results.push({ url, scores });
  if (CATEGORIES.some((category) => scores[category] < BUDGET)) failed = true;
}

console.log(`\nLighthouse ${LIGHTHOUSE_VERSION} — LH-01 (budget: every score >= ${BUDGET})`);
console.log('route'.padEnd(10), ...CATEGORIES.map((category) => category.padEnd(15)));
for (const { url, scores } of results) {
  console.log(
    url.replace(origin, '').padEnd(10),
    ...CATEGORIES.map((category) => String(scores[category]).padEnd(15)),
  );
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const recordPath = process.env.LH_OUTPUT_PATH ?? join(tmpdir(), `lighthouse-${stamp}.json`);
await writeFile(recordPath, JSON.stringify(results, null, 2));
console.log(`\nScores also written to ${recordPath}`);

// GitHub Actions renders the step summary on the run page: publish the same
// table there so the result is visible without opening the job logs.
const summary = [
  `## LH-01 ${failed ? 'FAILED' : 'PASSED'} (budget: every score >= ${BUDGET})`,
  '',
  `Lighthouse ${LIGHTHOUSE_VERSION} against ${origin}`,
  '',
  '| Route | Performance | Accessibility | Best practices | SEO |',
  '| --- | --- | --- | --- | --- |',
  ...results.map(
    ({ url, scores }) =>
      `| \`${url.replace(origin, '') || '/'}\` | ${scores.performance} | ${scores.accessibility} | ${scores['best-practices']} | ${scores.seo} |`,
  ),
  '',
].join('\n');
if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}

if (failed) {
  console.error(`\nLH-01 FAILED: at least one category is below ${BUDGET} on a route.`);
  process.exit(1);
}
console.log(`\nLH-01 PASSED: every category >= ${BUDGET} on every route.`);
