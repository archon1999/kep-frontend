import { type Palette, alpha, getContrastRatio } from '@mui/material/styles';
import { medalColors } from 'app/theme/colors/medals';
import { blue, purple, red } from 'app/theme/palette/colors';
import type { ExampleAppearance } from './exampleMotion';

// The stored diagrams use a shared set of swatches. Keep other authored colors intact.
export function exampleAppearance(
  palette: Palette,
  fontFamily = 'system-ui, sans-serif',
): ExampleAppearance {
  const { background, primary, secondary, text, common } = palette;
  const medals = medalColors[palette.mode];
  const swatches: Record<string, string> = {
    '#102238': background.default,
    '#131821': background.elevation1,
    '#191e28': palette.divider,
    '#e5bf73': medals.gold,
    '#c6cedb': medals.silver,
    '#cc936d': medals.bronze,
    '#203b56': background.elevation2,
    '#34506a': primary.lighter,
    '#385773': background.elevation4,
    '#7591ae': text.secondary,
    '#b2c7de': text.secondary,
    '#f1f7ff': text.primary,
    '#f5f9ff': text.primary,
    '#57e0c3': primary.main,
    '#ffcf72': secondary.main,
    '#78bcff': palette.mode === 'dark' ? blue[300] : blue[700],
    '#ff8592': palette.mode === 'dark' ? red[300] : red[600],
    '#c9a9ff': palette.mode === 'dark' ? purple[200] : purple[700],
    '#17645e': alpha(palette.chGreen[500], 0.28),
    '#204847': alpha(primary.main, 0.2),
    '#3f4653': alpha(secondary.main, 0.14),
    '#57e0c327': alpha(primary.main, 0.16),
    '#57e0c320': alpha(primary.main, 0.12),
    '#ffcf7233': alpha(secondary.main, 0.2),
  };

  return {
    fontFamily,
    color(swatch, fill) {
      const key = swatch.toLowerCase();
      if (key === '#102237' && fill) {
        return getContrastRatio(fill, common.white) > getContrastRatio(fill, common.black)
          ? common.white
          : common.black;
      }
      return swatches[key] ?? swatch;
    },
  };
}
