import { Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import type { Item } from '../../../../domain';
import CatalogPicker from './CatalogPicker';
import {
  Columns,
  Field,
  type FormProps,
  Remove,
  Section,
  SelectField,
  Toggle,
  replaced,
  useLabels,
} from './FormParts';
import type { Run } from './StudioTools';

function localTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (!Number.isFinite(date.valueOf())) return '';
  return new Date(date.valueOf() - 60000 * date.getTimezoneOffset()).toISOString().slice(0, 16);
}
type EventProps = FormProps & {
  item: Item;
  user: string;
  run: Run;
  refreshLibrary: () => Promise<unknown>;
};

export default function EventForm({
  data,
  set,
  kind,
  library,
  item,
  user,
  run,
  refreshLibrary,
}: EventProps) {
  const l = useLabels();
  const releases = library?.releases ?? [];
  const slots = data.slots ?? [];
  const nextSymbol = () => {
    const used = new Set(slots.map((s) => s.symbol));
    for (let index = 0; index < 50; index++) {
      const symbol =
        index < 26 ? String.fromCharCode(65 + index) : 'A' + String.fromCharCode(65 + index - 26);
      if (!used.has(symbol)) return symbol;
    }
    return '';
  };
  const available = releases.find((r) => !slots.some((s) => s.release === r.id));
  const pool = data.pool ?? [];
  const chapters = data.chapters ?? [];
  return (
    <>
      <Section title={l('schedule')}>
        <Columns>
          {(['start', 'end'] as const).map((k) => (
            <Field
              key={k}
              name={k}
              type="datetime-local"
              value={localTime(data[k])}
              onChange={(v) => set({ [k]: v ? new Date(v).toISOString() : '' })}
            />
          ))}
        </Columns>
        <Toggle name="private" checked={data.private} onChange={(v) => set({ private: v })} />
      </Section>
      {kind === 'contest' ? (
        <Section title={l('contestSetup')}>
          <Columns>
            <SelectField
              name="format"
              value={data.format ?? 'ACM10M'}
              options={[
                'ACM2H',
                'ACM10M',
                'ACM20M',
                'IOI',
                'Ball525',
                'Ball550',
                'LessCode',
                'LessLine',
                'OneAttempt',
                'IQ',
                'Ball',
                'CTF',
                'DC',
                'MultiL',
                'CodeGolf',
                'Exam',
              ].map((v) => [v, v])}
              onChange={(format) => set({ format })}
            />
            <SelectField
              name="participation"
              value={data.participation ?? 1}
              options={[1, 2, 3].map((n) => [n, l('participation' + n)])}
              onChange={(v) => set({ participation: Number(v) })}
            />
          </Columns>
          {slots.map((s, i) => (
            <Stack key={i} gap={1}>
              {s.catalog ? (
                <Typography variant="subtitle1">
                  {(() => {
                    const entry = library?.catalog?.find((r) => r.id === s.catalog);
                    return entry
                      ? '#' + entry.source + ' · ' + entry.title + ' · ' + entry.fingerprint
                      : l('catalog');
                  })()}
                </Typography>
              ) : (
                <SelectField
                  name="problem"
                  value={s.release || ''}
                  options={releases.map((r) => [r.id, r.title + ' · v' + r.version])}
                  onChange={(v) => set({ slots: replaced(slots, i, { ...s, release: Number(v) }) })}
                />
              )}
              <Columns>
                <Field
                  name="symbol"
                  value={s.symbol}
                  onChange={(symbol) => set({ slots: replaced(slots, i, { ...s, symbol }) })}
                />
                <Field
                  name="points"
                  type="number"
                  value={s.points}
                  onChange={(v) => set({ slots: replaced(slots, i, { ...s, points: Number(v) }) })}
                />
              </Columns>
              <Remove click={() => set({ slots: slots.filter((_, n) => n !== i) })} />
            </Stack>
          ))}
          {releases.length > 0 && (
            <Button
              disabled={!available || slots.length >= 50}
              onClick={() =>
                set({
                  slots: [
                    ...slots,
                    {
                      release: available?.id,
                      symbol: nextSymbol(),
                      points: 1,
                    },
                  ],
                })
              }
            >
              {l('addProblem')}
            </Button>
          )}
          {item.actions.includes('save') && slots.length < 50 && (
            <CatalogPicker
              user={user}
              item={item}
              run={run}
              used={(library?.catalog ?? [])
                .filter((v) => slots.some((s) => s.catalog === v.id))
                .map((v) => v.source)}
              onPin={async (version) => {
                await refreshLibrary();
                set({
                  slots: [...slots, { catalog: version.id, symbol: nextSymbol(), points: 1 }],
                });
              }}
            />
          )}
        </Section>
      ) : (
        <Section title={l('arenaSetup')}>
          <Columns>
            <Field
              name="count"
              type="number"
              value={data.count}
              onChange={(v) => set({ count: Number(v) })}
            />
            <Field
              name="seconds"
              type="number"
              value={data.seconds}
              onChange={(v) => set({ seconds: Number(v) })}
            />
            <SelectField
              name="mode"
              value={data.mode ?? 1}
              options={[
                [1, l('perQuestion')],
                [2, l('perMatch')],
              ]}
              onChange={(v) => set({ mode: Number(v) })}
            />
          </Columns>
          <Typography variant="subtitle1">{l('pool')}</Typography>
          {!releases.length && <Typography color="text.secondary">{l('needsQuestion')}</Typography>}
          {releases.map((r) => (
            <FormControlLabel
              key={r.id}
              label={r.title + ' · v' + r.version}
              control={
                <Checkbox
                  checked={pool.includes(r.id)}
                  onChange={(_, v) =>
                    set({
                      pool: v ? [...pool, r.id] : pool.filter((id) => id !== r.id),
                      chapters: [],
                    })
                  }
                />
              }
            />
          ))}
          <SelectField
            name="addChapter"
            value=""
            options={[
              ['', l('none')],
              ...(library?.chapters ?? [])
                .filter((c) => !chapters.includes(c.id))
                .map((c) => [c.id, c.title] as [number, string]),
            ]}
            onChange={(v) => {
              if (v) set({ pool: [], chapters: [...chapters, Number(v)] });
            }}
          />
          {chapters.map((n) => (
            <Stack key={n} direction="row" justifyContent="space-between">
              <Typography>{library?.chapters.find((c) => c.id === n)?.title}</Typography>
              <Remove click={() => set({ chapters: chapters.filter((id) => id !== n) })} />
            </Stack>
          ))}
        </Section>
      )}
    </>
  );
}
