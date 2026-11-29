import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { Fields, Kind, Lang, Library } from '../../../../domain';

export const useLabels = () => {
  const { t } = useTranslation();
  return (key: string) => t('judge.' + key);
};
export type FormProps = {
  kind: Kind;
  data: Fields;
  set: (values: Fields) => void;
  lang: Lang;
  library?: Library;
};
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, minWidth: 0 }}>
      <Stack spacing={2}>
        <Typography variant="h5">{title}</Typography>
        {children}
      </Stack>
    </Paper>
  );
}
export function Field({
  name,
  value,
  onChange,
  multi = false,
  type = 'text',
  min,
  max,
}: {
  name: string;
  value?: string | number;
  onChange: (s: string) => void;
  multi?: boolean;
  type?: string;
  min?: number;
  max?: number;
}) {
  const l = useLabels();
  return (
    <TextField
      fullWidth
      size="small"
      type={type}
      label={l(name)}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      multiline={multi}
      minRows={multi ? 3 : undefined}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { min, max } }}
    />
  );
}
export function SelectField({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: string | number;
  options: [string | number, string][];
  onChange: (v: string) => void;
}) {
  const l = useLabels();
  return (
    <TextField
      size="small"
      fullWidth
      select
      label={l(name)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map(([key, label]) => (
        <MenuItem key={key} value={key}>
          {label}
        </MenuItem>
      ))}
    </TextField>
  );
}
export function Toggle({
  name,
  checked,
  onChange,
}: {
  name: string;
  checked?: boolean;
  onChange: (v: boolean) => void;
}) {
  const l = useLabels();
  return (
    <FormControlLabel
      control={<Checkbox checked={!!checked} onChange={(e) => onChange(e.target.checked)} />}
      label={l(name)}
    />
  );
}
export function Columns({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridAutoFlow: { xs: 'row', sm: 'column' },
        gridAutoColumns: 'minmax(0,1fr)',
        gap: 1.5,
        alignItems: 'start',
      }}
    >
      {children}
    </Box>
  );
}
export function Remove({ click }: { click: () => void }) {
  const l = useLabels();
  return (
    <Button size="small" color="error" onClick={click}>
      {l('remove')}
    </Button>
  );
}
export const replaced = <T,>(array: T[], i: number, value: T) =>
  array.map((v, n) => (n === i ? value : v));
