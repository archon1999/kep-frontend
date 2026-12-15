import { yellow } from '@mui/material/colors';
import { type DifficultyKey, difficultyColorByKey } from 'modules/problems/config/difficulty';

export const difficultyAccent = (key: DifficultyKey) =>
  key === 'advanced' ? 'var(--rating-yellow)' : difficultyColorByKey[key] + '.main';

export const difficultyAccentStyles = {
  '--rating-yellow': yellow[600],
  '[data-kep-color-scheme="light"] &': { '--rating-yellow': 'var(--kep-gold)' },
};
