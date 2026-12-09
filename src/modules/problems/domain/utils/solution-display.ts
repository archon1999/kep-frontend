import type { ProblemAvailableLanguage, ProblemSolutionCode } from '../entities/problem.entity.ts';

const syntax: Record<string, string> = {
  py: 'python',
  python3: 'python',
  js: 'javascript',
  ts: 'typescript',
  html: 'xml',
  cs: 'csharp',
  rs: 'rust',
  kt: 'kotlin',
  hs: 'haskell',
  text: 'plaintext',
};

export function solutionSource({ lang, code }: ProblemSolutionCode) {
  const language = syntax[lang] ?? lang;
  const safeLanguage = /^[a-z0-9+#-]+$/i.test(language) ? language : 'plaintext';
  const source = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<pre><code class="language-${safeLanguage}">${source}</code></pre>`;
}

export function solutionChoices(
  codes: ProblemSolutionCode[],
  languages: ProblemAvailableLanguage[],
  selected: string,
  editorLang?: string,
) {
  const order = new Map(languages.map((item, index) => [item.lang, index]));
  const repeated = new Map<string, number>();
  const choices = codes
    .filter((item) => item.code.trim())
    .map((item) => {
      const index = order.get(item.lang);
      const label = index == null ? item.lang : languages[index].langFull || item.lang;
      const number = (repeated.get(item.lang) ?? 0) + 1;
      repeated.set(item.lang, number);
      return {
        ...item,
        id: item.lang + '-' + number,
        label: number > 1 ? label + ' #' + number : label,
        order: index ?? languages.length,
      };
    })
    .sort((a, b) => a.order - b.order);
  const active =
    choices.find((item) => item.id === selected) ??
    choices.find((item) => item.lang === editorLang) ??
    choices[0];
  return { choices, active };
}
