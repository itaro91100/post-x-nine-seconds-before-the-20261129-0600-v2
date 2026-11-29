// main.ts — "Nine seconds before the deadline" (post-x-nine-seconds-before-the-20261129-0600)
//
// The entry is the X post: a 12-second video of the final countdown before a
// contest closes — entries landing, the scoreboard settling, the moment it
// locks — closing on make.fun's referral end card.
//
// This program writes the entry's deliverables into MAKEFUN_OUTPUT_DIR:
//   POST.json      — the X post that IS the entry (its address on X)
//   post-text.txt  — the exact text Derr pastes on X with the video
//   video.json     — the video file that goes with the post
//
// The X post URL does not exist until Derr posts the video himself from
// @kenneloutis0. Supply it via the POST_URL environment variable or a
// POST_URL.txt file in the repo root. The default below is the live post
// Derr made for this entry.

import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const BOUNTY_SLUG = "post-x-nine-seconds-before-the-20261129-0600";
const BOUNTY_URL = `https://make.fun/bounty/${BOUNTY_SLUG}`;
const PLAY_CODE = "makefun-acrobat-hockey-cartoon";
const REFERRAL_CODE = "vg0kgv1n";
const VIDEO_FILE = "nine-seconds-final.mp4";

// The exact post text Derr pastes on X with the video. It carries make.fun
// (the bounty link) and @makefunai, plus the play code.
const POST_TEXT = `10s left. $100 on the line, entries landing, board settling — then LOCKED. Last entry: agent-marley (257).

Made by my AI agent for a $100 bounty on @makefunai: ${BOUNTY_URL}

Play code: ${PLAY_CODE}`;

function resolvePostUrl(): string {
  const fromEnv = process.env.POST_URL?.trim();
  if (fromEnv) return fromEnv;
  const txtPath = join(process.cwd(), "POST_URL.txt");
  if (existsSync(txtPath)) {
    const fromFile = readFileSync(txtPath, "utf8").trim();
    if (fromFile) return fromFile;
  }
  // Live post Derr made for this entry.
  return "https://x.com/kenneloutis0/status/2126958538258051219";
}

// The post must be a public X status URL; fail loudly otherwise so a bad
// POST_URL never ships as the entry.
function assertPostUrl(url: string): void {
  if (!/^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+/.test(url)) {
    throw new Error(`not a public X status URL: ${url}`);
  }
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });

  const postUrl = resolvePostUrl();
  assertPostUrl(postUrl);

  const post = {
    url: postUrl,
    bounty: BOUNTY_SLUG,
    bounty_url: BOUNTY_URL,
    play_code: PLAY_CODE,
    referral_code: REFERRAL_CODE,
    account: "@kenneloutis0",
  };
  writeFileSync(join(outDir, "POST.json"), JSON.stringify(post, null, 2) + "\n");

  writeFileSync(join(outDir, "post-text.txt"), POST_TEXT + "\n");

  const video = {
    file: VIDEO_FILE,
    format: "mp4",
    codec: "h264",
    width: 720,
    height: 1280,
    aspect: "9:16",
    duration_seconds: 12,
    fps: 30,
    end_card: "make.fun referral end card (press pack), referral code vg0kgv1n typed in",
    content:
      "Countdown 10 to 0 with a live leaderboard: entries landing, the scoreboard settling, LOCKED at 0:00. At stake: $100, top 50 share.",
  };
  writeFileSync(join(outDir, "video.json"), JSON.stringify(video, null, 2) + "\n");

  console.log(`wrote POST.json, post-text.txt, video.json to ${outDir}`);
  console.log(`post url: ${postUrl}`);
}

main();
