import { useCallback, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  FormControlLabel,
  ListItemIcon,
  MenuItem,
  MenuList,
  Popover,
  Slider,
  Stack,
  SvgIcon,
  Switch,
  Typography,
} from '@mui/material';
import NewYearScene from './NewYearScene';
import {
  type NewYearMode,
  newYearEffects,
  setNewYearPreferences,
  useNewYear,
} from './newYearPreferences';
import { useNewYearAudio } from './useNewYearAudio';

const icons: Record<NewYearMode, React.ReactNode> = {
  tree: (
    <>
      <path d="m12 2-5 6h3l-6 6h4l-5 5h18l-5-5h4l-6-6h3Z" />
      <path d="M12 19v3" />
    </>
  ),
  snow: (
    <>
      {[0, 60, 120].map((angle) => (
        <path
          key={angle}
          transform={'rotate(' + angle + ' 12 12)'}
          d="M12 2v20m-3-18 3 3 3-3m-6 16 3-3 3 3"
        />
      ))}
    </>
  ),
  lights: (
    <>
      <path d="M2 5q10 6 20 0M5 7v3m7-2v5m7-6v3" />
      <path d="M5 10c-3 2-2 5 0 5s3-3 0-5Zm7 3c-3 2-2 5 0 5s3-3 0-5Zm7-3c-3 2-2 5 0 5s3-3 0-5Z" />
    </>
  ),
  frost: (
    <>
      <path d="M3 21 20 4M5 19l1-7m2 4 7-1m-4-2 1-8m2 5 6-1m-3-2V3" />
      <path d="m3 15 2 3m6 0 3 1" />
    </>
  ),
  fireworks: (
    <>
      <path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4" />
      <path d="m12 10 2 2-2 2-2-2Z" />
    </>
  ),
  random: (
    <>
      <path d="M3 6h3c4 0 7 12 11 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m3-5c1-2 3-3 4-3h4m-3-3 3 3-3 3" />
    </>
  ),
  off: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m6 6 12 12" />
    </>
  ),
};

const Glyph = ({ kind }: { kind: NewYearMode }) => (
  <SvgIcon aria-hidden="true" sx={{ fontSize: 20, flexShrink: 0 }}>
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[kind]}
    </g>
  </SvgIcon>
);

const options = [...newYearEffects, 'random', 'off'] as const;

export default function NewYearMenu() {
  const { t } = useTranslation();
  const { mode, effect, sound, volume, revision } = useNewYear();
  const syncAudio = useNewYearAudio(sound, volume, revision);
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const headerRef = useCallback(
    (node: HTMLButtonElement | null) => setHeader(node?.closest('header') ?? null),
    [],
  );
  const update = (change: Parameters<typeof setNewYearPreferences>[0]) => {
    setNewYearPreferences(change);
    syncAudio();
  };
  const title = t('menu.newYear.title');
  return (
    <>
      <Button
        className="kep-new-year-trigger"
        ref={headerRef}
        variant="text"
        color="neutral"
        size="small"
        aria-label={title}
        title={title}
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchor)}
        aria-controls={anchor ? id : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          minWidth: 32,
          height: 36,
          px: { xs: 0.5, sm: 1 },
          gap: 0.75,
          flexShrink: 0,
          color: effect ? 'primary.main' : 'text.secondary',
        }}
      >
        <Glyph kind="snow" />
        <Box
          component="span"
          sx={{
            display: { xs: 'none', sm: 'inline' },
            whiteSpace: 'nowrap',
            '@media (min-width:1200px) and (max-width:1439px)': { display: 'none' },
          }}
        >
          {title}
        </Box>
      </Button>
      {header && effect && createPortal(<NewYearScene placement="trim" />, header)}
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            id,
            role: 'dialog',
            'aria-labelledby': id + '-title',
            sx: {
              mt: 0.75,
              width: 278,
              maxWidth: 'calc(100vw - 24px)',
              maxHeight: 'calc(100dvh - 32px)',
            },
          },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            px: 2.25,
            height: 58,
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: 'background.elevation1',
          }}
        >
          <Typography id={id + '-title'} component="h2" variant="subtitle1">
            {title}
          </Typography>
          <NewYearScene placement="preview" />
        </Stack>
        <MenuList
          autoFocusItem={Boolean(anchor)}
          variant="selectedMenu"
          aria-label={title}
          dense
          sx={{ py: 0.5 }}
        >
          {options.map((option) => (
            <MenuItem
              key={option}
              role="menuitemradio"
              aria-label={t('menu.newYear.' + option)}
              aria-checked={mode === option}
              selected={mode === option}
              onClick={() => update({ mode: option })}
              sx={{
                minHeight: 37,
                px: 2.25,
                '&.Mui-selected': { color: 'primary.main' },
                '@media (pointer:coarse)': { minHeight: 44 },
                ...(option === 'random' && {
                  borderTop: 1,
                  borderColor: 'divider',
                  mt: 0.5,
                  pt: 0.75,
                }),
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 32 }}>
                <Glyph kind={option} />
              </ListItemIcon>
              <Typography component="span" variant="body2" sx={{ flex: 1 }}>
                {t('menu.newYear.' + option)}
              </Typography>
              {option === 'random' && mode === 'random' && effect && (
                <Typography variant="caption" color="text.secondary" sx={{ mx: 0.75 }}>
                  {t('menu.newYear.' + effect)}
                </Typography>
              )}
              {mode === option && (
                <Box component="span" aria-hidden="true" sx={{ ml: 1, fontWeight: 600 }}>
                  ✓
                </Box>
              )}
            </MenuItem>
          ))}
        </MenuList>
        <Divider />
        <Box sx={{ px: 2.25, pt: 0.5, pb: 1.5 }}>
          <FormControlLabel
            labelPlacement="start"
            label={t('menu.newYear.sound')}
            disabled={!effect}
            sx={{ width: 1, m: 0, justifyContent: 'space-between', minHeight: 40 }}
            control={
              <Switch
                size="small"
                checked={Boolean(effect) && sound}
                onChange={(_, enabled) =>
                  update(enabled && !volume ? { sound: true, volume: 45 } : { sound: enabled })
                }
              />
            }
          />
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Typography
              component="span"
              id={id + '-volume'}
              variant="caption"
              color="text.secondary"
            >
              {t('menu.newYear.volume')}
            </Typography>
            <Slider
              aria-labelledby={id + '-volume'}
              getAriaValueText={(value) => value + '%'}
              size="small"
              min={0}
              max={100}
              step={5}
              value={volume}
              disabled={!effect || !sound}
              onChange={(_, value) => {
                if (typeof value === 'number') update({ volume: value });
              }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ minWidth: '4ch', textAlign: 'end', fontVariantNumeric: 'tabular-nums' }}
            >
              {volume}%
            </Typography>
          </Stack>
        </Box>
      </Popover>
    </>
  );
}
