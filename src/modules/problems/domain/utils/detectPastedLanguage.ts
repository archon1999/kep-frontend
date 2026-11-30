import { AttemptLangs, type ProblemAvailableLanguage } from '../entities/problem.entity.ts';

// Count distinct syntax features, so repeated occurrences of one word cannot outweigh a language.
const signatures: Partial<Record<AttemptLangs, RegExp[]>> = {
  [AttemptLangs.PYTHON]: [
    /^[ \t]*(?:async[ \t]+)?def[ \t]+\w+\s*\(/m,
    /^[ \t]*(?:from[ \t]+[\w.]+[ \t]+import\b|import[ \t]+[a-z_]\w*(?:\.\w+)*[ \t]*(?:$|,|as\b))/m,
    /^[ \t]*(?:(?:if|elif|for|while|with|class|except)\b[^\n]*|else|try|finally):[ \t]*$/m,
    /\b(?:sys\.(?:stdin|stdout)|__name__[ \t]*==)/,
  ],
  [AttemptLangs.CPP]: [
    /^[ \t]*#[ \t]*include[ \t]*<(?:bits\/stdc\+\+\.h|[a-z]\w*)>/m,
    /\b(?:using\s+(?:namespace\s+)?std\b|std::(?:cin|cout|string|vector|sort|map|set|array|pair|int\d+_t)\b)/,
    /\b(?:cin\s*>>|cout\s*<<|(?:ios|ios_base)::sync_with_stdio|(?:vector|unordered_map|template)\s*<)/,
  ],
  [AttemptLangs.JAVA]: [
    /^[ \t]*import[ \t]+(?:static[ \t]+)?(?:java|javax)\.[\w.*]+[ \t]*;/m,
    /\bstatic\s+void\s+main\s*\(/,
    /\b(?:System\.(?:out|in|err)\b|new\s+(?:Scanner|BufferedReader)\s*\()/,
    /\bpublic\s+(?:(?:final|abstract)\s+)?class\s+\w+/,
  ],
  [AttemptLangs.CSHARP]: [
    /^[ \t]*(?:global[ \t]+)?using[ \t]+System(?:\.\w+)*[ \t]*;/m,
    /\b(?:System\.)?Console\.(?:Read|Write|In\b|Out\b)/,
    /\bstatic\s+(?:void|int)\s+Main\s*\(/,
  ],
  [AttemptLangs.KOTLIN]: [
    /\bfun\s+\w+\s*\(/,
    /\bval\s+\w+|^[ \t]*import[ \t]+kotlin\./m,
    /\b(?:readln|listOf|mutableListOf|IntArray)\s*\(|\breadLine\s*\(\s*\)!!/,
  ],
  [AttemptLangs.RUST]: [
    /(?:^|[;{}])\s*(?:(?:pub|async|unsafe|const)\s+)*fn\s+\w+\s*(?:<[^>\n]+>\s*)?\(/m,
    /\b(?:use\s+(?:std|core|crate)::|let\s+mut\s+\w+)/,
    /\b(?:println|print|eprintln|vec|format)!\s*(?:\(|\[|\{)/,
  ],
  [AttemptLangs.GO]: [
    /^[ \t]*package[ \t]+main[ \t]*$/m,
    /\bfunc\s+(?:\([^()\n]+\)\s*)?\w+\s*\(/,
    /\b(?:fmt\.(?:F?(?:Scan|Print)\w*)|bufio\.New\w+|os\.Std(?:in|out))\b/,
  ],
  [AttemptLangs.TS]: [
    /\b(?:interface\s+\w+\s*(?:<|extends\b|\{)|type\s+\w+\s*(?:<[^>\n]+>\s*)?=)/,
    /:\s*(?:number|string|boolean|unknown|never|any|void|bigint)\b|\b(?:const|let)\s+\w+\s*:\s*\w+/,
    /\b(?:as\s+(?:const|number|string|boolean)\b|Deno\.(?:stdin|stdout|read\w*)\b)/,
  ],
  [AttemptLangs.KEP]: [
    /\b(?:son|matn|kasr|belgi|mantiq)(?:\[\])?\s+\w+\s*[=;,)]/,
    /\b(?:uqi(?:_satr|_soz|_kasr)?|chiqar(?:_aniq)?)\s*\(/,
    /\b(?:shundat\s+\w+\s*\(|dab\s+ol\s*;|aylan\s+\w+\s*=)/,
  ],
  [AttemptLangs.PHP]: [
    /<\?php\b/i,
    /\$\w+\s*(?:=(?!=)|->)|\$_(?:GET|POST|SERVER)\b/,
    /\b(?:public|private|protected|static)\s+function\b|\bforeach\s*\([^)\n]*\bas\s+\$/,
  ],
  [AttemptLangs.HASKELL]: [
    /^[ \t]*(?:main\s*::|main[ \t]*=[ \t]*(?:do|interact|print|putStrLn)\b)/m,
    /\b(?:putStrLn|getContents|getLine|readLn)\b(?!\s*\()/,
    /^[ \t]*import[ \t]+(?:qualified[ \t]+)?(?:Data|Control|System|Text)\./m,
  ],
  [AttemptLangs.R]: [
    /\b(?:library|readLines|read\.table|as\.(?:integer|numeric)|data\.frame|cat)\s*\(/,
    /\b\w+[ \t]*<-[ \t]*(?:c|scan|function)\s*\(/,
  ],
  [AttemptLangs.BASH]: [
    /\$\(\(|\$\{[A-Za-z_]\w*[:}]/,
    /^[ \t]*(?:set[ \t]+-[a-z]+|(?:read|echo)[ \t]+-[a-z]+)\b/m,
    /(?:;|^)[ \t]*(?:then|fi|done|esac)\b/m,
  ],
  [AttemptLangs.SQL]: [
    /^[ \t]*select\s+(?:distinct\s+)?(?:[*\d"(]|case\b|[\w.]+(?:\s*[(,;]|\s+(?:as|from)\b))/im,
    /^[ \t]*(?:insert\s+into|delete\s+from|(?:create|alter|drop)\s+table|update\s+\w+\s+set|with\s+\w+\s+as\s*\()/im,
  ],
  [AttemptLangs.HTML]: [
    /<!doctype\s+html\b|<(?:html|head|body)(?:\s|>)/i,
    /<\/(?:div|p|span|h[1-6]|main|section|script|button|ul|table|form|a|li)\s*>|<(?:br|img|input)(?:\s|\/?>)/i,
  ],
};

// Mask strings and comments before looking for keywords in code. Keep quote markers for SQL.
const literalsAndComments =
  /"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'|`(?:\\[\s\S]|[^`\\])*`|\/\*[\s\S]*?(?:\*\/|$)|<!--[\s\S]*?(?:-->|$)|\/\/[^\r\n]*|--[ \t][^\r\n]*|#(?![ \t]*include\b)[^\r\n]*/g;

const interpreters: Record<string, AttemptLangs> = {
  python: AttemptLangs.PYTHON,
  node: AttemptLangs.JS,
  deno: AttemptLangs.TS,
  php: AttemptLangs.PHP,
  bash: AttemptLangs.BASH,
  sh: AttemptLangs.BASH,
  Rscript: AttemptLangs.R,
  runghc: AttemptLangs.HASKELL,
};

// These idioms can be valid in more than one language. Prefer the current compatible compiler.
const commonSyntax: [RegExp, ...AttemptLangs[]][] = [
  [
    /^[ \t]*#[ \t]*include[ \t]*<\w+\.h>|\b(?:printf|scanf|puts|fgets)\s*\(/m,
    AttemptLangs.C,
    AttemptLangs.CPP,
  ],
  [/\b(?:input\s*\(\s*\)|map\s*\(\s*int\b|range\s*\()/, AttemptLangs.PYTHON],
  [/\b(?:require\s*\(|process\.(?:stdin|stdout)\b)/, AttemptLangs.JS],
  [
    /\bconsole\.(?:log|error)\s*\(|\bfunction\s+\w+\s*\(|\bconst\s+[\w$]+\s*=/,
    AttemptLangs.JS,
    AttemptLangs.TS,
  ],
  [/^[ \t]*println\s*\(/m, AttemptLangs.KOTLIN],
  [/^[ \t]*print\s*\(/m, AttemptLangs.PYTHON, AttemptLangs.R, AttemptLangs.KOTLIN],
  [/^[ \t]*[\w.]+[ \t]+<-[ \t]+\S/m, AttemptLangs.R],
  [/^[ \t]*(?:read[ \t]+\w+[ \t]*|echo[ \t]+[^;\s][^;\n]*)$/m, AttemptLangs.BASH],
];

export const detectPastedLanguage = (
  source: string,
  availableLanguages?: ProblemAvailableLanguage[],
  currentLang?: string | null,
): string | null => {
  if (!availableLanguages?.length) return null;
  const isAvailable = (lang: string) => availableLanguages.some((item) => item.lang === lang);
  const sample = source.trimStart().slice(0, 64 * 1024);
  if (!sample) return null;
  const interpreter =
    /^#![^\n]*?\b(python|node|deno|php|bash|sh|Rscript|runghc)(?:\d+(?:\.\d+)*)?\b/.exec(
      sample,
    )?.[1];
  if (interpreter) return isAvailable(interpreters[interpreter]) ? interpreters[interpreter] : null;

  const code = sample.replace(literalsAndComments, (part) => (/^['"`]/.test(part) ? '""' : ' '));
  const ranked = Object.entries(signatures)
    .map(([lang, patterns]) => ({
      lang,
      score: patterns.filter((pattern) => pattern.test(code)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  // Rank before checking availability: an unavailable language should not promote a weaker match.
  const [best, second] = ranked;
  if (best) {
    return best.score !== second?.score && isAvailable(best.lang) ? best.lang : null;
  }

  for (const [pattern, primary, ...compatible] of commonSyntax) {
    if (!pattern.test(code)) continue;
    const preferred = compatible.find((lang) => lang === currentLang && isAvailable(lang));
    return preferred ?? (isAvailable(primary) ? primary : null);
  }
  return null;
};
