export type Language = 'python' | 'cpp';
export type Scope = number | 'playground';
export type Suggestion = { label: string; detail?: string; kind?: number };
export type Query = { id: number; source: string; line: number; column: number };
export type Reply = { id: number; items: Suggestion[] };

export const completionLanguage = (language: string): Language | undefined => {
  if (language === 'python' || language === 'py') return 'python';
  if (language === 'cpp') return 'cpp';
};

// Monaco filters a provider's original result as more letters are typed.
// Reject edits anywhere else, including a switch to another expression.
export const sameWord = (original: string, current: string, offset: number) => {
  const added = current.length - original.length;
  return (
    added >= 0 &&
    current.startsWith(original.slice(0, offset)) &&
    current.endsWith(original.slice(offset)) &&
    /^\w*$/.test(current.slice(offset, offset + added))
  );
};

const python =
  'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield abs all any bin bool bytes chr dict enumerate filter float frozenset input int isinstance len list map max min next open ord pow print range reversed round set slice sorted str sum tuple zip';
const cpp =
  'auto bool break case char class const constexpr continue default do double else enum false float for if int long namespace nullptr private public return short signed static struct switch template true typename unsigned using void while';
const stl =
  'accumulate array begin binary_search bitset ceil cin cout deque end endl fill find fixed floor gcd greater iota ios ios_base lcm lower_bound make_pair map max min multiset next_permutation pair partial_sum pow priority_queue queue reverse set setprecision size sort sqrt stack string swap tie to_string tuple unique unordered_map unordered_set upper_bound vector';
const headers =
  'algorithm array bits/stdc++.h bitset cmath deque functional iomanip iostream limits map numeric queue set stack string tuple unordered_map unordered_set utility vector';
const sequence =
  'at back begin clear empty end erase front insert pop_back push_back emplace_back resize size';
const associative = 'begin clear count empty end erase find insert size';
const methods: Record<string, string> = {
  vector: sequence + ' capacity data reserve',
  deque: sequence + ' pop_front push_front emplace_front',
  string:
    'at back begin clear empty end erase front insert pop_back push_back resize size append compare data find length replace substr',
  set: associative + ' lower_bound upper_bound',
  map: associative + ' at lower_bound upper_bound',
  unordered_set: associative,
  unordered_map: associative + ' at',
  stack: 'empty pop push size top',
  priority_queue: 'empty pop push size top',
  queue: 'back empty front pop push size',
};

// Used while offline, on unsupported devices or when all remote slots are busy.
export const fallback = (
  language: Language,
  scope: Scope,
  source: string,
  beforeWord: string,
): Suggestion[] => {
  let names = python;
  if (language === 'cpp') {
    if (/std::$/.test(beforeWord)) names = stl;
    else if (/(?:\.|->)$/.test(beforeWord)) {
      const variable = beforeWord.match(/\b([A-Za-z_]\w{0,99})\s*(?:\.|->)$/)?.[1];
      if (!variable) return [];
      const pattern = new RegExp(
        '\\b(\\w{1,40})(?:\\s*<[^;\\n]{1,160}>)?\\s+(?:[*&]\\s*)?' + variable + '\\b',
        'g',
      );
      const type = Array.from(source.matchAll(pattern))
        .reverse()
        .find((m) => Object.prototype.hasOwnProperty.call(methods, m[1]))?.[1];
      if (!type) return [];
      names = methods[type];
      if (scope === 'playground' && /^(unordered_)?(map|set)$/.test(type)) names += ' contains';
    } else names = cpp + ' std ' + stl;
  } else if (beforeWord.endsWith('.')) {
    if (/\bmath\.$/.test(beforeWord))
      names = 'ceil comb cos factorial floor gcd inf isqrt lcm log log2 pi pow sin sqrt';
    else return [];
  }
  return names.split(' ').map((label) => ({ label }));
};

export const headerSuggestions = (line: string) => {
  const name = line.match(/^\s*#\s*include\s*<([a-zA-Z_./+]*)$/)?.[1];
  if (name === undefined) return;
  return { name, headers: headers.split(' ').filter((header) => header.startsWith(name)) };
};
