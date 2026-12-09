import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import go from 'highlight.js/lib/languages/go';
import haskell from 'highlight.js/lib/languages/haskell';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import kotlin from 'highlight.js/lib/languages/kotlin';
import php from 'highlight.js/lib/languages/php';
import python from 'highlight.js/lib/languages/python';
import r from 'highlight.js/lib/languages/r';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';

const languages = {
  bash,
  c,
  csharp,
  haskell,
  kotlin,
  r,
  rust,
  cpp,
  css,
  go,
  java,
  javascript,
  json,
  php,
  python,
  sql,
  typescript,
  xml,
};
for (const [name, language] of Object.entries(languages)) hljs.registerLanguage(name, language);

export function highlightCode(node: HTMLElement, source: string, language?: string) {
  if (source.length > 64000 || !source.trim()) return;
  if (language) {
    if (hljs.getLanguage(language)) {
      node.innerHTML = hljs.highlight(source, { language, ignoreIllegals: true }).value;
    }
    return;
  }
  const hasSyntax = /[{}()[\];=<>:"']|\b(?:select|import|from|return|package|const|let)\s+\S/i.test(
    source,
  );
  if (source.length > 8000 || !/[a-z]/i.test(source) || !hasSyntax) return;
  const result = hljs.highlightAuto(source);
  if (result.relevance >= 2) node.innerHTML = result.value;
}
