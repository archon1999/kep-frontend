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

export default function ProblemForm({ data, set }: FormProps) {
  const l = useLabels();
  return (
    <>
      <Section title={l('limits')}>
        <Columns>
          {(['time', 'memory', 'difficulty'] as const).map((key) => (
            <Field
              key={key}
              name={key}
              type="number"
              value={data[key]}
              onChange={(v) => set({ [key]: Number(v) })}
            />
          ))}
        </Columns>
        <Toggle name="public" checked={data.public} onChange={(v) => set({ public: v })} />
      </Section>
      {(['samples', 'cases'] as const).map((key) => {
        const rows = data[key] ?? [];
        return (
          <Section key={key} title={l(key)}>
            {rows.map((row, i) => (
              <Stack spacing={1} key={i}>
                <Columns>
                  {(['input', 'output'] as const).map((f) => (
                    <Field
                      key={f}
                      name={f}
                      value={row[f]}
                      multi
                      code
                      onChange={(v) => set({ [key]: replaced(rows, i, { ...row, [f]: v }) })}
                    />
                  ))}
                </Columns>
                <Stack direction="row" justifyContent="flex-end">
                  <Remove click={() => set({ [key]: rows.filter((_, n) => n !== i) })} />
                </Stack>
                <Divider />
              </Stack>
            ))}
            <Button onClick={() => set({ [key]: [...rows, { input: '', output: '' }] })}>
              {l('addCase')}
            </Button>
          </Section>
        );
      })}
      <Section title={l('solutions')}>
        {(['reference', 'wrong', 'oracle', 'validator', 'generator'] as const).map((key) => {
          const prog = data[key];
          if (!prog)
            return (
              <Button key={key} onClick={() => set({ [key]: { lang: 'py', source: '' } })}>
                {l('add')} · {l(key)}
              </Button>
            );
          return (
            <Stack spacing={1} key={key}>
              <SelectField
                name="language"
                value={prog.lang}
                options={[
                  ['py', 'Python 3.12'],
                  ['cpp', 'C++ 23'],
                ]}
                onChange={(v) => set({ [key]: { ...prog, lang: v } })}
              />
              <Field
                name={key}
                multi
                code
                value={prog.source}
                onChange={(v) => set({ [key]: { ...prog, source: v } })}
              />
              {key === 'validator' && (
                <Field
                  name="invalid"
                  multi
                  code
                  value={data.invalid}
                  onChange={(invalid) => set({ invalid })}
                />
              )}
              {['validator', 'generator', 'oracle'].includes(key) && (
                <Remove click={() => set({ [key]: undefined })} />
              )}
              <Divider />
            </Stack>
          );
        })}
      </Section>
    </>
  );
}
