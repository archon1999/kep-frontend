import type { CaseResult } from '../../../domain';

type Label = (key: string, values?: Record<string, number>) => string;

export function caseLabel(row: CaseResult, label: Label) {
  const group = { sample: 'sampleNumber', hidden: 'hiddenNumber', generated: 'seedNumber' }[
    row.group
  ];
  return label(group, { n: row.index });
}

export function validationMessages(value: unknown, label: Label, cases?: CaseResult[]): string[] {
  const translated = (key: string) => {
    const text = label(key);
    return text === 'judge.' + key ? key : text;
  };

  function messages(node: unknown, path: string[]): string[] {
    if (Array.isArray(node)) return node.flatMap((entry) => messages(entry, path));
    if (node && typeof node === 'object') {
      return Object.entries(node).flatMap(([key, child]) =>
        messages(child, key === 'detail' ? path : [...path, key]),
      );
    }
    if (typeof node !== 'string') return [];

    if (path[path.length - 1] === 'pool') {
      const available = /^compatible_questions (\d+)\/(\d+)$/.exec(node);
      if (available) {
        return [
          label('arenaAvailability', {
            available: Number(available[1]),
            needed: Number(available[2]),
          }),
        ];
      }
      const reason = /^(pool_[a-z_]+) (\d+)$/.exec(node);
      if (reason) {
        const explanation = label(reason[1], { n: Number(reason[2]) });
        if (explanation !== 'judge.' + reason[1]) return [explanation];
      }
    }
    const numbered =
      /^(output_mismatch|rejected_case|unexpected_verdict|execution_failed|non_deterministic) (\d+)$/.exec(
        node,
      );
    const row = numbered && cases?.[Number(numbered[2]) - 1];
    if (numbered && row) {
      const reason =
        {
          output_mismatch: 'wrongOutput',
          rejected_case: 'invalidCase',
          unexpected_verdict: 'stoppedEarly',
        }[numbered[1]] ?? numbered[1];
      return [[...path.map(translated), caseLabel(row, label), translated(reason)].join(' · ')];
    }
    const message = numbered ? translated(numbered[1]) + ' ' + numbered[2] : translated(node);
    return [[...path.map(translated), message].join(' · ')];
  }

  return messages(value, []);
}
