type Label = (key: string, values?: Record<string, number>) => string;

export function validationMessages(value: unknown, label: Label): string[] {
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
    const numbered = /^(output_mismatch|rejected_case) (\d+)$/.exec(node);
    const message = numbered ? translated(numbered[1]) + ' ' + numbered[2] : translated(node);
    return [[...path.map(translated), message].join(' · ')];
  }

  return messages(value, []);
}
