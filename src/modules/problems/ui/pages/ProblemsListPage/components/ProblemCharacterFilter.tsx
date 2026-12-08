import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Stack,
  Typography,
  formLabelClasses,
} from '@mui/material';
import { useProblemCharacters } from 'modules/problems/application/queries';
import type { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository';
import StyledTextField from 'shared/components/styled/StyledTextField';

interface Props {
  filter: ProblemsListParams;
  onChange: (character?: string) => void;
}

const normalize = (term: string) =>
  term
    .toLowerCase()
    .replace(/['‘’ʻʼ`]/g, '')
    .trim();

const ProblemCharacterFilter = ({ filter, onChange }: Props) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data, error, isLoading, mutate } = useProblemCharacters(filter, open);
  const byName = useMemo(() => new Map(data?.map((item) => [item.name, item])), [data]);
  const names = useMemo(() => Array.from(byName.keys()), [byName]);

  return (
    <Autocomplete
      fullWidth
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      loading={isLoading}
      loadingText={t('common.loading')}
      noOptionsText={
        error ? (
          <Stack direction="column" alignItems="start" spacing={0.5}>
            <Typography variant="body2">{t('common.loadFailed')}</Typography>
            <Button
              size="small"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => void mutate()}
            >
              {t('common.retry')}
            </Button>
          </Stack>
        ) : (
          t('problems.noCharacters')
        )
      }
      options={names}
      value={filter.character ?? null}
      onChange={(_, name) => onChange(name ?? undefined)}
      filterOptions={(options, { inputValue }) => {
        const query = normalize(inputValue);
        if (!query) return options;
        return options.filter((name) =>
          [name, ...(byName.get(name)?.aliases ?? [])].some((alias) =>
            normalize(alias).includes(query),
          ),
        );
      }}
      renderOption={({ key, ...props }, name, { inputValue }) => {
        const character = byName.get(name);
        const query = normalize(inputValue);
        const alias =
          query && !normalize(name).includes(query)
            ? character?.aliases.find((value) => normalize(value).includes(query))
            : undefined;
        return (
          <Box component="li" key={key} {...props} sx={{ gap: 1 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                {name}
              </Typography>
              {alias && (
                <Typography variant="caption" color="text.secondary">
                  {alias}
                </Typography>
              )}
            </Box>
            <Chip
              size="small"
              label={character?.count}
              sx={{ fontVariantNumeric: 'tabular-nums' }}
            />
          </Box>
        );
      }}
      renderInput={(params) => (
        <StyledTextField
          {...params}
          label={t('problems.character')}
          placeholder={t('problems.characterSearch')}
          sx={{ [`& .${formLabelClasses.root}`]: { color: 'text.primary' } }}
        />
      )}
    />
  );
};

export default ProblemCharacterFilter;
