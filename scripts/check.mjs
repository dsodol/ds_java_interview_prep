// Runs every Java sample and compares what it prints with the "output" block under it.
// Samples marked "java spring" also get the libraries in samples/pom.xml.
// To check only some questions, name their ids or folders: npm run check -- records 05-collections
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { promisify } from 'node:util';
import { loadQuestions } from './questions.mjs';

const run = promisify(execFile);
const SAMPLE = /```java( spring)?\n([\s\S]*?)```\s*```output\n([\s\S]*?)```/g;
const wanted = process.argv.slice(2);
const jobs = [];
let failed = 0;
const fail = (path, text) => { failed++; console.error(`FAIL ${path}\n${text}\n`); };

for (const q of loadQuestions()) {
  if (wanted.length && !wanted.includes(q.id) && !wanted.includes(q.module)) continue;
  const samples = [...q.body.matchAll(SAMPLE)];
  if (samples.length !== q.body.split('```java').length - 1) fail(q.path, 'every java block needs an output block right after it');
  for (const [, spring, code, expected] of samples) jobs.push({ path: q.path, spring, code, expected });
}

let libraries = '';
if (jobs.some(job => job.spring)) {
  const file = join(mkdtempSync(join(tmpdir(), 'class-path-')), 'class-path.txt');
  execFileSync('mvn', ['-q', '-B', '-f', 'samples/pom.xml', 'dependency:build-classpath', `-Dmdep.outputFile=${file}`],
    { stdio: 'inherit', shell: process.platform === 'win32' });
  libraries = readFileSync(file, 'utf8').trim();
}

async function check({ path, spring, code, expected }) {
  const dir = mkdtempSync(join(tmpdir(), 'sample-'));
  try {
    const name = code.match(/public class (\w+)/)[1], file = join(dir, `${name}.java`), options = { timeout: 60_000 };
    const cp = [dir, libraries].join(delimiter);
    writeFileSync(file, code);
    await run('javac', ['-nowarn', '-parameters', ...(spring ? ['-cp', cp, '-proc:none'] : []), '-d', dir, file], options);
    const { stdout } = await run('java', ['-cp', spring ? cp : dir, name], options);
    if (stdout.trim() !== expected.trim()) throw new Error(`expected:\n${expected}\nactual:\n${stdout}`);
    console.log(`ok   ${path}`);
  } catch (e) {
    const text = (e.stderr ?? '').split('\n').filter(line => !line.startsWith('Picked up'));
    const start = Math.max(0, text.findIndex(line => line.startsWith('Exception in thread'))); // skip log messages
    const errors = text.slice(start, start + 12).join('\n').trim();
    fail(path, errors || e.message);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const queue = jobs.values();
await Promise.all(Array.from({ length: availableParallelism() }, async () => { for (const job of queue) await check(job); }));
console.log(`${jobs.length} samples, ${failed} problems`);
process.exit(failed ? 1 : 0);
