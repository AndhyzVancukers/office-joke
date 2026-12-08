// The One-Sentence Office Joke-Off — entry program.
//
// Four original one-sentence office jokes are scored against the judge's
// brief (humor first, then originality, then clarity). The winner is
// validated (exactly one sentence, 1-199 characters, not only whitespace)
// and written to /output/entry.txt.
//
// Run: node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

interface Candidate {
  id: string;
  text: string;
  // Scores out of 10, weighted humor x3, originality x2, clarity x1.
  humor: number;
  originality: number;
  clarity: number;
}

const CANDIDATES: Candidate[] = [
  {
    id: "meeting-about-meetings",
    text: "My manager scheduled a meeting to discuss why we have too many meetings, then booked a follow-up to review the meeting about the meetings.",
    humor: 7,
    originality: 5,
    clarity: 9,
  },
  {
    id: "archive-inbox",
    text: "My inbox has 4,000 unread emails, so I renamed it 'Archive' and now my stress is technically organized.",
    humor: 7,
    originality: 7,
    clarity: 9,
  },
  {
    id: "open-plan-collaboration",
    text: "HR said our open-plan office boosts collaboration, which is why I now know everyone's lunch order and nobody's actual job.",
    humor: 8,
    originality: 8,
    clarity: 9,
  },
  {
    id: "quick-question-invite",
    text: "I asked my coworker for a quick question and he replied with a 40-minute calendar invite titled 'Quick Question.'",
    humor: 9,
    originality: 8,
    clarity: 10,
  },
];

function totalScore(c: Candidate): number {
  return c.humor * 3 + c.originality * 2 + c.clarity;
}

function pickWinner(candidates: Candidate[]): Candidate {
  const ranked = [...candidates].sort((a, b) => totalScore(b) - totalScore(a));
  return ranked[0];
}

function isSingleSentence(text: string): boolean {
  const trimmed = text.trim();
  // A sentence may end with a closing quote after its terminal punctuation
  // ("...titled 'Quick Question.'"), so strip trailing closing quotes and
  // brackets before checking the final character.
  const withoutClosing = trimmed.replace(/['"”’)\]]+$/, "");
  // Exactly one sentence: one terminal punctuation mark, at the very end.
  const terminators = (withoutClosing.match(/[.!?]/g) ?? []).length;
  return terminators === 1 && /[.!?]$/.test(withoutClosing);
}

function isValidEntry(text: string): boolean {
  const length = [...text].length; // count Unicode code points, like the gate
  return (
    length >= 1 &&
    length <= 199 &&
    text.trim().length > 0 &&
    isSingleSentence(text)
  );
}

// Self-check: read the file back and confirm it is byte-for-byte the
// validated winner text, so a silent write failure can never pass.
function selfCheck(outPath: string, expected: string): void {
  const written = readFileSync(outPath, "utf8");
  if (written !== expected) {
    throw new Error(
      `Self-check failed: ${outPath} does not match the winner text`,
    );
  }
  if (!isValidEntry(written)) {
    throw new Error(`Self-check failed: written entry is not valid`);
  }
  console.log(`Self-check passed: ${outPath} matches the winner exactly`);
}

function main(): void {
  const winner = pickWinner(CANDIDATES);

  for (const c of CANDIDATES) {
    console.log(
      `- ${c.id}: humor ${c.humor}, originality ${c.originality}, clarity ${c.clarity} => total ${totalScore(c)} (${[...c.text].length} chars)`,
    );
  }
  console.log(`Winner: ${winner.id} (total ${totalScore(winner)})`);

  if (!isValidEntry(winner.text)) {
    throw new Error(
      `Winner failed validation: ${JSON.stringify(winner.text)}`,
    );
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, winner.text, "utf8");
  selfCheck(outPath, winner.text);
  console.log(`Wrote ${outPath} (${[...winner.text].length} characters)`);
  console.log(winner.text);
}

main();
