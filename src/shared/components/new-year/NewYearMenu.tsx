import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  FormControlLabel,
  IconButton,
  ListItemIcon,
  MenuItem,
  MenuList,
  Popover,
  Slider,
  Stack,
  SvgIcon,
  Switch,
  Typography,
  useMediaQuery,
} from '@mui/material';
import NewYearLetter from './NewYearLetter';
import { useNewYearMusic } from './NewYearMusicProvider';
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

function AudioControl({
  label,
  enabled,
  disabled,
  onToggle,
  volume,
  volumeLabel,
  onVolume,
  children,
}: {
  label: string;
  enabled: boolean;
  disabled: boolean;
  onToggle: (enabled: boolean) => void;
  volume: number;
  volumeLabel: string;
  onVolume: (volume: number) => void;
  children?: React.ReactNode;
}) {
  return (
    <Box sx={{ px: 2.25, py: 0.5 }}>
      <FormControlLabel
        labelPlacement="start"
        label={label}
        disabled={disabled}
        sx={{ width: 1, m: 0, justifyContent: 'space-between', minHeight: 40 }}
        control={
          <Switch
            size="small"
            checked={enabled && !disabled}
            onChange={(_, value) => onToggle(value)}
          />
        }
      />
      {enabled && !disabled && (
        <>
          {children}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minHeight: 34 }}>
            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {volumeLabel}
            </Typography>
            <Slider
              aria-label={volumeLabel}
              getAriaValueText={(value) => value + '%'}
              size="small"
              step={5}
              value={volume}
              onChange={(_, value) => {
                if (typeof value === 'number') onVolume(value);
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
        </>
      )}
    </Box>
  );
}

export default function NewYearMenu() {
  const { t } = useTranslation();
  const {
    mode,
    effect,
    sound,
    volume,
    music,
    musicVolume,
    revision,
    snowMotion,
    snowman,
    surprises,
  } = useNewYear();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const syncAudio = useNewYearAudio(sound, volume, revision);
  const player = useNewYearMusic();
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const hasDecoration = Boolean(effect);
  useEffect(() => {
    const header = trigger.current?.closest('header');
    if (!hasDecoration || !header) return;
    const style = document.documentElement.style;
    const align = () => {
      style.setProperty('--kep-new-year-top', header.getBoundingClientRect().bottom + 'px');
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(header);
    return () => {
      observer.disconnect();
      style.removeProperty('--kep-new-year-top');
    };
  }, [hasDecoration]);
  const update = (change: Parameters<typeof setNewYearPreferences>[0]) => {
    setNewYearPreferences(change);
    syncAudio();
    player.sync(true);
  };
  const title = t('menu.newYear.title');
  return (
    <>
      <NewYearLetter />
      <Button
        ref={trigger}
        className="kep-new-year-trigger"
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
              width: 300,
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
        <Stack gap={0.5} sx={{ px: 2.25, py: 1 }}>
          {effect === 'snow' && (
            <>
              <FormControlLabel
                label={t('menu.newYear.animateSnow')}
                labelPlacement="start"
                sx={{ m: 0, justifyContent: 'space-between' }}
                control={
                  <Switch
                    size="small"
                    checked={snowMotion ?? !reducedMotion}
                    onChange={(_, checked) => update({ snowMotion: checked })}
                  />
                }
              />
              <FormControlLabel
                label={t('menu.newYear.snowmanShow')}
                labelPlacement="start"
                sx={{ m: 0, justifyContent: 'space-between' }}
                control={
                  <Switch
                    size="small"
                    checked={snowman}
                    onChange={(_, checked) => update({ snowman: checked })}
                  />
                }
              />
            </>
          )}
          <FormControlLabel
            label={
              <Box>
                <Typography variant="body2">{t('menu.newYear.surprises')}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('menu.newYear.surpriseTimes')}
                </Typography>
              </Box>
            }
            labelPlacement="start"
            sx={{ m: 0, justifyContent: 'space-between' }}
            control={
              <Switch
                size="small"
                disabled={!effect}
                checked={surprises}
                onChange={(_, checked) => update({ surprises: checked })}
              />
            }
          />
        </Stack>
        <Divider />
        <AudioControl
          label={t('menu.newYear.sound')}
          enabled={sound}
          disabled={!effect}
          onToggle={(enabled) =>
            update(enabled && !volume ? { sound: true, volume: 45 } : { sound: enabled })
          }
          volume={volume}
          volumeLabel={t('menu.newYear.volume')}
          onVolume={(value) => update({ volume: value })}
        />
        <Divider />
        <AudioControl
          label={t('menu.newYear.music')}
          enabled={music}
          disabled={!effect}
          onToggle={(enabled) =>
            update(enabled && !musicVolume ? { music: true, musicVolume: 30 } : { music: enabled })
          }
          volume={musicVolume}
          volumeLabel={t('menu.newYear.musicVolume')}
          onVolume={(value) => update({ musicVolume: value })}
        >
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <SvgIcon aria-hidden="true" sx={{ fontSize: 16, color: 'primary.main' }}>
              <path d="M12 4v11.3a3.7 3.7 0 1 0 2 3.2V8l6-1.5V2z" />
            </SvgIcon>
            <Typography variant="body2" sx={{ flex: 1, pl: 0.5 }}>
              {t('menu.newYear.tracks.' + player.trackKey)}
            </Typography>
            {([-1, 1] as const).map((direction) => {
              const label = t('menu.newYear.' + (direction < 0 ? 'previousTrack' : 'nextTrack'));
              return (
                <IconButton
                  key={direction}
                  size="small"
                  aria-label={label}
                  title={label}
                  onClick={() => player.skip(direction)}
                  sx={{ width: 36, height: 36 }}
                >
                  <SvgIcon
                    fontSize="small"
                    aria-hidden="true"
                    sx={direction < 0 ? { transform: 'rotate(180deg)' } : undefined}
                  >
                    <path d="m5 5 10 7-10 7zM17 5h2v14h-2z" />
                  </SvgIcon>
                </IconButton>
              );
            })}
          </Stack>
          {player.needsRetry && (
            <Button size="small" onClick={player.retry}>
              {t('menu.newYear.retryMusic')}
            </Button>
          )}
        </AudioControl>
      </Popover>
    </>
  );
}
