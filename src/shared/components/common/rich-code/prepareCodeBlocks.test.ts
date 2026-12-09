// @ts-expect-error jsdom does not bundle TypeScript declarations.
import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import test from 'node:test';
import { highlightCode } from './highlightCode.ts';
import { formatInlineCode, prepareCodeBlocks } from './prepareCodeBlocks.ts';

const mount = (html: string): HTMLElement =>
  new JSDOM('<main>' + html + '</main>').window.document.querySelector('main');

test('standalone code and legacy editor blocks preserve source for copying and highlighting', () => {
  const content = mount(
    '<p>Use <code>rating</code> to filter.</p>' +
      '<p id="starter"><code data-language="python">def run():<br>    return "&lt;b&gt;"</code></p>' +
      '<pre class="language-sql"><code>SELECT id FROM items;\n</code></pre>' +
      '<div class="ql-code-block-container"><div class="ql-code-block" data-language="js">const x = 1;</div>' +
      '<div class="ql-code-block"><br></div><div class="ql-code-block">x++;</div></div>',
  );
  const { blocks } = prepareCodeBlocks(content);
  assert.deepEqual(
    blocks.map(({ text }) => text),
    ['def run():\n    return "<b>"', 'SELECT id FROM items;\n', 'const x = 1;\n\nx++;'],
  );
  assert.equal(content.querySelectorAll('.rich-code-controls').length, 3);
  assert.equal(content.querySelector('#starter code'), blocks[0].element);
  assert.equal(content.querySelector('p code')?.textContent, 'rating');
  for (const { element, text, language, controls } of blocks) {
    highlightCode(element, text, language);
    assert.ok(element.querySelector('[class^="hljs-"]'));
    assert.equal(element.textContent, text);
    assert.ok(!element.contains(controls));
  }
});

test('unlabelled code can be detected without changing literal HTML or numeric output', () => {
  const content = mount('<code>def square(n):\n    return n * n</code><pre>1 2\n3 4</pre>');
  const { highlights } = prepareCodeBlocks(content);
  for (const { element, text, language } of highlights) highlightCode(element, text, language);
  assert.ok(highlights[0].element.querySelector('.hljs-keyword'));
  assert.equal(highlights[1].element.innerHTML, '1 2\n3 4');
});

test('editorial inline code is literal, idempotent and separate from source and formulas', () => {
  const content = mount(
    '<p>`rating__in` and `&lt;b&gt;` with `x`.</p><p>O`zbek so`zi</p>' +
      '<pre>`raw`</pre><code>`literal`</code><p>\\(`q`\\) `unclosed</p>',
  );
  formatInlineCode(content);
  formatInlineCode(content);
  assert.deepEqual(
    [...content.querySelectorAll('p code')].map((e) => e.textContent),
    ['rating__in', '<b>', 'x'],
  );
  assert.equal(content.querySelector('b'), null);
  assert.equal(content.querySelector('pre')?.textContent, '`raw`');
  assert.equal(content.querySelector('p:last-child')?.textContent, '\\(`q`\\) `unclosed');
});
