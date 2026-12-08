import { generatePath } from 'react-router';
import { resources } from 'app/routes/resources';
import type { CatalogGameId, GameCategory } from './helpers/gameCatalog';

export * from './helpers/gameCatalog';

export const gamePreviewSrc = (id: CatalogGameId) =>
  `${import.meta.env.BASE_URL}games/covers/${id}.webp`;

export const gamePath = (id: CatalogGameId) =>
  id === 'world' ? resources.KeppyWorld : generatePath(resources.Game, { gameId: id });

export const catalogPath = (category: GameCategory) =>
  category === 'all' ? resources.Games : `${resources.Games}?category=${category}`;
