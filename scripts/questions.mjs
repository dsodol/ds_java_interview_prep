// Reads every question file and rejects any that don't follow the format.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LEVELS = ['easy', 'medium', 'hard'];
const RESERVED = ['overview', 'sync']; // used by the site for its own pages
const REQUIRED = ['## Short answer', '<strong>Deep dive</strong>', '## Likely follow-ups', '## Common trap'];

export function loadQuestions(root = 'content') {
  const modules = JSON.parse(readFileSync(join(root, 'modules.json'), 'utf8'));
  const folders = Object.keys(modules); // the order in modules.json is the order in the course
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.isDirectory() && !modules[entry.name]) throw new Error(`${root}/${entry.name}: add this folder to modules.json`);
  }
  const questions = [];
  const seen = new Map();

  for (const module of folders) {
    const inModule = [];
    for (const file of readdirSync(join(root, module)).filter(f => f.endsWith('.md')).sort()) {
      const path = `${root}/${module}/${file}`;
      const match = readFileSync(path, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!match) throw new Error(`${path}: missing the --- header`);
      const meta = Object.fromEntries(match[1].split('\n').map(line => {
        const i = line.indexOf(':');
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }));
      for (const key of ['id', 'title', 'level', 'java']) if (!meta[key]) throw new Error(`${path}: missing "${key}"`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.id)) throw new Error(`${path}: id may only use a-z, 0-9 and hyphens`);
      if (RESERVED.includes(meta.id)) throw new Error(`${path}: id "${meta.id}" is reserved`);
      if (seen.has(meta.id)) throw new Error(`${path}: id "${meta.id}" is already used by ${seen.get(meta.id)}`);
      seen.set(meta.id, path);
      if (!LEVELS.includes(meta.level)) throw new Error(`${path}: level must be one of ${LEVELS.join(', ')}`);
      for (const part of REQUIRED) if (!match[2].includes(part)) throw new Error(`${path}: missing "${part}"`);
      inModule.push({ ...meta, path, module, moduleTitle: modules[module], body: match[2] });
    }
    // Easy questions first, then by file name.
    inModule.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.path.localeCompare(b.path));
    questions.push(...inModule);
  }
  return questions;
}
