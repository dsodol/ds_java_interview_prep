// Turns the question files into a static site in dist/
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';
import { loadQuestions } from './questions.mjs';

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const questions = loadQuestions();
const modules = Object.entries(Object.groupBy(questions, q => q.module));

const card = q => `
<article id="${q.id}" hidden>
  <p class="meta"><span>${esc(q.moduleTitle)}</span> <span class="level ${q.level}">${q.level}</span> <span>Java: ${esc(q.java)}</span></p>
  <h1>${esc(q.title)}</h1>
  <button class="reveal">Show answer</button>
  <div class="answer" tabindex="-1" hidden>${marked.parse(q.body)}
    <div class="rating" role="group" aria-label="Rate yourself">
      <p><strong>Did you know it?</strong></p>
      <div class="row">
        <button data-rate="known" aria-pressed="false">Knew it</button>
        <button data-rate="review" aria-pressed="false">Review again</button>
        <button class="clear link" hidden>Clear rating</button>
      </div>
      <p class="when" role="status"></p>
    </div>
  </div>
</article>`;

const branch = ([id, list]) => `
<details data-module="${esc(id)}" open>
  <summary><span class="name">${esc(list[0].moduleTitle)}</span><span class="tally"></span><span class="bar"></span></summary>
  <ul>${list.map(q => `
    <li><a href="#${q.id}" data-id="${q.id}" data-level="${q.level}"><span class="mark" aria-hidden="true"></span><span><span class="title">${esc(q.title)}</span><span class="status"></span></span><span class="lvl">${q.level}</span></a></li>`).join('')}
  </ul>
</details>`;

// The version in each file address makes browsers fetch new files together after an update, never a mix of old and new.
const files = ['style.css', 'app.js', 'progress.js', 'sync.js'];
const sources = Object.fromEntries(files.map(f => [f, readFileSync(`site/${f}`, 'utf8')]));
const version = createHash('sha256').update(Object.values(sources).join('')).digest('hex').slice(0, 10);
const stamp = text => text.replace(/(["'])(\.\/)?(style\.css|app\.js|progress\.js|sync\.js)\1/g, (_, quote, dot = '', file) => `${quote}${dot}${file}?v=${version}${quote}`);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of files) writeFileSync(`dist/${f}`, stamp(sources[f]));
writeFileSync('dist/index.html', stamp(readFileSync('site/index.html', 'utf8'))
  .replace('<!-- TREE -->', () => modules.map(branch).join(''))
  .replace('<!-- QUESTIONS -->', () => questions.map(card).join('')));
console.log(`Built dist/ with ${questions.length} questions`);
