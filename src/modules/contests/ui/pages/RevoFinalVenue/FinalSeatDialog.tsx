import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Stack,
  TextField,
} from '@mui/material';
import { updateFinalSeat } from 'modules/contests/application/finalVenue';
import type { FinalAction, FinalSeat } from 'modules/contests/domain/entities/final-seat';
import DialogHeader from 'shared/components/common/DialogHeader';

interface Props {
  selected: FinalSeat;
  people: FinalSeat[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export default function FinalSeatDialog({ selected, people, onClose, onSaved }: Props) {
  const { t } = useTranslation();
  const [other, setOther] = useState<FinalSeat | null>(null);
  const [account, setAccount] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(action: FinalAction, details?: Record<string, string>) {
    setBusy(true);
    setError('');
    try {
      await updateFinalSeat(selected, action, details);
      await onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : t('contests.venue.error'));
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="revo-finalist-title"
    >
      <DialogHeader
        id="revo-finalist-title"
        title={selected.seat + ' · ' + selected.name}
        subtitle={selected.username}
        onClose={onClose}
        closeDisabled={busy}
      />
      <DialogContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {(['present', 'absent', 'unknown'] as const).map((s) => (
              <Button
                key={s}
                size="small"
                variant={selected.attendance === s ? 'contained' : 'outlined'}
                disabled={busy || selected.attendance === s}
                onClick={() => save(s === 'absent' ? 'away' : s)}
              >
                {t('contests.venue.' + s)}
              </Button>
            ))}
          </Stack>
          <Divider />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Autocomplete
              fullWidth
              options={people.filter((x) => x.id !== selected.id)}
              value={other}
              onChange={(_, v) => setOther(v)}
              getOptionLabel={(r) => r.seat + ' · ' + r.name}
              renderInput={(props) => (
                <TextField {...props} size="small" label={t('contests.venue.second')} />
              )}
            />
            <Button
              variant="outlined"
              disabled={!other || busy}
              onClick={() => other && save('swap', { username: other.username })}
            >
              {t('contests.venue.swap')}
            </Button>
          </Stack>
          {selected.linked === false && (
            <Stack direction="row" spacing={1}>
              <TextField
                fullWidth
                size="small"
                label="KEP.uz username"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
              />
              <Button
                variant="outlined"
                disabled={busy || !account.trim()}
                onClick={() => save('link', { account: account.trim() })}
              >
                {t('contests.venue.link')}
              </Button>
            </Stack>
          )}
          {selected.paired !== undefined && (
            <Stack direction="row" spacing={1}>
              <TextField
                fullWidth
                size="small"
                label={t('contests.venue.device')}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 10 } }}
              />
              <Button
                variant="outlined"
                disabled={busy || !/^[0-9a-f]{10}$/i.test(code.trim())}
                onClick={() => save('pair', { code: code.trim() })}
              >
                {t('contests.venue.pair')}
              </Button>
            </Stack>
          )}
          {error && (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={() => save('reset')}>
          {t('contests.venue.reset')}
        </Button>
        <Button variant="outlined" disabled={busy} onClick={onClose}>
          {t('contests.venue.close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
