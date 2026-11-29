import { Button, Divider, Stack } from '@mui/material';
import { useConfirmationDialog } from 'shared/hooks/useConfirmationDialog';
import { isChoiceQuestion, optionsForTextAnswer } from '../../../../domain/utils/questionOptions';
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
  const type = Number(data.type ?? 1);
  const { confirm, confirmationDialog } = useConfirmationDialog();
  const changeType = async (value: string) => {
    const next = Number(value);
    if (next === 3 && isChoiceQuestion(type)) {
      const discardsText = rows.some(
        (option) => !option.correct && Object.values(option.text).some((text) => text?.trim()),
      );
      if (discardsText && !(await confirm(l('switchToTextAnswers')))) return;
      set({ type: next, options: optionsForTextAnswer(rows) });
    } else if (type === 3 && isChoiceQuestion(next)) {
      set({
        type: next,
        options: rows.map((option) => ({ ...option, correct: next === 2 || rows.length === 1 })),
      });
    } else {
      set({ type: next });
    }
  };
  return (
    <Section title={l('answers')}>
      <Columns>
        <SelectField
          name="type"
          value={type}
          options={[1, 2, 3].map((n) => [n, l('type' + n)])}
          onChange={changeType}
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
            name={type === 3 ? 'answer' : 'option'}
            value={row.text[lang]}
            onChange={(v) =>
              set({ options: replaced(rows, i, { ...row, text: { ...row.text, [lang]: v } }) })
            }
          />
          <Stack direction="row" justifyContent="space-between">
            {type !== 3 && (
              <Toggle
                name="correct"
                checked={row.correct}
                onChange={(v) =>
                  set({
                    options: rows.map((o, n) =>
                      n === i
                        ? { ...o, correct: v }
                        : type === 1 && v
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
      <Button
        disabled={rows.length >= 12}
        onClick={() => set({ options: [...rows, { text: {}, correct: type === 3 }] })}
      >
        {l('addOption')}
      </Button>
      <Toggle name="bank" checked={data.bank} onChange={(v) => set({ bank: v })} />
      {confirmationDialog}
    </Section>
  );
}
