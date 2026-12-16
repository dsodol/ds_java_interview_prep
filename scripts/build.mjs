// Turns the question files into a static site in dist/
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';
import { loadQuestions } from './questions.mjs';

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const questions = loadQuestions();
const modules = Object.entries(Object.groupBy(questions, q => q.module));

const card = q => `
<article id="${q.id}" data-level="${q.level}">
  <p class="meta"><span class="level ${q.level}">${q.level}</span> <span>Java: ${esc(q.java)}</span> <span class="rated"></span></p>
  <h3>${esc(q.title)}</h3>
  <button class="reveal" aria-expanded="false">Show answer</button>
  <div class="answer" hidden>${marked.parse(q.body)}
    <div class="row" role="group" aria-label="How well did you know this?">
      <button data-rate="known" aria-pressed="false">Knew it</button>
      <button data-rate="review" aria-pressed="false">Review again</button>
    </div>
  </div>
</article>`;

const html = modules.map(([id, list]) => `
<section data-module="${esc(id)}">
  <h2>${esc(list[0].moduleTitle)}</h2>${list.map(card).join('')}
</section>`).join('');
const options = modules.map(([id, list]) => `<option value="${esc(id)}">${esc(list[0].moduleTitle)} (${list.length})</option>`).join('');

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const file of ['style.css', 'app.js', 'progress.js']) copyFileSync(`site/${file}`, `dist/${file}`);
writeFileSync('dist/index.html', readFileSync('site/index.html', 'utf8')
  .replace('<!-- MODULES -->', () => options)
  .replace('<!-- QUESTIONS -->', () => html));
console.log(`Built dist/ with ${questions.length} questions`);
