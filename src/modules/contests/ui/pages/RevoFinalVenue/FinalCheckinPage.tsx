import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  type FinalIdentity,
  claimFinalSeat,
  downloadFinalWallpaper,
  readFinalIdentity,
  wallpaperDocument,
} from 'modules/contests/application/finalVenue';

export default function FinalCheckinPage() {
  const { t } = useTranslation();
  const [identity, setIdentity] = useState<FinalIdentity>();
  const [number, setNumber] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const pendingIdentity = useRef<Promise<FinalIdentity> | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let active = false;
    const refresh = async () => {
      if (active) return;
      active = true;
      try {
        const pending = readFinalIdentity(controller.signal);
        pendingIdentity.current = pending;
        const result = await pending;
        if (controller.signal.aborted) return;
        setIdentity(result);
        if (result.seat) sessionStorage.setItem('revo507-claimed', '1');
        else if (sessionStorage.getItem('revo507-claimed')) {
          sessionStorage.removeItem('revo507-claimed');
          downloadFinalWallpaper(true);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) pendingIdentity.current = null;
        active = false;
      }
    };
    void refresh();
    const timer = window.setInterval(() => {
      if (sessionStorage.getItem('revo507-claimed')) void refresh();
    }, 5000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(false);
    try {
      if (!identity) await (pendingIdentity.current ?? readFinalIdentity());
      if (!(await claimFinalSeat(Number(number)))) {
        setError(true);
        return;
      }
      const result = await readFinalIdentity();
      if (!result.seat) {
        setError(true);
        return;
      }
      setIdentity(result);
      sessionStorage.setItem('revo507-claimed', '1');
      downloadFinalWallpaper();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card
      variant="outlined"
      sx={{ maxWidth: 470, mx: 'auto', my: 5, borderTop: 3, borderTopColor: 'primary.main' }}
    >
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="overline">REVO CUP 2026</Typography>
          <Typography variant="h4">
            {t(identity?.seat ? 'contests.venue.confirmed' : 'contests.venue.signIn')}
          </Typography>
          {identity?.seat ? (
            <>
              <Typography>
                {identity.seat} · {identity.name}
              </Typography>
              <Button
                component="a"
                href="/contests/507"
                target="_blank"
                rel="noopener"
                variant="contained"
              >
                {t('contests.venue.contest')}
              </Button>
              <Link href={wallpaperDocument} download>
                {t('contests.venue.download')}
              </Link>
            </>
          ) : (
            <Stack component="form" onSubmit={submit} spacing={2}>
              <TextField
                label={t('contests.venue.number')}
                value={number}
                onChange={(event) => setNumber(event.target.value)}
                autoComplete="off"
                required
                type="text"
                slotProps={{
                  htmlInput: { inputMode: 'numeric', maxLength: 3, pattern: '[1-9][0-9]{0,2}' },
                }}
              />
              <Button type="submit" variant="contained" disabled={busy}>
                {t('contests.venue.enter')}
              </Button>
            </Stack>
          )}
          {error && <Alert severity="warning">{t('contests.venue.error')}</Alert>}
        </Stack>
      </CardContent>
    </Card>
  );
}
