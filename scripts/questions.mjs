// Reads every question file and rejects any that don't follow the format.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LEVELS = ['easy', 'medium', 'hard'];
const REQUIRED = ['## Short answer', '<strong>Deep dive</strong>', '## Likely follow-ups', '## Common trap'];

export function loadQuestions(root = 'content') {
  const questions = [];
  for (const module of readdirSync(root).sort()) {
    for (const file of readdirSync(join(root, module)).filter(f => f.endsWith('.md')).sort()) {
      const path = join(root, module, file);
      const match = readFileSync(path, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!match) throw new Error(`${path}: missing the --- header`);
      const meta = Object.fromEntries(match[1].split('\n').map(line => {
        const i = line.indexOf(':');
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }));
      for (const key of ['title', 'level', 'java']) if (!meta[key]) throw new Error(`${path}: missing "${key}"`);
      if (!LEVELS.includes(meta.level)) throw new Error(`${path}: level must be one of ${LEVELS.join(', ')}`);
      for (const part of REQUIRED) if (!match[2].includes(part)) throw new Error(`${path}: missing "${part}"`);
      questions.push({ ...meta, path, id: `${module}/${file.slice(0, -3)}`, module, body: match[2] });
    }
  }
  return questions;
}
