import { useTranslation } from 'react-i18next';
import { useAuth } from 'app/providers/AuthProvider';
import useSWR from 'swr';
import { testingRepository } from '../data-access';
import { Test, TestPass } from '../domain';
import { PageResult, TestResultRow } from '../domain/contracts/testing.repository.ts';

export const useTestsList = (params?: { page?: number; pageSize?: number }) =>
  useSWR<PageResult<Test>>(['tests-list', params?.page, params?.pageSize], () =>
    testingRepository.listTests(params),
  );

export const useTestsCatalog = (userId?: string | number, enabled = true) =>
  useSWR<Test[]>(
    !enabled ? null : userId === undefined ? 'tests-catalog' : ['tests-catalog', userId],
    async () => {
      const pageSize = 50;
      const firstPage = await testingRepository.listTests({ page: 1, pageSize });
      const pagesCount = firstPage.pagesCount || Math.ceil(firstPage.total / pageSize);
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, pagesCount - 1) }, (_, index) =>
          testingRepository.listTests({ page: index + 2, pageSize }),
        ),
      );

      return [firstPage, ...remainingPages].flatMap((page) => page.data);
    },
  );

export const useTestDetail = (testId?: string) => {
  const { currentUser, isAuthLoading } = useAuth();
  const { i18n } = useTranslation();
  return useSWR<Test>(
    testId && !isAuthLoading ? ['test-detail', testId, currentUser?.username, i18n.language] : null,
    () => testingRepository.getTest(testId!),
    { dedupingInterval: 0 },
  );
};

export const useTestReview = (id?: string) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  return useSWR(
    id && currentUser ? ['test-review', id, currentUser.username, i18n.language] : null,
    () => testingRepository.getReview(id!),
    { keepPreviousData: false },
  );
};

export const useTestPass = (testPassId?: string) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  return useSWR<TestPass>(
    testPassId && currentUser
      ? ['test-pass', testPassId, currentUser.username, i18n.language]
      : null,
    () => testingRepository.getTestPass(testPassId!),
    { keepPreviousData: false },
  );
};

export const useTestResults = (testId?: string) =>
  useSWR<{ bestResults: TestResultRow[]; lastResults: TestResultRow[] }>(
    testId ? ['test-results', testId] : null,
    async () => {
      const [bestResults, lastResults] = await Promise.all([
        testingRepository.getBestResults(testId!),
        testingRepository.getLastResults(testId!),
      ]);

      return { bestResults, lastResults };
    },
  );
