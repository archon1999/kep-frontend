import { cppMembers, pythonMembers } from './catalog.ts';

export type Language = 'python' | 'cpp';
export type Scope = number | 'playground';
export type Suggestion = { label: string; detail?: string; kind?: number };
export type Query = { id: number; source: string; line: number; column: number };
export type Reply = { id: number; items: Suggestion[]; busy?: boolean };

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
  'accumulate array begin binary_search bitset ceil cin cout deque end endl fill find fixed floor gcd greater iota ios ios_base lcm list lower_bound make_pair map max min multimap multiset next_permutation pair partial_sum pow priority_queue queue reverse set setprecision size sort sqrt stack string swap tie to_string tuple unique unordered_map unordered_multimap unordered_multiset unordered_set upper_bound vector';
const headers =
  'algorithm array bits/stdc++.h bitset cmath deque functional iomanip iostream limits list map numeric queue set stack string tuple unordered_map unordered_set utility vector';
const labels = (names: string): Suggestion[] => names.split(' ').map((label) => ({ label }));

export function localCompletions(
  language: Language,
  scope: Scope,
  source: string,
  before: string,
  word: string,
  triggered: boolean,
) {
  const member = /(?:\.|->)$/.test(before);
  // A member chain such as obj.x. must not reuse an unrelated local x.
  const variable = before.match(/(?:^|[^\w.:>])([A-Za-z_]\w{0,99})\s*(?:\.|->)$/)?.[1];
  let items: Suggestion[] = [];
  let trusted = false;
  if (language === 'python') {
    const names = member ? variable && pythonMembers(source, variable) : python;
    if (names) items = labels(names);
  } else if (member) {
    const result = variable && cppMembers(source, variable, scope === 'playground');
    if (result) {
      trusted = result.standard;
      items = labels(result.names).map(({ label }) => ({
        label,
        kind: label === 'first' || label === 'second' ? 5 : 2,
        detail: 'std::' + result.type,
      }));
    }
  } else if (/\bstd::$/.test(before)) {
    items = labels(stl);
    trusted = true;
  } else if (!before.endsWith('::')) {
    items = labels(cpp + ' main std ' + stl);
    trusted = true;
  }
  const matches = items.some(({ label }) => label.startsWith(word));
  // Ctrl+Space at an empty position can still request the full semantic list.
  const immediate = trusted && matches && (triggered || word.length > 0);
  return { items, matches, immediate, incomplete: immediate && !member };
}

export const headerSuggestions = (line: string) => {
  const name = line.match(/^\s*#\s*include\s*<([a-zA-Z_./+]*)$/)?.[1];
  if (name === undefined) return;
  return { name, headers: headers.split(' ').filter((header) => header.startsWith(name)) };
};
