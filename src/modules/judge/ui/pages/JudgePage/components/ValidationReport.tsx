import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  type VerdictKey,
  Verdicts,
  verdictShortTitle,
} from 'shared/components/problems/attemptVerdict.utils';
import type { Report } from '../../../../domain';
import { caseLabel } from '../../../shared/helpers/validationMessages';
import { Section, SelectField, useLabels } from './FormParts';

const programs = ['reference', 'wrong', 'oracle', 'validator', 'generator'] as const;
type Program = (typeof programs)[number];
const programLabel = {
  reference: 'refColumn',
  wrong: 'wrongColumn',
  oracle: 'oracleColumn',
  validator: 'validatorColumn',
  generator: 'generatorColumn',
} as const;
const runnerErrors: Partial<Record<VerdictKey, string>> = {
  [Verdicts.RuntimeError]: 'runtimeError',
  [Verdicts.TimeLimitExceeded]: 'timeLimitExceeded',
  [Verdicts.MemoryLimitExceeded]: 'memoryLimitExceeded',
  [Verdicts.OutputFormatError]: 'outputFormatError',
  [Verdicts.IdlenessLimitExceeded]: 'idlenessLimitExceeded',
};

export default function ValidationReport({ report, errors }: { report: Report; errors: string[] }) {
  const l = useLabels();
  const { t } = useTranslation();
  const compact = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [selected, setSelected] = useState<Program>('reference');
  const rows = report.caseResults ?? [];
  const available = programs.filter(
    (key) =>
      key === 'reference' ||
      key === 'wrong' ||
      rows.some(
        (row) =>
          row[key] !== undefined && (key !== 'generator' || row.generator !== Verdicts.Accepted),
      ),
  );
  const active = available.includes(selected) ? selected : 'reference';
  const columns = compact ? [active] : available;
  const verdict = (program: Program, status?: number) => {
    if (status === undefined)
      return (
        <Typography variant="caption" color="text.secondary">
          {l('notRun')}
        </Typography>
      );
    const code = status as VerdictKey;
    const accepted = code === Verdicts.Accepted;
    const caught = program === 'wrong' && code === Verdicts.WrongAnswer;
    let label = verdictShortTitle[code] ?? String(status);
    if (caught) label = l('detected');
    else if (accepted)
      label =
        program === 'wrong' ? l('matchedOutput') : t('problems.attempts.verdictTitles.accepted');
    else if (code === Verdicts.WrongAnswer)
      label = l(program === 'validator' ? 'invalidCase' : 'wrongOutput');
    else if (runnerErrors[code]) label = t('problems.attempts.verdictTitles.' + runnerErrors[code]);
    return (
      <Typography
        variant="body2"
        color={
          caught || (accepted && program !== 'wrong')
            ? 'success.main'
            : accepted
              ? 'text.secondary'
              : 'error.main'
        }
      >
        {label}
      </Typography>
    );
  };
  return (
    <Section title={l('testResults')}>
      {errors.length > 0 && (
        <Alert severity="warning">
          {errors.map((message, i) => (
            <Typography key={i} variant="body2">
              {message}
            </Typography>
          ))}
        </Alert>
      )}
      {rows.length ? (
        <>
          {compact && (
            <SelectField
              name="reportProgram"
              value={active}
              options={available.map((key) => [key, l(programLabel[key])])}
              onChange={(v) => setSelected(v as Program)}
            />
          )}
          <Table
            size="small"
            aria-label={l('testResults')}
            sx={{ tableLayout: 'fixed', '& th, & td': { px: 1, overflowWrap: 'anywhere' } }}
          >
            <TableHead>
              <TableRow>
                <TableCell scope="col">{l('testCase')}</TableCell>
                {columns.map((key) => (
                  <TableCell key={key} scope="col">
                    {l(programLabel[key])}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.group + row.index}>
                  <TableCell component="th" scope="row">
                    {caseLabel(row, l)}
                  </TableCell>
                  {columns.map((key) => (
                    <TableCell key={key}>
                      {verdict(key, row[key])}
                      {key === 'reference' &&
                        row.referenceTimeMs !== undefined &&
                        row.referenceMemoryMb !== undefined && (
                          <Typography variant="caption" color="text.secondary">
                            {l('referenceUsage', {
                              ms: row.referenceTimeMs,
                              mb: row.referenceMemoryMb,
                            })}
                          </Typography>
                        )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      ) : report.total !== undefined ? (
        <Box>
          <Typography variant="body2">
            {l('totalTests')} · {report.total}
          </Typography>
          <Typography variant="body2">
            {l('caught')} · {report.caught?.join(', ') || '—'}
          </Typography>
        </Box>
      ) : errors.length ? null : (
        <Typography variant="body2" color="text.secondary">
          {l('noCaseResults')}
        </Typography>
      )}
    </Section>
  );
}
