import { useState } from 'react';
import { Alert, Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { assist, preview, version } from '../../../../application';
import type { Fields, Item, Lang, Library, Proposal, Snapshot } from '../../../../domain';
import { isChoiceQuestion, suggestedDistractors } from '../../../../domain/utils/questionOptions';
import { Field, Section, SelectField, useLabels } from './FormParts';

export const displayText = (value: unknown): string =>
  typeof value === 'string' ? value : (JSON.stringify(value, null, 2) ?? '');
export function Preview({
  item,
  lang,
  data,
  run,
  dirty,
  library,
}: {
  library?: Library;
  item: Item;
  lang: Lang;
  data: Fields;
  dirty: boolean;
  run: Run;
}) {
  const l = useLabels();
  const [stage, setStage] = useState('before');
  const [answer, setAnswer] = useState('');
  const questionType = Number(data.type ?? 1);
  const [ids, setIds] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const text = (values?: Partial<Record<Lang, string>>) =>
    values?.[lang] || values?.uz || values?.en || values?.ru;
  return (
    <Section title={l('preview')}>
      <Typography variant="h4">{item.title}</Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap' }}>{text(data.body)}</Typography>
      {item.kind === 'problem' && (
        <>
          {(['input', 'output'] as const).map((k) => (
            <Box key={k}>
              <Typography variant="subtitle1">{l(k)}</Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{text(data[k])}</Typography>
            </Box>
          ))}
          {data.samples?.map((s, n) => (
            <Paper variant="outlined" sx={{ p: 1.5 }} key={n}>
              <Typography component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                {s.input + ' → ' + s.output}
              </Typography>
            </Paper>
          ))}
        </>
      )}
      {item.kind === 'question' && (
        <>
          {questionType === 3 ? (
            <Field name="answer" value={answer} onChange={setAnswer} />
          ) : (
            data.options?.map((o, i) => (
              <label key={i}>
                <input
                  type={questionType === 1 ? 'radio' : 'checkbox'}
                  checked={ids.includes(i + 1)}
                  onChange={(e) =>
                    setIds(
                      questionType === 1
                        ? [i + 1]
                        : e.target.checked
                          ? [...ids, i + 1]
                          : ids.filter((n) => n !== i + 1),
                    )
                  }
                />{' '}
                {text(o.text)}
              </label>
            ))
          )}
          <Button
            disabled={dirty}
            onClick={() =>
              run(async () =>
                setResult((await preview(item, questionType === 3 ? answer : ids)).correct),
              )
            }
          >
            {l('checkAnswer')}
          </Button>
          {result !== null && (
            <Alert severity={result ? 'success' : 'info'}>
              {l(result ? 'correct' : 'incorrect')}
            </Alert>
          )}
        </>
      )}
      {item.kind === 'contest' && (
        <>
          {data.start && (
            <Typography>
              {new Date(data.start).toLocaleString()} –{' '}
              {data.end && new Date(data.end).toLocaleString()}
            </Typography>
          )}
          <Typography>{data.format}</Typography>
          <SelectField
            name="participantView"
            value={stage}
            options={['before', 'during'].map((k) => [k, l(k)])}
            onChange={setStage}
          />
          {stage === 'during' &&
            data.slots?.map((s) => (
              <Typography key={s.symbol}>
                {s.symbol} ·{' '}
                {s.catalog
                  ? library?.catalog?.find((r) => r.id === s.catalog)?.title
                  : library?.releases.find((r) => r.id === s.release)?.title}{' '}
                · {s.points} {l('points')}
              </Typography>
            ))}
        </>
      )}
      {item.kind === 'arena' && (
        <>
          {data.start && (
            <Typography>
              {new Date(data.start).toLocaleString()} –{' '}
              {data.end && new Date(data.end).toLocaleString()}
            </Typography>
          )}
          <Typography>
            {l('count')} · {data.count} · {l('seconds')} · {data.seconds}
          </Typography>
        </>
      )}
    </Section>
  );
}
export type Run = (work: () => Promise<void>) => void;
export function Assistant({
  item,
  lang,
  apply,
  run,
  disabled,
}: {
  item: Item;
  lang: Lang;
  apply: (f: Fields) => void;
  run: Run;
  disabled: boolean;
}) {
  const l = useLabels();
  const [preferredTask, setTask] = useState('translate');
  const [field, setField] = useState<'body' | 'input' | 'output'>('body');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const tasks = [
    'edit',
    'translate',
    'consistency',
    ...(item.kind === 'problem' ? ['edge_cases'] : []),
    ...(item.kind === 'question' && isChoiceQuestion(item.data?.type) ? ['options'] : []),
  ];
  const task = tasks.includes(preferredTask) ? preferredTask : 'translate';
  const additions =
    proposal?.task === 'options'
      ? suggestedDistractors(item.data?.options ?? [], proposal.language, proposal.suggestion)
      : [];
  return (
    <Section title="GPT-6 Luna" collapsible>
      <SelectField
        name="task"
        value={task}
        options={tasks.map((v) => [v, l(v)])}
        onChange={(v) => {
          setProposal(null);
          setTask(v);
        }}
      />
      <SelectField
        name="field"
        value={field}
        options={(item.kind === 'problem' ? ['body', 'input', 'output'] : ['body']).map((v) => [
          v,
          l(v),
        ])}
        onChange={(v) => setField(v as typeof field)}
      />
      <Button
        variant="outlined"
        disabled={disabled}
        onClick={() => run(async () => setProposal(await assist(item, field, lang, task)))}
      >
        {l('suggest')} · {lang.toUpperCase()}
      </Button>
      {proposal?.version === item.version &&
        proposal.field === field &&
        proposal.language === lang &&
        proposal.task === task && (
          <>
            {['translate', 'edit'].includes(proposal.task) &&
              item.data?.[proposal.field]?.[proposal.language] && (
                <Box>
                  <Typography variant="caption">{l('currentText')}</Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                    {item.data[proposal.field]?.[proposal.language]}
                  </Typography>
                </Box>
              )}
            <Typography variant="caption">
              {l(proposal.task === 'consistency' ? 'reviewFindings' : 'suggestion')} ·{' '}
              {proposal.language.toUpperCase()}
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>{proposal.suggestion}</Typography>
            {['edit', 'translate', 'options'].includes(proposal.task) && (
              <Button
                disabled={disabled || (proposal.task === 'options' && !additions.length)}
                onClick={() => {
                  if (proposal.task === 'options') {
                    apply({ options: [...(item.data?.options ?? []), ...additions] });
                  } else {
                    apply({
                      [proposal.field]: {
                        ...item.data?.[proposal.field],
                        [proposal.language]: proposal.suggestion,
                      },
                    });
                  }
                  setProposal(null);
                }}
              >
                {l('apply')}
              </Button>
            )}
          </>
        )}
    </Section>
  );
}
export function HistoryPanel({ item, run }: { item: Item; run: Run }) {
  const l = useLabels();
  const [compare, setCompare] = useState<Snapshot | null>(null);
  const current: Record<string, unknown> = { title: item.title, ...item.data };
  const previous: Record<string, unknown> = compare
    ? { title: compare.title, ...compare.data }
    : {};
  const changed = Object.keys({ ...previous, ...current }).filter(
    (k) => displayText(previous[k]) !== displayText(current[k]),
  );
  const fmt = (v: unknown) => (
    <Box
      component="pre"
      sx={{
        p: 1.5,
        m: 0,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        fontSize: 12,
        bgcolor: 'background.default',
      }}
    >
      {displayText(v) || '—'}
    </Box>
  );
  return (
    <Section title={l('history')}>
      {item.data && item.versions.length > 1 && (
        <SelectField
          name="compare"
          value={compare?.version ?? ''}
          options={[
            ['', l('none')],
            ...item.versions
              .filter((v) => v !== item.version)
              .map((v) => [v, 'v' + v] as [number, string]),
          ]}
          onChange={(v) => {
            if (!v) setCompare(null);
            else run(async () => setCompare(await version(item.id, Number(v))));
          }}
        />
      )}
      {compare &&
        item.data &&
        changed.map((k) => (
          <Box key={k}>
            <Typography variant="subtitle2">{l(k)}</Typography>
            <Typography variant="caption">v{compare.version}</Typography>
            {fmt(previous[k])}
            <Typography variant="caption">v{item.version}</Typography>
            {fmt(current[k])}
          </Box>
        ))}
      {item.history.map((e, i) => (
        <Box key={i} sx={{ borderLeft: 2, borderColor: 'divider', pl: 1.5 }}>
          <Stack direction="row" alignItems="center" gap={1}>
            <Chip label={'v' + e.version} size="small" />
            <Typography variant="subtitle2">{l(e.action)}</Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {e.actor} · {new Date(e.date).toLocaleString()}
          </Typography>
          {e.note && <Typography>{e.note}</Typography>}
        </Box>
      ))}
    </Section>
  );
}
