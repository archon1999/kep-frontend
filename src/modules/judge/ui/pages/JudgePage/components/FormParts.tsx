import { type ReactNode, createContext, useContext, useId } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { contentHeadingSx } from 'app/theme/styles/content';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import type { Fields, Kind, Lang, Library } from '../../../../domain';

export const useLabels = () => {
  const { t } = useTranslation();
  return (key: string, values?: Record<string, number>) => t('judge.' + key, values);
};
export const FormLocked = createContext(false);
export type FormProps = {
  kind: Kind;
  data: Fields;
  set: (values: Fields) => void;
  lang: Lang;
  library?: Library;
};
export function Section({
  title,
  children,
  collapsible = false,
}: {
  title: string;
  children: ReactNode;
  collapsible?: boolean;
}) {
  const id = useId();
  const heading = (
    <Typography
      id={id}
      component={collapsible ? 'span' : 'h2'}
      sx={{ ...contentHeadingSx, fontSize: { xs: '1.05rem', md: '1.2rem' } }}
    >
      {title}
    </Typography>
  );
  const body = (
    <Stack spacing={2} sx={{ mt: 1.75, minWidth: 0 }}>
      {children}
    </Stack>
  );
  const sx = {
    px: 'var(--kep-content-inset)',
    py: { xs: 2, md: 2.5 },
    minWidth: 0,
    borderBottom: '1px solid var(--kep-line)',
  };
  if (collapsible)
    return (
      <Box
        component="details"
        sx={{ ...sx, '&[open] > summary .studio-chevron': { transform: 'rotate(180deg)' } }}
      >
        <Box
          component="summary"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            cursor: 'pointer',
            '&::-webkit-details-marker': { display: 'none' },
          }}
        >
          {heading}
          <IconifyIcon
            className="studio-chevron"
            icon="mdi:chevron-down"
            sx={{ fontSize: 18, color: 'text.secondary' }}
          />
        </Box>
        {body}
      </Box>
    );
  return (
    <Box component="section" aria-labelledby={id} sx={sx}>
      {heading}
      {body}
    </Box>
  );
}
export function Field({
  name,
  value,
  onChange,
  multi = false,
  code = false,
  type = 'text',
  min,
  max,
}: {
  name: string;
  value?: string | number;
  onChange: (s: string) => void;
  multi?: boolean;
  code?: boolean;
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
      slotProps={{
        inputLabel: { shrink: true },
        htmlInput: { min, max, ...(code ? { spellCheck: false, autoCapitalize: 'none' } : {}) },
      }}
      sx={
        code
          ? {
              '& textarea': {
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                tabSize: 4,
              },
            }
          : undefined
      }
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
  const id = useId();
  const locked = useContext(FormLocked);
  return (
    <TextField
      disabled={locked}
      id={id}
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
