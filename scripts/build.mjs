// Turns the question files into one static page: dist/index.html
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';
import { loadQuestions } from './questions.mjs';

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const moduleName = m => m.replace(/^\d+-/, '').replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());

const questions = loadQuestions();
let current = '';
const html = questions.map(q => {
  const heading = q.module === current ? '' : `<h2 class="module">${esc(moduleName(q.module))}</h2>`;
  current = q.module;
  return `${heading}
<article data-id="${esc(q.id)}" data-level="${q.level}">
  <p class="meta"><span class="level ${q.level}">${q.level}</span> Java: ${esc(q.java)}</p>
  <h3>${esc(q.title)}</h3>
  <button class="reveal" aria-expanded="false">Show answer</button>
  <div class="answer" hidden>${marked.parse(q.body)}
    <div class="rate" role="group" aria-label="How well did you know this?">
      <button data-rate="known" aria-pressed="false">Knew it</button>
      <button data-rate="review" aria-pressed="false">Review again</button>
    </div>
  </div>
</article>`;
}).join('\n');

mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', readFileSync('scripts/template.html', 'utf8').replace('<!-- QUESTIONS -->', () => html));
console.log(`Built dist/index.html with ${questions.length} questions`);
