import { useTranslation } from 'react-i18next';
import useSWRImmutable from 'swr/immutable';
import { practiceHintLocale } from '../../config/practice-hints';

const loadHints = {
  uz: () => import('app/locales/langs/uz/practice-hints.json'),
  ru: () => import('app/locales/langs/ru/practice-hints.json'),
  en: () => import('app/locales/langs/en/practice-hints.json'),
};

export function usePracticeHints(problemId: number) {
  const { i18n } = useTranslation();
  const locale = practiceHintLocale(i18n.language);
  const { data, error, mutate } = useSWRImmutable<Record<number, string[]>>(
    ['practice-hints', locale],
    async () => (await loadHints[locale]()).default,
    { shouldRetryOnError: false },
  );

  return { hints: data?.[problemId], loading: !data && !error, retry: mutate };
}
