import { useTranslation } from 'react-i18next';
import { errorsRepository } from '../data-access';
import type { ErrorPageContent } from '../domain';

const useLocalizedContent = (content: ErrorPageContent): ErrorPageContent => {
  const { t } = useTranslation();
  return {
    ...content,
    title: t(content.title),
    description: t(content.description),
    ctaLabel: t(content.ctaLabel),
  };
};

export const useNotFoundContent = () => useLocalizedContent(errorsRepository.getNotFoundContent());

export const useForbiddenContent = () =>
  useLocalizedContent(errorsRepository.getForbiddenContent());

export const useUnexpectedErrorContent = () =>
  useLocalizedContent(errorsRepository.getUnexpectedErrorContent());
