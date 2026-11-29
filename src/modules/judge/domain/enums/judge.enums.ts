export const kinds = ['problem', 'question', 'contest', 'arena'] as const;
export const roles = ['setter', 'editor', 'organizer', 'reviewer', 'publisher', 'admin'] as const;
export type Kind = (typeof kinds)[number];
export type Role = (typeof roles)[number];
export type Lang = 'uz' | 'ru' | 'en';
