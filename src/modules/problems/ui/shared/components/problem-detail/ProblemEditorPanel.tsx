import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { resources } from 'app/routes/resources';
import type { ProblemSamples } from 'modules/problems/application/hooks/useProblemSamples';
import { AttemptLangs, ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import type {
  CustomRunResult,
  SampleTestResult,
} from 'modules/problems/domain/entities/workspace.types';
import { detectPastedLanguage } from 'modules/problems/domain/utils/detectPastedLanguage';
import type { editor as MonacoEditor } from 'monaco-editor';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import { CodeEditor } from 'shared/components/code-workspace/CodeEditor';
import { RestoreTemplateButton } from 'shared/components/code-workspace/RestoreTemplateButton';
import { WorkspaceSplit } from 'shared/components/code-workspace/WorkspaceSplit';
import {
  CompletionToggle,
  useCompletionPreference,
} from 'shared/components/code-workspace/completion/CompletionToggle';
import { WorkspacePane, WorkspaceToolbar } from 'shared/components/sections/common/Workspace';
import { useLoginHref } from 'shared/lib/authRedirect';
import { toast } from 'sonner';
import ProblemConsole from './ProblemConsole';

interface ProblemEditorPanelProps {
  problem?: ProblemDetail;
  initialCode: string;
  editorKey: string;
  onCodeChange: (value: string) => void;
  selectedLang: string;
  onLangChange: (value: string, source?: string) => void;
  samples: ProblemSamples;
  runResult: CustomRunResult | null;
  onRun: () => void;
  onSubmit: () => void;
  onCheckSamples: () => void;
  isRunning: boolean;
  isSubmitting: boolean;
  isCheckingSamples: boolean;
  checkSamplesResult: SampleTestResult[];
  editorTab: 'console' | 'samples';
  onEditorTabChange: (value: 'console' | 'samples') => void;
  canUseCheckSamples: boolean;
  editorTheme: string;
  showSampleResultsTab?: boolean;
  isDisabled?: boolean;
  upsolveHref?: string;
  mobilePlain?: boolean;
}

const fileAcceptTypes = Object.values(AttemptLangs)
  .map((lang) => `.${lang}`)
  .join(',');

export const ProblemEditorPanel = (props: ProblemEditorPanelProps) => {
  const {
    problem,
    initialCode,
    editorKey,
    onCodeChange,
    selectedLang,
    onLangChange,
    samples,
    runResult,
    checkSamplesResult,
    editorTab,
    onEditorTabChange,
    editorTheme,
    showSampleResultsTab = true,
    isDisabled = false,
    upsolveHref,
    mobilePlain = false,
  } = props;
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const loginHref = useLoginHref();
  const completion = useCompletionPreference();
  const selectedLanguageInfo = problem?.availableLanguages?.find(
    (lang) => lang.lang === selectedLang,
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingEdit = useRef<object | null>(null);
  const [editor, setEditor] = useState<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const availableLanguages = problem?.availableLanguages;

  useEffect(() => {
    if (editor?.getModel() && editor.getValue() !== initialCode) {
      editor.setValue(initialCode);
    }
  }, [editor, editorKey, initialCode]);

  useEffect(() => {
    if (!editor || isDisabled) return;

    const subscription = editor.onDidPaste(({ range }) => {
      const model = editor.getModel();
      if (!model) return;

      const pastedCode = model.getValueInRange(range);
      const detectedLang = detectPastedLanguage(pastedCode, availableLanguages, selectedLang);
      if (!detectedLang || detectedLang === selectedLang) return;

      // A fragment inside another program must also fit the surrounding code.
      if (
        !range.equalsRange(model.getFullModelRange()) &&
        detectPastedLanguage(model.getValue(), availableLanguages, selectedLang) !== detectedLang
      ) {
        return;
      }

      pendingEdit.current = null;
      onLangChange(detectedLang, model.getValue());
    });

    return () => subscription.dispose();
  }, [editor, isDisabled, availableLanguages, selectedLang, onLangChange]);

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    const matchedLang =
      extension && Object.values(AttemptLangs).find((lang) => lang.toLowerCase() === extension);

    if (!matchedLang) {
      toast.error(t('problems.detail.unsupportedFileExtension'));
      event.target.value = '';
      return;
    }

    const isLangAvailable = problem?.availableLanguages?.some((lang) => lang.lang === matchedLang);
    if (!isLangAvailable) {
      toast.error(t('problems.detail.languageNotAvailable'));
      event.target.value = '';
      return;
    }

    const content = await file.text();
    if (matchedLang !== selectedLang) {
      onLangChange(matchedLang, content);
    } else {
      editor?.setValue(content);
      onCodeChange(content);
    }

    event.target.value = '';
  };

  if (!currentUser) {
    return (
      <WorkspacePane sx={{ alignItems: 'center', justifyContent: 'center', p: 4 }}>
        <Stack spacing={2} alignItems="flex-start" sx={{ maxWidth: 360 }}>
          <KepIcon name="problem" sx={{ fontSize: 36, color: 'primary.main' }} />
          <Typography variant="h5">{t('problems.detail.signInToSolve')}</Typography>
          <Typography color="text.secondary">{t('problems.detail.signInSubtitle')}</Typography>
          <Button component={RouterLink} to={loginHref} variant="contained">
            {t('auth.login')}
          </Button>
        </Stack>
      </WorkspacePane>
    );
  }

  return (
    <WorkspacePane component="section" aria-label={t('problems.workspace.editor')}>
      {isDisabled && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 3,
            backdropFilter: 'blur(2px)',
            display: 'grid',
            placeItems: 'center',
            p: 3,
          }}
        >
          <Stack spacing={2} alignItems="center" maxWidth={360}>
            <Typography variant="h6">{t('contests.problem.contestFinished')}</Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to={upsolveHref ?? resources.Problems}
            >
              {t('contests.problem.upsolve')}
            </Button>
          </Stack>
        </Box>
      )}
      <WorkspaceToolbar component="header">
        <Stack direction="row" alignItems="center" gap={1} sx={{ mr: 'auto', minWidth: 0 }}>
          <KepIcon name="problem" sx={{ color: 'primary.main', fontSize: 18 }} />
          <Typography
            variant="label"
            component="h2"
            sx={{
              display: { xs: 'none', sm: 'block' },
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {t('problems.workspace.editor')}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
          <CompletionToggle {...completion} language={selectedLang} disabled={isDisabled} />
          <RestoreTemplateButton
            key={editorKey}
            editor={editor}
            template={selectedLanguageInfo?.codeTemplate}
            language={selectedLanguageInfo?.langFull || selectedLang}
            disabled={isDisabled}
          />
        </Stack>
        <TextField
          select
          size="small"
          variant="outlined"
          value={selectedLang}
          onChange={(event) => onLangChange(event.target.value)}
          disabled={isDisabled}
          slotProps={{
            select: {
              inputProps: { 'aria-label': t('problems.detail.language') },
              MenuProps: { slotProps: { paper: { variant: 'framed' } } },
            },
          }}
          sx={{
            minWidth: { xs: 112, sm: 140 },
            maxWidth: 230,
            '& .MuiInputBase-root': { height: 36 },
            '& .MuiSelect-select': { py: 0.5, fontSize: 13 },
          }}
        >
          {problem?.availableLanguages?.map((lang) => (
            <MenuItem key={lang.lang} value={lang.lang}>
              {lang.langFull || lang.lang}
            </MenuItem>
          ))}
        </TextField>
        <Tooltip title={t('problems.detail.uploadFile')}>
          <Button
            component="label"
            variant="text"
            size="small"
            aria-label={t('problems.detail.uploadFile')}
            disabled={isDisabled}
            sx={{ minWidth: 36, width: 36, height: 36, p: 0 }}
          >
            <KepIcon name="upload" width={18} height={18} />
            <input
              hidden
              type="file"
              accept={fileAcceptTypes}
              ref={fileInputRef}
              onChange={handleFileUpload}
              disabled={isDisabled}
            />
          </Button>
        </Tooltip>
      </WorkspaceToolbar>
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <WorkspaceSplit
          editor={
            <Box sx={{ height: '100%', overflow: 'hidden', bgcolor: 'background.paper' }}>
              <CodeEditor
                language={selectedLang}
                completionScope={completion.enabled && problem?.id}
                fallbackTheme={editorTheme}
                onRun={props.onRun}
                defaultValue={initialCode}
                onMount={setEditor}
                onChange={(value, event) => {
                  if (isDisabled || event.isFlush || typeof value !== 'string') return;
                  // Monaco reports the edit before its paste event identifies the destination language.
                  const edit = {};
                  pendingEdit.current = edit;
                  queueMicrotask(() => {
                    if (pendingEdit.current === edit) onCodeChange(value);
                  });
                }}
                options={{
                  minimap: { enabled: false },
                  roundedSelection: false,
                  ariaLabel: t('problems.workspace.editor'),
                  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                  guides: { indentation: true, highlightActiveIndentation: true },
                  readOnly: isDisabled,
                }}
                loading={<LinearProgress />}
                height="100%"
              />
            </Box>
          }
          console={
            <ProblemConsole
              key={problem?.id}
              samples={samples}
              runResult={runResult}
              editorTab={editorTab}
              onEditorTabChange={onEditorTabChange}
              showSampleResultsTab={showSampleResultsTab}
              isDisabled={isDisabled}
              checkSamplesResult={checkSamplesResult}
            />
          }
        />
      </Box>
      <Stack
        component="footer"
        direction="row"
        alignItems="center"
        flexWrap="wrap"
        columnGap={1.5}
        rowGap={0.5}
        sx={{
          flexShrink: 0,
          px: { xs: 1.5, sm: 2.5 },
          py: 0.75,
          borderTop: 1,
          borderColor: 'divider',
          display: { xs: mobilePlain && !runResult ? 'none' : 'flex', sm: 'flex' },
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <Typography variant="caption" color="text.secondary" noWrap>
          {selectedLanguageInfo?.langFull || selectedLang}
        </Typography>
        <Stack direction="row" gap={1.5} role="status" aria-atomic="true">
          {[
            {
              label: t('problems.detail.time'),
              value: runResult?.time,
              unit: t('problems.attempts.ms'),
              icon: 'mdi:timer-outline',
            },
            {
              label: t('problems.detail.memory'),
              value: runResult?.memory,
              unit: t('problems.attempts.kb'),
              icon: 'mdi:memory',
            },
          ].map(({ label, value, unit, icon }) =>
            value != null ? (
              <Typography
                key={icon}
                variant="caption"
                title={label}
                aria-label={`${label} ${value} ${unit}`}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  whiteSpace: 'nowrap',
                }}
              >
                <IconifyIcon icon={icon} fontSize={15} color="text.secondary" aria-hidden />
                {value} {unit}
              </Typography>
            ) : null,
          )}
        </Stack>
        <Stack
          direction="row"
          gap={2}
          sx={{ ml: 'auto', display: { xs: runResult ? 'none' : 'flex', sm: 'flex' } }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            title={t('problems.detail.timeLimit')}
          >
            {selectedLanguageInfo?.timeLimit ?? problem?.timeLimit ?? '--'} ms
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            title={t('problems.detail.memoryLimit')}
          >
            {selectedLanguageInfo?.memoryLimit ?? problem?.memoryLimit ?? '--'} MB
          </Typography>
        </Stack>
      </Stack>
    </WorkspacePane>
  );
};
