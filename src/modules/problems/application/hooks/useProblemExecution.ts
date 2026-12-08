import { type RefObject, useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from 'app/providers/AuthProvider';
import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import type {
  AnswerForInputResult,
  CustomRunResult,
  CustomTestResult,
  SampleTestResult,
  WorkspaceEditorTab,
} from 'modules/problems/domain/entities/workspace.types';
import { getCustomRunResult } from 'modules/problems/domain/utils/custom-run';
import { useScopedAsyncTask } from 'shared/hooks/useScopedAsyncTask';
import { getApiErrorMessage } from 'shared/lib/apiError';
import { useLoginRedirect } from 'shared/lib/authRedirect';
import { wsService } from 'shared/services/websocket';
import { toast } from 'sonner';
import {
  checkProblemSampleTests,
  getProblemAnswerForInput,
  runProblemCustomTest,
} from '../mutations';
import { useProblemSamples } from './useProblemSamples';

type Options = {
  problem?: ProblemDetail;
  scope: string;
  selectedLang: string;
  codeRef: RefObject<string>;
  locked?: boolean;
  allowAnswer?: boolean;
};

export const useProblemExecution = ({
  problem,
  scope,
  selectedLang,
  codeRef,
  locked = false,
  allowAnswer = false,
}: Options) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const redirectToLogin = useLoginRedirect();
  const taskScope = `${scope}:${currentUser?.username ?? ''}:${locked}`;
  const runTask = useScopedAsyncTask(`${taskScope}:${selectedLang}`);
  const samplesTask = useScopedAsyncTask(taskScope);
  const answerTask = useScopedAsyncTask(taskScope);
  const samples = useProblemSamples(problem, currentUser?.username);
  const { selected } = samples;
  const pendingRun = useRef<{ id: number; sample: typeof selected } | null>(null);
  const answerSample = useRef<typeof selected | null>(null);
  const [runResult, setRunResult] = useState<CustomRunResult | null>(null);
  const [checkSamplesResult, setCheckSamplesResult] = useState<SampleTestResult[]>([]);
  const [editorTab, setEditorTab] = useState<WorkspaceEditorTab>('console');

  useEffect(() => {
    setCheckSamplesResult([]);
    setEditorTab('console');
  }, [taskScope]);

  useEffect(() => {
    setRunResult(null);
  }, [taskScope, selectedLang, selected.id, selected.input]);

  const matchesInput = (sample: typeof selected | null) =>
    sample?.id === selected.id && sample.input === selected.input;

  const onCustomResult = useEffectEvent((result: CustomTestResult) => {
    const run = pendingRun.current;
    if (!run || result.id !== run.id || !runTask.complete()) return;
    pendingRun.current = null;
    if (!matchesInput(run.sample)) return;
    const next = getCustomRunResult(result);
    setRunResult(next);
    setEditorTab('console');
    if (next.limit) {
      const message =
        next.limit === 'TLE'
          ? t('problems.attempts.verdictTitles.timeLimitExceeded')
          : t('problems.attempts.verdictTitles.memoryLimitExceeded');
      toast.error(`${next.limit} · ${message}`);
    }
  });
  const onSamplesResult = useEffectEvent((result: SampleTestResult[]) => {
    if (!samplesTask.complete()) return;
    setCheckSamplesResult(Array.isArray(result) ? result : []);
    setEditorTab('samples');
  });
  const onAnswerResult = useEffectEvent((result: AnswerForInputResult) => {
    if (!allowAnswer || !answerTask.complete()) return;
    if (
      typeof result?.answer === 'string' &&
      matchesInput(answerSample.current) &&
      answerSample.current?.output === selected.output
    ) {
      samples.editSample('output', result.answer);
    }
  });

  useEffect(() => {
    if (!currentUser?.username) return;
    const unsubscribe = [
      wsService.on<CustomTestResult>('custom-test-result', onCustomResult),
      wsService.on<SampleTestResult[]>('check-sample-tests-result', onSamplesResult),
      ...(allowAnswer
        ? [wsService.on<AnswerForInputResult>('answer-for-input-result', onAnswerResult)]
        : []),
    ];
    return () => unsubscribe.forEach((off) => off());
  }, [currentUser?.username, allowAnswer]);

  const requireUser = () => {
    if (currentUser) return true;
    redirectToLogin();
    return false;
  };
  const onError = (error: unknown) =>
    toast.error(getApiErrorMessage(error, t('problems.detail.error')));
  const handleRun = () => {
    if (!requireUser() || !problem?.id || !selectedLang || !codeRef.current || locked) return;
    return runTask.run(
      () => {
        pendingRun.current = null;
        setRunResult(null);
        return runProblemCustomTest({
          problemId: problem.id,
          sourceCode: codeRef.current,
          lang: selectedLang,
          inputData: selected.input,
        });
      },
      {
        onSuccess: (result) => {
          if (!result?.id) {
            runTask.complete();
            return;
          }
          pendingRun.current = { id: result.id, sample: selected };
          wsService.send('custom-test-add', result.id);
        },
        onError,
        waitForResultMs: 8000,
      },
    );
  };
  const handleCheckSamples = () => {
    if (!requireUser() || !problem?.id || !selectedLang || !codeRef.current || locked) return;
    return samplesTask.run(
      () => {
        setCheckSamplesResult([]);
        return checkProblemSampleTests(problem.id, {
          sourceCode: codeRef.current,
          lang: selectedLang,
        });
      },
      {
        onSuccess: (result) => {
          if (result?.id) wsService.send('check-sample-tests-add', result.id);
          else samplesTask.complete();
        },
        onError,
        waitForResultMs: 15000,
      },
    );
  };
  const handleAnswerForInput = (payload?: { id?: number }) => {
    if (!allowAnswer || !requireUser() || !problem?.id || locked) return;
    return answerTask.run<{ id?: number }>(
      () => {
        answerSample.current = selected;
        return payload?.id
          ? Promise.resolve(payload)
          : getProblemAnswerForInput(problem.id, {
              input_data: selected.input,
              lang: selectedLang,
              sourceCode: codeRef.current,
            });
      },
      {
        onSuccess: (result) => {
          if (result?.id) wsService.send('answer-for-input-add', result.id);
        },
        onError,
        waitForResultMs: 12000,
      },
    );
  };

  return {
    samples,
    input: selected.input,
    runResult,
    checkSamplesResult,
    editorTab,
    setEditorTab,
    handleRun,
    handleCheckSamples,
    handleAnswerForInput,
    isRunning: runTask.isPending,
    isCheckingSamples: samplesTask.isPending,
    isAnswering: answerTask.isPending,
  };
};
