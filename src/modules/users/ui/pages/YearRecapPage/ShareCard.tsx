import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { shareFigures } from 'modules/users/application/yearRecap';
import type { YearRecap } from 'modules/users/domain/entities/yearRecap';

type Figures = ReturnType<typeof shareFigures>;

// Render only the anonymous totals. The preview canvas is the source of the saved PNG.
function draw(canvas: HTMLCanvasElement, title: string, figures: Figures, labels: string[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sky = ctx.createLinearGradient(0, 0, 1080, 780);
  sky.addColorStop(0, '#0a111a');
  sky.addColorStop(1, '#132932');
  const ink = ctx.createLinearGradient(70, 0, 760, 0);
  ink.addColorStop(0, '#f2d599');
  ink.addColorStop(1, '#93d7e2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 780);
  ctx.strokeStyle = '#43606a';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 1016, 716);
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = i % 4 ? '#93d7e2' : '#f2d599';
    const x = 665 + ((i * 131) % 350),
      y = 65 + ((i * i * 73) % 195);
    const size = 2 + (i % 4);
    ctx.fillRect(x, y, size, size);
    if (i % 9 === 1) {
      ctx.fillRect(x - size * 2, y, size * 5, size);
      ctx.fillRect(x, y - size * 2, size, size * 5);
    }
  }
  ctx.fillStyle = '#f3fbfe';
  ctx.font = '600 37px Arial, sans-serif';
  ctx.fillText('KEP.uz', 86, 118);
  ctx.fillStyle = ink;
  ctx.font = '500 59px Arial, sans-serif';
  ctx.fillText(title, 82, 229, 870);
  Object.values(figures).forEach((value, index) => {
    const x = 86 + (index % 2) * 480,
      y = 305 + Math.floor(index / 2) * 211;
    ctx.fillStyle = '#41606b';
    ctx.fillRect(x, y, 424, 2);
    ctx.fillStyle = '#f2d599';
    ctx.fillRect(x, y - 3, 8, 8);
    ctx.fillStyle = '#bcd1da';
    ctx.font = '500 32px Arial, sans-serif';
    ctx.fillText(labels[index], x, y + 60, 418);
    ctx.fillStyle = '#effcfc';
    ctx.font = '500 80px "Alpha Lyrae", monospace';
    ctx.fillText(String(value), x, y + 160, 418);
  });
}

export default function ShareCard({ data, onClose }: { data: YearRecap; onClose: () => void }) {
  const { t } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let disposed = false;
    const figures = shareFigures(data);
    const labels = Object.keys(figures).map((key) => t(`users.recap.${key}`));
    const title = t('users.recap.title') + (data.final ? '' : ' · ' + t('users.recap.today'));
    void document.fonts.ready.then(() => {
      if (!disposed && canvas.current) {
        draw(canvas.current, title, figures, labels);
        setReady(true);
      }
    });
    return () => {
      disposed = true;
    };
  }, [data, t]);
  function save() {
    const link = document.createElement('a');
    if (!canvas.current) return;
    link.href = canvas.current.toDataURL('image/png');
    link.download = 'KEP-2026.png';
    link.click();
  }
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="yr-share">
      <DialogTitle id="yr-share">{t('users.recap.share')}</DialogTitle>
      <DialogContent>
        <canvas
          width="1080"
          height="780"
          ref={canvas}
          style={{ display: 'block', width: '100%', marginBottom: 12 }}
          aria-label={t('users.recap.share')}
        />
        {t('users.recap.privacy')}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('users.recap.close')}</Button>
        <Button variant="contained" disabled={!ready} onClick={save}>
          {t('users.recap.download')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
