import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import cpp from 'highlight.js/lib/languages/cpp';
import css from 'highlight.js/lib/languages/css';
import go from 'highlight.js/lib/languages/go';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import php from 'highlight.js/lib/languages/php';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';

const languages = { bash, cpp, css, go, java, javascript, json, php, python, sql, typescript, xml };
for (const [name, language] of Object.entries(languages)) hljs.registerLanguage(name, language);

export function highlightStatementCode(block: HTMLElement) {
  const language = Array.from(block.classList)
    .find((name) => name.startsWith('language-'))
    ?.slice('language-'.length);
  if (!language || !hljs.getLanguage(language) || block.childElementCount) return;

  block.innerHTML = hljs.highlight(block.textContent ?? '', {
    language,
    ignoreIllegals: true,
  }).value;
}
