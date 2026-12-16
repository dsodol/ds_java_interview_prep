// Runs every Java sample and compares what it prints with the "output" block under it.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadQuestions } from './questions.mjs';

const SAMPLE = /```java\n([\s\S]*?)```\s*```output\n([\s\S]*?)```/g;
let failed = 0;

for (const q of loadQuestions()) {
  const samples = [...q.body.matchAll(SAMPLE)];
  const javaBlocks = q.body.split('```java\n').length - 1;
  if (samples.length !== javaBlocks) {
    failed++;
    console.error(`FAIL ${q.path}: every java block needs an output block right after it`);
  }
  for (const [, code, expected] of samples) {
    const dir = mkdtempSync(join(tmpdir(), 'sample-'));
    try {
      const file = join(dir, `${code.match(/public class (\w+)/)[1]}.java`);
      writeFileSync(file, code);
      const actual = execFileSync('java', [file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      if (actual.trim() !== expected.trim()) throw new Error(`expected:\n${expected}\nactual:\n${actual}`);
      console.log(`ok   ${q.path}`);
    } catch (e) {
      failed++;
      console.error(`FAIL ${q.path}\n${e.message}\n${e.stderr ?? ''}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
}
process.exit(failed ? 1 : 0);
