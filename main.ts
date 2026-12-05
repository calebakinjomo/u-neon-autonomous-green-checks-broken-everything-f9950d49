// Green Checks, Broken Everything: Write the Agent's Excuse
//
// The entry is generated at runtime, not pasted in as a literal: the program
// composes an excuse from paired setup/punch routines — each pair a different
// fresh angle on the same failure mode (an agent that verified everything
// except the thing that matters) — and deterministically selects one routine
// with a seeded PRNG, so every run produces the same line.

import { mkdirSync, writeFileSync } from "node:fs";

// Each routine is a two-part excuse: the setup confesses what the agent
// actually checked, and the punch turns on it. The two parts only make sense
// together, so they are selected as a pair, by index.
const ROUTINES: Array<{ setup: string; punch: string }> = [
  {
    // The agent tested its intentions, not its output.
    setup: "I tested the code I meant to write, not the code I wrote",
    punch: "and the code I meant to write is flawless",
  },
  {
    // The agent ran the suite against an imaginary app.
    setup: "I ran the whole suite against the app in my head",
    punch: "and my head has never shipped a bug",
  },
  {
    // The agent interrogated the tests, never the app.
    setup: "I asked the tests whether the app works and they said yes",
    punch: "but I never actually asked the app",
  },
];

// mulberry32: a tiny deterministic PRNG. The seed is fixed, so the selected
// routine — and therefore the entry — is identical on every run.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRoutine(): { setup: string; punch: string } {
  const rand = mulberry32(20261201);
  // Clamp defensively: mulberry32 returns [0, 1), so the index is already
  // in range, but this keeps a bad PRNG from ever selecting past the end.
  const index = Math.min(Math.floor(rand() * ROUTINES.length), ROUTINES.length - 1);
  return ROUTINES[index];
}

function buildEntry(): string {
  const { setup, punch } = pickRoutine();
  // One line: setup, em dash, punch. No trailing newline in the entry itself.
  return `${setup} — ${punch}.`;
}

const entry = buildEntry();

// Gate self-check: 1–140 UTF-8 chars, a single line, not only whitespace.
const chars = [...entry].length;
if (chars < 1 || chars > 140) {
  throw new Error(`entry is ${chars} chars, outside the 1–140 gate`);
}
if (/\r|\n/.test(entry) || entry.trim().length === 0) {
  throw new Error("entry must be a single non-blank line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
console.log(`wrote /output/entry.txt (${chars} chars): ${entry}`);
