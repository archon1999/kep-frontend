export interface CodeSource {
  element: HTMLElement;
  text: string;
  language?: string;
}

export interface CopyableCode extends CodeSource {
  controls: HTMLElement;
}

const languageOf = (element: HTMLElement) => {
  for (const node of [element, element.parentElement]) {
    if (!node) continue;
    const language =
      node.dataset.language ||
      node.getAttribute('lang') ||
      [...node.classList]
        .find((name) => /^(?:language|lang)-/i.test(name))
        ?.replace(/^(?:language|lang)-/i, '');
    if (language) return language.toLowerCase();
  }
  return undefined;
};

// Rich-text editors encode line breaks as either text, <br>, or a sequence of divs.
function sourceText(node: Node): string {
  if (node.nodeType === 3) return node.nodeValue ?? '';
  if (node.nodeName === 'BR') return '\n';
  let result = '';
  for (const child of node.childNodes) {
    if (child.previousSibling && /^(DIV|P)$/.test(child.nodeName) && !result.endsWith('\n'))
      result += '\n';
    result += sourceText(child);
  }
  return result;
}

const soleCode = (parent: HTMLElement, code: HTMLElement) =>
  [...parent.childNodes].every(
    (node) => node === code || (node.nodeType === 3 && !node.textContent?.trim()),
  );

// Old editorials mix rich text with inline Markdown. Work only on text nodes
// after sanitizing, so literal HTML, math and source code stay unchanged.
export function formatInlineCode(content: HTMLElement) {
  const doc = content.ownerDocument;
  const walker = doc.createTreeWalker(content, 4); // NodeFilter.SHOW_TEXT
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (
      node.data.includes('`') &&
      !node.parentElement?.closest(
        'pre,code,kbd,samp,script,style,textarea,math,mjx-container,svg,.ql-code-block',
      )
    )
      nodes.push(node);
  }
  for (const node of nodes) {
    const fragment = doc.createDocumentFragment();
    let offset = 0;
    const inline =
      /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|(?<![\p{L}\d_`\\])`([^`\n]+)`(?!`)/gu;
    for (const match of node.data.matchAll(inline)) {
      if (!match[1]?.trim() || match[1] !== match[1].trim()) continue;
      const token = doc.createElement('code');
      token.textContent = match[1];
      fragment.append(node.data.slice(offset, match.index), token);
      offset = match.index + match[0].length;
    }
    if (offset) {
      fragment.append(node.data.slice(offset));
      node.replaceWith(fragment);
    }
  }
}

export function prepareCodeBlocks(content: HTMLElement) {
  const blocks: CopyableCode[] = [];
  const highlights: CodeSource[] = [];
  const doc = content.ownerDocument;

  for (const container of content.querySelectorAll<HTMLElement>('.ql-code-block-container')) {
    const lines = [...container.querySelectorAll<HTMLElement>(':scope > .ql-code-block')];
    if (!lines.length) continue;
    const pre = doc.createElement('pre');
    const language = languageOf(lines[0]);
    if (language) pre.dataset.language = language;
    pre.textContent = lines
      .map((line) =>
        line.childNodes.length === 1 && line.firstChild?.nodeName === 'BR' ? '' : sourceText(line),
      )
      .join('\n');
    container.replaceWith(pre);
  }

  for (const node of content.querySelectorAll<HTMLElement>('pre, code')) {
    if (node.parentElement?.closest('pre, code') || !content.contains(node)) continue;
    if (node.querySelector('img, svg, math, a[href], button, input')) continue;
    const isPre = node.tagName === 'PRE';
    const inner = isPre ? node.querySelector<HTMLElement>(':scope > code:only-child') : null;
    const source = inner && soleCode(node, inner) ? inner : node;
    const text = sourceText(source);
    if (!text.trim()) continue;
    const language = languageOf(source);
    const parent = node.parentElement!;
    const alone = soleCode(parent, node);
    const nextToProse = [node.previousSibling, node.nextSibling].some(
      (sibling) => sibling?.nodeType === 3 && sibling.textContent?.trim(),
    );
    const isBlock =
      isPre ||
      text.includes('\n') ||
      (alone && ['P', 'DIV', 'FIGURE', 'BLOCKQUOTE'].includes(parent.tagName)) ||
      (parent === content && !nextToProse);
    if (!isBlock) {
      if (
        !node.childElementCount &&
        (language || /\b(?:SELECT|import|const|return)\s+\S/i.test(text))
      ) {
        highlights.push({ element: node, text, language });
      }
      continue;
    }

    const replace = !isPre && alone && parent.tagName === 'P' ? parent : node;
    const frame = doc.createElement(replace.parentElement?.closest('p') ? 'span' : 'div');
    frame.className = 'rich-code-block';
    if (replace !== node && replace.id) frame.id = replace.id;
    replace.replaceWith(frame);
    const inlineFrame = frame.tagName === 'SPAN';
    const pre = isPre ? node : doc.createElement(inlineFrame ? 'span' : 'pre');
    pre.classList.add('rich-code-source');
    const code = !isPre ? node : inner && source === inner ? inner : doc.createElement('code');
    code.textContent = text;
    if (language) code.classList.add('language-' + language);
    pre.replaceChildren(code);
    const controls = doc.createElement('span');
    controls.className = 'rich-code-controls';
    frame.append(pre, controls);
    const block = { element: code, text, language, controls };
    blocks.push(block);
    highlights.push(block);
  }
  return { blocks, highlights };
}
