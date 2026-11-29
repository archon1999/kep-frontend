import type { Fields, Kind } from '..';

export function initialFields(kind: Kind): Fields {
  if (kind === 'problem')
    return {
      body: {},
      difficulty: 1,
      time: 1000,
      memory: 256,
      public: false,
      samples: [{ input: '', output: '' }],
      cases: [{ input: '', output: '' }],
      reference: { lang: 'py', source: '' },
      wrong: { lang: 'py', source: '' },
    };
  if (kind === 'question')
    return {
      body: {},
      type: 1,
      difficulty: 1,
      options: [
        { text: {}, correct: true },
        { text: {}, correct: false },
      ],
      bank: false,
    };
  if (kind === 'arena')
    return { seconds: 60, count: 1, mode: 1, pool: [], chapters: [], private: false };
  return { format: 'ACM10M', participation: 1, slots: [], private: false };
}
