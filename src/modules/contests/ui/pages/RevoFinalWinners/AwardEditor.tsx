import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  TextField,
} from '@mui/material';
import { saveFinalAward } from 'modules/contests/application/finalAwards';
import type { AwardEntry, AwardPerson } from 'modules/contests/domain/entities/final-awards';
import DialogHeader from 'shared/components/common/DialogHeader';
import { toast } from 'sonner';

export default function AwardEditor({
  item,
  title,
  people,
  close,
  refresh,
}: {
  item: AwardEntry;
  title: string;
  people: AwardPerson[];
  close: () => void;
  refresh: () => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<AwardPerson | null>(
    people.find((p) => p.id === item.selection) ?? null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const options = (item.choices ?? [])
    .map((id) => people.find((p) => p.id === id))
    .filter((p): p is AwardPerson => Boolean(p));
  async function save() {
    setBusy(true);
    setError(false);
    try {
      await saveFinalAward(item.key, selected?.id ?? null, item.selection ?? null);
      toast.success(t('contests.venue.saved'));
      close();
      await refresh();
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  return (
    <Dialog
      aria-labelledby="award-editor-title"
      open
      onClose={busy ? undefined : close}
      fullWidth
      maxWidth="xs"
    >
      <DialogHeader id="award-editor-title" title={title} onClose={close} closeDisabled={busy} />
      <DialogContent>
        <Autocomplete
          options={options}
          value={selected}
          onChange={(_, p) => setSelected(p)}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          getOptionLabel={(p) => '#' + p.rank + ' · ' + p.name + ' (' + p.username + ')'}
          renderInput={(props) => (
            <TextField {...props} label={t('contests.standings.contestant')} autoFocus />
          )}
        />
        {error && (
          <Alert sx={{ mt: 2 }} severity="error">
            {t('contests.awards.changed')}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={busy}>
          {t('contests.venue.close')}
        </Button>
        <Button
          onClick={save}
          variant="contained"
          disabled={busy || (selected?.id ?? null) === (item.selection ?? null)}
        >
          {t('contests.venue.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
