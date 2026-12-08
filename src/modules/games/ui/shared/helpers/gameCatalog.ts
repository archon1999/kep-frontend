import type { GameId } from '../../../domain/entities/games.types.ts';

export const gameCategories = ['all', 'adventure', 'logic', 'math', 'memory'] as const;
export type GameCategory = (typeof gameCategories)[number];
export type CatalogGameId = GameId | 'world';

export type GameCardData = {
  id: GameId;
  icon: string;
  category: Exclude<GameCategory, 'all'>;
};

export const gamesCatalog: readonly GameCardData[] = [
  { id: 'keppy-world', icon: 'mdi:compass-outline', category: 'adventure' },
  { id: 'code-islands', icon: 'mdi:code-braces', category: 'adventure' },
  { id: 'bug-hunt', icon: 'mdi:bug-outline', category: 'logic' },
  { id: 'logic-circuit', icon: 'mdi:source-branch', category: 'logic' },
  { id: 'memory-grid', icon: 'mdi:grid', category: 'memory' },
  { id: 'math-compare', icon: 'mdi:compare-horizontal', category: 'math' },
  { id: 'quick-math', icon: 'mdi:calculator-variant-outline', category: 'math' },
  { id: 'number-sequence', icon: 'mdi:ray-start-arrow', category: 'math' },
  { id: 'number-hunt', icon: 'mdi:gesture-tap', category: 'memory' },
  { id: 'memory-matrix', icon: 'mdi:table-large', category: 'memory' },
];

export const parseCategory = (value: unknown): GameCategory =>
  gameCategories.find((category) => category === value) ?? 'all';

export const gamesInCategory = (category: GameCategory): CatalogGameId[] => {
  const ids = gamesCatalog
    .filter((game) => category === 'all' || game.category === category)
    .map((game) => game.id);
  return category === 'all' || category === 'adventure' ? ['world', ...ids] : ids;
};

export const randomGame = (category: GameCategory, signedIn: boolean) => {
  const playable = gamesInCategory(category).filter((id) => signedIn || id !== 'world');
  return playable[Math.floor(Math.random() * playable.length)];
};

export const nextGame = (id: GameId): GameId => {
  const category = gamesCatalog.find((game) => game.id === id)?.category;
  const group = gamesCatalog.filter((game) => game.category === category);
  const current = group.findIndex((game) => game.id === id);
  return group[(current + 1) % group.length]?.id ?? 'bug-hunt';
};
