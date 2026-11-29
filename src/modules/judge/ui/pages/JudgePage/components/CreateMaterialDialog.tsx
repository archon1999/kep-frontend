import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
} from '@mui/material';
import KepIcon from 'shared/components/base/KepIcon';
import type { Kind } from '../../../../domain';
import { useLabels } from './FormParts';

export default function CreateMaterialDialog({
  kinds,
  busy,
  error,
  onClose,
  onCreate,
}: {
  kinds: Kind[];
  busy: boolean;
  error: React.ReactNode;
  onClose: () => void;
  onCreate: (kind: Kind, title: string) => void;
}) {
  const l = useLabels();
  const [kind, setKind] = useState(kinds[0]);
  const [title, setTitle] = useState('');
  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="studio-create"
    >
      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy && title.trim()) onCreate(kind, title.trim());
        }}
      >
        <DialogTitle id="studio-create">{l('newMaterial')}</DialogTitle>
        <DialogContent dividers>
          <Stack gap={2.5}>
            {error}
            {kinds.length > 1 && (
              <Box>
                <FormLabel component="span" id="studio-kind">
                  {l('materialKind')}
                </FormLabel>
                <RadioGroup
                  aria-labelledby="studio-kind"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as Kind)}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
                    gap: 1,
                    mt: 1,
                  }}
                >
                  {kinds.map((k) => (
                    <FormControlLabel
                      key={k}
                      value={k}
                      control={<Radio size="small" />}
                      label={
                        <Stack component="span" direction="row" alignItems="center" gap={0.75}>
                          <KepIcon name={k} />
                          {l(k)}
                        </Stack>
                      }
                      sx={{
                        m: 0,
                        p: 0.5,
                        border: '1px solid',
                        borderColor: k === kind ? 'primary.main' : 'divider',
                        bgcolor: k === kind ? 'action.selected' : 'transparent',
                      }}
                    />
                  ))}
                </RadioGroup>
              </Box>
            )}
            <TextField
              autoFocus
              fullWidth
              label={l('title')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={onClose}>
            {l('cancel')}
          </Button>
          <Button variant="contained" disabled={busy || !title.trim()} type="submit">
            {l('create')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
