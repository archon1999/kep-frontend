import { useAuth } from 'app/providers/AuthProvider';
import type { ProblemDetail } from '../../domain/entities/problem.entity';
import { parseProblemPermissions } from '../../domain/utils/problem-permissions';
import { usePersistedCode } from './usePersistedCode';
import { useProblemExecution } from './useProblemExecution';
import { useProblemLanguage } from './useProblemLanguage';

type Options = {
  problem?: ProblemDetail;
  storageKey: string | null;
  scope: string;
  locked?: boolean;
  allowAnswer?: boolean;
  initialLang?: string;
};

export const useProblemWorkspace = ({
  problem,
  storageKey,
  scope,
  locked,
  allowAnswer,
  initialLang,
}: Options) => {
  const { currentUser } = useAuth();
  const language = useProblemLanguage({
    initialLang,
    availableLanguages: problem?.availableLanguages,
    defaultLang: problem?.availableLanguages?.[0]?.lang,
  });
  const draft = usePersistedCode({
    storageKey: language.selectedLanguage ? storageKey : null,
    template: language.selectedLanguage?.codeTemplate || '',
    language: language.selectedLang,
    availableLanguages: problem?.availableLanguages,
  });
  const execution = useProblemExecution({
    problem,
    scope,
    selectedLang: language.selectedLang,
    codeRef: draft.codeRef,
    locked,
    allowAnswer,
  });
  const permissions = parseProblemPermissions(currentUser?.permissions);
  return {
    ...language,
    ...draft,
    htmlSource: currentUser && language.selectedLang === 'html' ? draft.initialCode : undefined,
    setSelectedLang: (lang: string, source?: string) => {
      if (source !== undefined) draft.persistCode(source, lang);
      language.setSelectedLang(lang);
    },
    ...execution,
    canUseCheckSamples: Boolean(permissions.canUseCheckSamples || currentUser?.isSuperuser),
  };
};
