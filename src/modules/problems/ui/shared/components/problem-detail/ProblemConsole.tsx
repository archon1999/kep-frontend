import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, MenuItem, Select, Stack, Tab, Tabs, Typography } from '@mui/material';
import type { ProblemSamples } from 'modules/problems/application/hooks/useProblemSamples';
import type {
  CustomRunResult,
  SampleTestResult,
} from 'modules/problems/domain/entities/workspace.types';
import { ConsoleTextArea } from 'shared/components/code-workspace/ConsoleTextArea';
import ClipboardButton from 'shared/components/common/ClipboardButton';
import AttemptVerdict from 'shared/components/problems/AttemptVerdict';
import { WorkspacePane, WorkspaceToolbar } from 'shared/components/sections/common/Workspace';

type ConsoleView = 'input' | 'output' | 'answer';

interface ProblemConsoleProps {
  samples: ProblemSamples;
  runResult: CustomRunResult | null;
  editorTab: 'console' | 'samples';
  onEditorTabChange: (value: 'console' | 'samples') => void;
  showSampleResultsTab: boolean;
  isDisabled: boolean;
  checkSamplesResult: SampleTestResult[];
}

const ProblemConsole = ({
  samples,
  runResult,
  editorTab,
  onEditorTabChange,
  showSampleResultsTab,
  isDisabled,
  checkSamplesResult,
}: ProblemConsoleProps) => {
  const { t } = useTranslation();
  const id = useId();
  const [view, setView] = useState<ConsoleView>('input');
  useEffect(() => {
    if (runResult) setView('output');
  }, [runResult]);
  const selected = showSampleResultsTab && editorTab === 'samples' ? 'samples' : view;
  const labels = {
    input: t('problems.detail.customInput'),
    output: t('problems.detail.yourOutput'),
    answer: t('problems.detail.expectedOutput'),
  };
  const values = {
    input: samples.selected.input,
    output: runResult?.output ?? '',
    answer: samples.selected.output,
  };

  return (
    <WorkspacePane component="section" aria-label={t('problems.detail.console')}>
      <WorkspaceToolbar sx={{ py: 0, flexWrap: 'wrap', columnGap: 1, minHeight: 48 }}>
        <Tabs
          value={selected}
          onChange={(_, value: ConsoleView | 'samples') => {
            onEditorTabChange(value === 'samples' ? 'samples' : 'console');
            if (value !== 'samples') setView(value);
          }}
          aria-label={t('problems.workspace.consoleNavigation')}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            flex: '1 1 220px',
            minWidth: 0,
            '& .MuiTab-root': { minHeight: 48, minWidth: 0, px: 1.25, fontSize: 12 },
          }}
        >
          {(Object.keys(labels) as ConsoleView[]).map((key) => (
            <Tab
              key={key}
              value={key}
              label={labels[key]}
              id={`${id}-${key}`}
              aria-controls={`${id}-panel`}
            />
          ))}
          {showSampleResultsTab && (
            <Tab
              value="samples"
              label={t('problems.detail.samplesResult')}
              id={`${id}-samples`}
              aria-controls={`${id}-panel`}
            />
          )}
        </Tabs>
        <Select
          size="small"
          variant="outlined"
          value={samples.selected.id}
          displayEmpty
          renderValue={samples.options.length ? undefined : () => t('problems.detail.sample')}
          onChange={(event) => {
            if (event.target.value === 'add') samples.addSample();
            else samples.selectSample(event.target.value);
            onEditorTabChange('console');
            setView('input');
          }}
          disabled={isDisabled}
          inputProps={{ 'aria-label': t('problems.detail.sample') }}
          MenuProps={{ slotProps: { paper: { variant: 'framed' } } }}
          sx={{ my: 0.75, minWidth: 100, fontSize: 12, '& .MuiSelect-select': { py: 0.75 } }}
        >
          {samples.options.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {option.isCustom
                ? t('problems.detail.customSample', { number: option.number })
                : `${t('problems.detail.sample')} ${option.number}`}
            </MenuItem>
          ))}
          <MenuItem value="add" sx={{ color: 'primary.main' }}>
            {t('problems.detail.addSample')}
          </MenuItem>
        </Select>
      </WorkspaceToolbar>
      {samples.storageError && (
        <Typography role="status" variant="caption" color="warning.main" sx={{ px: 2, py: 0.5 }}>
          {t('problems.detail.sampleStorageError')}
        </Typography>
      )}
      <Box
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${selected}`}
        sx={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'auto' }}
      >
        {selected !== 'samples' ? (
          <>
            <ConsoleTextArea
              label={labels[selected]}
              value={values[selected]}
              onChange={(value) => {
                if (selected === 'input') samples.editSample('input', value);
                if (selected === 'answer') samples.editSample('output', value);
              }}
              readOnly={selected === 'output'}
              disabled={isDisabled}
              placeholder={
                selected === 'output' && !runResult
                  ? t('problems.workspace.outputPlaceholder')
                  : selected === 'input'
                    ? t('problems.workspace.inputPlaceholder')
                    : undefined
              }
            />
            <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
              <ClipboardButton text={values[selected]} iconOnly />
            </Box>
          </>
        ) : (
          <Stack>
            {!checkSamplesResult.length ? (
              <Typography color="text.secondary" sx={{ p: 3 }}>
                {t('problems.detail.noSamplesResult')}
              </Typography>
            ) : (
              checkSamplesResult.map((result, index) => (
                <Box key={index} sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="label">
                      {t('problems.detail.sample')}{' '}
                      <Typography component="span" variant="metric">
                        {index + 1}
                      </Typography>
                    </Typography>
                    {result.verdict != null && (
                      <AttemptVerdict
                        verdict={result.verdict}
                        title={result.verdictTitle ?? t('problems.detail.samplesResult')}
                      />
                    )}
                  </Stack>
                  {(Object.keys(labels) as ConsoleView[]).map((key) =>
                    result[key] ? (
                      <Box key={key} mb={1.5}>
                        <Typography variant="label" color="text.secondary">
                          {labels[key]}
                        </Typography>
                        <Box
                          component="pre"
                          sx={{
                            fontFamily: 'var(--kep-code-font)',
                            fontSize: 13,
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                            m: 0,
                            mt: 0.75,
                          }}
                        >
                          {result[key]}
                        </Box>
                      </Box>
                    ) : null,
                  )}
                </Box>
              ))
            )}
          </Stack>
        )}
      </Box>
    </WorkspacePane>
  );
};

export default ProblemConsole;
