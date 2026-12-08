import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Autocomplete, Button, Stack, TextField } from '@mui/material';
import useDebouncedValue from 'shared/hooks/useDebouncedValue';
import { pinCatalog, useCatalogSearch } from '../../../../application';
import type { CatalogCandidate, CatalogSource, Item } from '../../../../domain';
import { useLabels } from './FormParts';
import type { Run } from './StudioTools';

type Props = {
  user: string;
  item: Item;
  used: number[];
  run: Run;
  onPin: (source: CatalogSource) => Promise<void>;
};

export default function CatalogPicker({ user, item, used, run, onPin }: Props) {
  const l = useLabels();
  const { i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CatalogCandidate | null>(null);
  const draft = query.trim().replace(/^#(?=\d+$)/, '');
  const term = useDebouncedValue(draft);
  const waiting = draft !== term;
  const ready = !selected && (draft.length >= 2 || /^\d+$/.test(draft));
  const search = useCatalogSearch(user, item.id, ready && !waiting ? term : '', i18n.language);
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="flex-start" gap={1}>
      <Autocomplete<CatalogCandidate>
        fullWidth
        size="small"
        value={selected}
        options={waiting || search.isLoading || search.error ? [] : (search.data ?? [])}
        inputValue={query}
        filterOptions={(items) => items}
        getOptionDisabled={(option) => !option.supported || used.includes(option.id)}
        renderOption={(props, option) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest}>
              #{option.id} · {option.title}
              {option.supported ? '' : ' · ' + l('catalogCustom')}
            </li>
          );
        }}
        getOptionLabel={(option) => '#' + option.id + ' · ' + option.title}
        getOptionKey={(option) => option.id}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        loading={ready && (waiting || search.isLoading)}
        loadingText={l('catalogLoading')}
        noOptionsText={l(search.error ? 'failed' : ready ? 'catalogEmpty' : 'catalogHint')}
        onInputChange={(_, value, reason) => {
          setQuery(value);
          if (reason === 'input' || reason === 'clear') setSelected(null);
        }}
        onChange={(_, value) => setSelected(value)}
        renderInput={(params) => (
          <TextField {...params} label={l('catalog')} helperText={l('catalogHint')} />
        )}
      />
      <Button
        variant="outlined"
        disabled={!selected || used.includes(selected.id)}
        sx={{ flexShrink: 0 }}
        onClick={() =>
          selected &&
          run(async () => {
            const entry = await pinCatalog(item, selected.id);
            await onPin(entry);
            setSelected(null);
            setQuery('');
          })
        }
      >
        {l('catalogAdd')}
      </Button>
    </Stack>
  );
}
