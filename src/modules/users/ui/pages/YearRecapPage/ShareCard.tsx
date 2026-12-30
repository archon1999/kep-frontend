import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { shareFigures } from 'modules/users/application/yearRecap';
import type { YearRecap } from 'modules/users/domain/entities/yearRecap';
import RecapIcon from './RecapIcon';
import { pixelNumberPath } from './pixelNumberPath';
import { skylineArt } from './skylineArt';

type Figures = ReturnType<typeof shareFigures>;
const palette = { ice: '#98e0e6', gold: '#f6d89a', paper: '#080f18' };
const side = 1080;

// Keep the PNG independent of the viewer's theme and the profile's identity.
function draw(
  canvas: HTMLCanvasElement,
  logo: HTMLImageElement,
  title: string,
  date: string,
  figures: Figures,
  labels: string[],
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const sky = ctx.createLinearGradient(0, 0, 0, side);
  sky.addColorStop(0, '#0b121e');
  sky.addColorStop(0.55, '#102031');
  sky.addColorStop(0.93, '#224457');
  sky.addColorStop(1, palette.paper);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, side, side);
  ctx.fillStyle = '#f6fafc';
  ctx.font = '600 39px Inter, sans-serif';
  if (logo.naturalWidth) ctx.drawImage(logo, 66, 52, 58, 58);
  ctx.fillText('KEP.uz', logo.naturalWidth ? 140 : 66, 96);
  if (date) {
    ctx.font = '500 30px Inter, sans-serif';
    ctx.fillStyle = palette.ice;
    const x = side - 66 - ctx.measureText(date).width;
    ctx.fillRect(x - 26, 76, 10, 10);
    ctx.fillText(date, x, 92);
  }
  const titleInk = ctx.createLinearGradient(65, 0, 760, 0);
  titleInk.addColorStop(0, palette.gold);
  titleInk.addColorStop(1, palette.ice);
  ctx.fillStyle = titleInk;
  ctx.font = '600 71px Inter, sans-serif';
  ctx.fillText(title, 62, 213, 950);

  Object.values(figures).forEach((value, index) => {
    const x = 66 + (index % 2) * 500;
    const y = 270 + Math.floor(index / 2) * 219;
    ctx.fillStyle = '#385163';
    ctx.fillRect(x, y, 448, 2);
    ctx.fillStyle = index === 0 ? palette.gold : palette.ice;
    ctx.fillRect(x, y - 3, 8, 8);
    ctx.fillStyle = index === 0 ? palette.gold : '#f2f8fb';
    const pixelSize = Math.min(11, 445 / (String(value).length * 6 - 1));
    ctx.save();
    ctx.translate(x, y + 115 - pixelSize * 7);
    ctx.scale(pixelSize, pixelSize);
    ctx.fill(new Path2D(pixelNumberPath(value)));
    ctx.restore();
    ctx.fillStyle = '#c2d3e0';
    ctx.font = '500 32px Inter, sans-serif';
    ctx.fillText(labels[index], x, y + 172, 448);
  });

  ctx.save();
  const scale = side / 640;
  ctx.translate(0, side - 232 * scale);
  ctx.scale(scale, scale);
  for (const { path, tone, opacity } of skylineArt) {
    ctx.fillStyle = palette[tone];
    ctx.globalAlpha = opacity;
    ctx.fill(new Path2D(path));
  }
  ctx.restore();
  return true;
}

export default function ShareCard({ data, onClose }: { data: YearRecap; onClose: () => void }) {
  const { t } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = new URL(
    getResourceByUsername(resources.UserYearRecap, encodeURIComponent(data.username)),
    window.location.origin,
  ).href;
  useEffect(() => {
    let disposed = false;
    const figures = shareFigures(data);
    const labels = Object.keys(figures).map((key) => t(`users.recap.${key}`));
    const logo = new Image();
    logo.src = '/logo.svg';
    void Promise.allSettled([
      logo.decode(),
      document.fonts.load('600 71px Inter', t('users.recap.title')),
      document.fonts.load('500 32px Inter', labels.join('')),
    ]).then(() => {
      if (disposed || !canvas.current) return;
      setReady(
        draw(
          canvas.current,
          logo,
          t('users.recap.title'),
          data.final ? '' : t('users.recap.today'),
          figures,
          labels,
        ),
      );
    });
    return () => {
      disposed = true;
    };
  }, [data, t]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopy('copied');
    } catch {
      setCopy('manual');
    }
  }

  function save() {
    const link = document.createElement('a');
    if (!canvas.current) return;
    link.href = canvas.current.toDataURL('image/png');
    link.download = 'KEP-2026.png';
    link.click();
  }
  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="yr-share"
      aria-describedby="yr-share-info"
      sx={{
        '& .MuiDialog-paper': {
          m: 1.5,
          width: 'calc(100% - 24px)',
          maxWidth: 548,
          maxHeight: 'calc(100dvh - 24px)',
        },
      }}
    >
      <DialogTitle
        id="yr-share"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          pl: 2.5,
          typography: 'h6',
        }}
      >
        {t('users.recap.share')}
        <IconButton aria-label={t('users.recap.close')} onClick={onClose}>
          <RecapIcon name="close" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 2.5, pb: 2, pt: 2 }}>
        <canvas
          width={side}
          height={side}
          ref={canvas}
          style={{
            display: 'block',
            width: '100%',
            maxWidth: 'max(245px, calc(100dvh - 246px))',
            margin: '0 auto',
          }}
          aria-label={t('users.recap.share')}
        />
        <Typography id="yr-share-info" color="text.secondary" variant="body2" sx={{ mt: 1.5 }}>
          {t('users.recap.privacy')}
        </Typography>
        {copy === 'manual' && (
          <input
            readOnly
            aria-label={t('users.recap.copy')}
            onFocus={(event) => event.target.select()}
            value={url}
            style={{ width: '100%', marginTop: 8 }}
          />
        )}
      </DialogContent>
      <DialogActions
        disableSpacing
        sx={{
          px: 2.5,
          py: 2,
          gap: 1,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          '@media(max-width: 440px)': { '& > button': { width: '100%' } },
        }}
      >
        <Button
          onClick={copyLink}
          startIcon={<RecapIcon name={copy === 'copied' ? 'solve' : 'link'} />}
        >
          <span aria-live="polite">
            {t(copy === 'copied' ? 'users.recap.copied' : 'users.recap.copy')}
          </span>
        </Button>
        <Button
          variant="contained"
          disabled={!ready}
          startIcon={<RecapIcon name="download" />}
          onClick={save}
        >
          {t('users.recap.download')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
