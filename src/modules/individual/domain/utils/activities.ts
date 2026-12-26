import type { Solution, Term } from '../entities';

// A first acceptance appears once in the feed, even when it also fulfils an
// assignment during class or comes from a scheduled contest.
export const isIndependent = (s: Solution) =>
  s.lesson === null && !s.homework && s.contestId === null;

export function solutionGroups(solutions: Solution[], query: string) {
  const search = normalizeSearch(query);
  const id = /^#\s*(\d+)$/.exec(search)?.[1];
  const all = !search
    ? solutions
    : solutions.filter((s) =>
        id ? s.id === Number(id) : normalizeSearch(s.id + ' ' + s.title).includes(search),
      );
  return {
    all,
    inClass: all.filter((s) => s.lesson !== null),
    independent: all.filter(isIndependent),
    assignedSet: all.filter((s) => s.homework),
    inContest: all.filter((s) => s.contestId !== null),
  };
}

export const byDay = (solutions: Solution[]) => {
  const dates = new Map<string, Solution[]>();
  for (const s of solutions) {
    const group = dates.get(s.date);
    if (group) group.push(s);
    else dates.set(s.date, [s]);
  }
  return [...dates].sort(([a], [b]) => b.localeCompare(a));
};

export const normalizeSearch = (text: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/['‘’ʼʻ\x60\p{M}]/gu, '')
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim();

export function findTerms(terms: Term[], query: string) {
  const words = normalizeSearch(query).split(' ');
  const phrase = words.join('');
  return terms
    .flatMap((term) => {
      const name = normalizeSearch(term.name).replace(/ /g, '');
      const text = name + ' ' + normalizeSearch(term.meaning);
      const rank =
        !phrase || name === phrase
          ? 0
          : name.startsWith(phrase)
            ? 1
            : name.includes(phrase)
              ? 2
              : words.every((word) => text.includes(word))
                ? 3
                : -1;
      return rank < 0 ? [] : [{ term, rank }];
    })
    .sort((a, b) => a.rank - b.rank || a.term.name.localeCompare(b.term.name))
    .map(({ term }) => term);
}
