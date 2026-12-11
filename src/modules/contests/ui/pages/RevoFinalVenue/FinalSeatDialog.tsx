import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Autocomplete,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControlLabel,
  Stack,
  TextField,
} from '@mui/material';
import { finalTicket, updateFinalSeat } from 'modules/contests/application/finalVenue';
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
  const [number, setNumber] = useState(selected.seat?.toString() ?? '');
  const [printOnSave, setPrintOnSave] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(action: FinalAction, details?: Record<string, string | number | null>) {
    const popup =
      action === 'number' && printOnSave && details?.number
        ? window.open('about:blank', '_blank')
        : null;
    if (popup) popup.opener = null;
    setBusy(true);
    setError('');
    try {
      await updateFinalSeat(selected, action, details);
      if (popup && typeof details?.number === 'number')
        popup.location.replace(finalTicket({ ...selected, seat: details.number }));
      await onSaved();
    } catch (e) {
      popup?.close();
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
        title={[selected.seat, selected.name].filter(Boolean).join(' · ')}
        subtitle={selected.username}
        onClose={onClose}
        closeDisabled={busy}
      />
      <DialogContent>
        <Stack spacing={2}>
          <Stack
            component="form"
            spacing={1}
            onSubmit={(event) => {
              event.preventDefault();
              void save('number', { number: number ? Number(number) : null });
            }}
          >
            <TextField
              label={t('contests.venue.seatNumber')}
              size="small"
              value={number}
              autoFocus
              onChange={(e) => setNumber(e.target.value)}
              slotProps={{
                htmlInput: { inputMode: 'numeric', pattern: '[1-9][0-9]{0,2}', maxLength: 3 },
              }}
            />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={printOnSave}
                    disabled={!number}
                    onChange={(e) => setPrintOnSave(e.target.checked)}
                  />
                }
                label={t('contests.venue.printOnSave')}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={
                  busy ||
                  number === (selected.seat?.toString() ?? '') ||
                  Boolean(number && !/^[1-9][0-9]{0,2}$/.test(number))
                }
              >
                {t('contests.venue.save')}
              </Button>
            </Stack>
          </Stack>
          <Divider />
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
          {selected.seat !== null && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Autocomplete
                fullWidth
                options={people.filter((x) => x.id !== selected.id && x.seat !== null)}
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
          )}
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
