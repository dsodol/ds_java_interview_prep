// Keeps the question list in README.md up to date. With --check, only reports whether it is.
import { readFileSync, writeFileSync } from 'node:fs';
import { loadQuestions } from './questions.mjs';

const START = '<!-- questions:start -->', END = '<!-- questions:end -->';
let module = '';
const list = loadQuestions().map(q => {
  const heading = q.module === module ? '' : `\n### ${q.moduleTitle}\n\n`;
  module = q.module;
  return `${heading}- [${q.title.replace(/([<>[\]*_])/g, '\\$1')}](${q.path}) (${q.level})\n`;
}).join('');

const before = readFileSync('README.md', 'utf8');
const [head, rest] = before.split(START);
const after = `${head}${START}\n${list}\n${END}${rest.split(END)[1]}`;
if (process.argv.includes('--check')) {
  if (after !== before) { console.error('README.md is out of date. Run: npm run readme'); process.exit(1); }
} else writeFileSync('README.md', after);
