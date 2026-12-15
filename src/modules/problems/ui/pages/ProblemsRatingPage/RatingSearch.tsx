import { useTranslation } from 'react-i18next';
import { Autocomplete, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useRatingSearch } from 'modules/problems/application/hooks/useRatingSearch';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { formatInteger } from 'shared/lib/numberFormat';

type SearchModel = ReturnType<typeof useRatingSearch>;

export function RatingSearch({ model }: { model: SearchModel }) {
  const { t } = useTranslation();
  const label = t('problems.ranking.search');
  return (
    <Autocomplete<string>
      size="small"
      value={model.username}
      options={model.options}
      inputValue={model.input}
      loading={model.loading}
      forcePopupIcon={false}
      filterOptions={(options) => options}
      onInputChange={(_, value, reason) => {
        if (reason === 'input' || reason === 'clear') model.setInput(value);
      }}
      onChange={(_, value) => {
        model.setInput(value ?? '');
        model.select(value);
      }}
      clearText={t('problems.ranking.clear')}
      loadingText={t('common.loading')}
      noOptionsText={
        model.error
          ? t('common.loadFailed')
          : t(model.searching ? 'problems.ranking.notFound' : 'problems.ranking.searchHint')
      }
      sx={{
        width: 232,
        maxWidth: '100%',
        '& .MuiInputBase-root': {
          fontSize: 14,
          height: 38,
          borderRadius: 2,
          alignItems: 'center',
          py: 0,
        },
        '& .MuiInputBase-root .MuiAutocomplete-input': {
          height: 'auto',
          py: '6px !important',
          minWidth: 0,
        },
        '& .MuiOutlinedInput-notchedOutline': { borderRadius: 2 },
        '@container (max-width: 830px)': { flex: 1, width: 'auto', minWidth: 0 },
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="outlined"
          placeholder={label}
          slotProps={{
            htmlInput: { ...params.inputProps, 'aria-label': label },
            input: {
              ...params.InputProps,
              startAdornment: (
                <IconifyIcon color="text.secondary" fontSize={19} icon="mdi:magnify" />
              ),
            },
          }}
        />
      )}
    />
  );
}

export function RatingSearchResult({
  model,
  showRank,
}: {
  model: SearchModel;
  showRank: (rank: number) => void;
}) {
  const { t, i18n } = useTranslation();
  const { data, isLoading, error, mutate } = model.rating;
  if (!model.username) return null;
  return (
    <Stack
      role="status"
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      gap={1.5}
      sx={{
        px: 'var(--kep-content-inset)',
        py: 1.25,
        bgcolor: 'action.hover',
        borderBottom: 1,
        borderColor: 'divider',
        fontSize: 14,
      }}
    >
      <Typography fontSize={14} fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
        {model.username}
      </Typography>
      {error && !model.missing ? (
        <Button size="small" onClick={() => void mutate().catch(() => undefined)}>
          {t('common.retry')}
        </Button>
      ) : isLoading ? (
        t('common.loading')
      ) : model.missing || !data || data.rank < 1 ? (
        t('problems.ranking.noRating')
      ) : (
        <>
          <Box component="span" color="primary.main" fontWeight={700}>
            #{formatInteger(data.rank, i18n.language)}
          </Box>
          <Box color="text.secondary">
            {t('problems.rating.score', { value: formatInteger(data.rating, i18n.language) })}
          </Box>
          <Button
            size="small"
            onClick={() => showRank(data.rank)}
            endIcon={<IconifyIcon icon="mdi:arrow-down" />}
            sx={{ ml: 'auto', textTransform: 'none' }}
          >
            {t('problems.ranking.locate')}
          </Button>
        </>
      )}
    </Stack>
  );
}
