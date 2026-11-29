import { Button, Divider, Stack } from '@mui/material';
import type { FormProps } from './FormParts';
import {
  Columns,
  Field,
  Remove,
  Section,
  SelectField,
  Toggle,
  replaced,
  useLabels,
} from './FormParts';

export default function QuestionForm({ data, set, lang, library }: FormProps) {
  const l = useLabels();
  const rows = data.options ?? [];
  return (
    <Section title={l('answers')}>
      <Columns>
        <SelectField
          name="type"
          value={data.type ?? 1}
          options={[1, 2, 3].map((n) => [n, l('type' + n)])}
          onChange={(v) => set({ type: Number(v) })}
        />
        <SelectField
          name="difficulty"
          value={data.difficulty ?? 1}
          options={[1, 2, 3].map((n) => [n, l('difficulty' + n)])}
          onChange={(v) => set({ difficulty: Number(v) })}
        />
      </Columns>
      <SelectField
        name="chapter"
        value={data.chapter ?? ''}
        options={[
          ['', l('none')],
          ...(library?.chapters ?? []).map((c) => [c.id, c.title] as [number, string]),
        ]}
        onChange={(v) => set({ chapter: v ? Number(v) : null })}
      />
      {rows.map((row, i) => (
        <Stack key={i} gap={1}>
          <Field
            name={data.type === 3 ? 'answer' : 'option'}
            value={row.text[lang]}
            onChange={(v) =>
              set({ options: replaced(rows, i, { ...row, text: { ...row.text, [lang]: v } }) })
            }
          />
          <Stack direction="row" justifyContent="space-between">
            {data.type !== 3 && (
              <Toggle
                name="correct"
                checked={row.correct}
                onChange={(v) =>
                  set({
                    options: rows.map((o, n) =>
                      n === i
                        ? { ...o, correct: v }
                        : data.type === 1 && v
                          ? { ...o, correct: false }
                          : o,
                    ),
                  })
                }
              />
            )}
            <Remove click={() => set({ options: rows.filter((_, n) => n !== i) })} />
          </Stack>
          <Divider />
        </Stack>
      ))}
      <Button onClick={() => set({ options: [...rows, { text: {}, correct: false }] })}>
        {l('addOption')}
      </Button>
      <Toggle name="bank" checked={data.bank} onChange={(v) => set({ bank: v })} />
    </Section>
  );
}
