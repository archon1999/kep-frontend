import type { MutableRefObject } from 'react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { getItemFromStore, setItemToStore } from 'shared/lib/utils';
import type { ProblemAvailableLanguage } from '../../domain/entities/problem.entity';
import { detectPastedLanguage } from '../../domain/utils/detectPastedLanguage';

interface UsePersistedCodeParams {
  storageKey?: string | null;
  template?: string | null;
  language?: string;
  availableLanguages?: ProblemAvailableLanguage[];
}

interface UsePersistedCodeResult {
  initialCode: string;
  editorKey: string;
  codeRef: MutableRefObject<string>;
  hasCode: boolean;
  persistCode: (value: string, targetLanguage?: string) => void;
}

const draftKey = (base: string, language?: string) => (language ? `${base}:${language}` : base);

export const usePersistedCode = ({
  storageKey,
  template,
  language,
  availableLanguages,
}: UsePersistedCodeParams): UsePersistedCodeResult => {
  const [initialCode, setInitialCode] = useState('');
  const [hasCode, setHasCode] = useState(false);
  const codeRef = useRef('');
  const memory = useRef(new Map<string, string>());
  const editorKey = storageKey ? draftKey(storageKey, language) : 'problem-editor';

  const read = useCallback((key: string): string | undefined => {
    if (memory.current.has(key)) return memory.current.get(key);
    try {
      const value = getItemFromStore(key);
      if (typeof value === 'string') return value;
    } catch {
      // A draft stays available in this tab when browser storage is disabled.
    }
    return undefined;
  }, []);

  const write = useCallback((key: string, value: string) => {
    try {
      setItemToStore(key, JSON.stringify(value));
      memory.current.delete(key);
    } catch {
      memory.current.set(key, value);
    }
  }, []);

  useLayoutEffect(() => {
    let draft = storageKey ? read(editorKey) : undefined;
    if (draft === undefined && storageKey && language && availableLanguages?.length) {
      const legacy = read(storageKey);
      if (legacy?.trim()) {
        const normalized = legacy.replace(/\r\n/g, '\n').trim();
        const isStarter = availableLanguages.some(
          (item) => item.codeTemplate?.replace(/\r\n/g, '\n').trim() === normalized,
        ) || /^\/\/ KEPLang [\d.]+\n\/\/ Yechimingizni shu yerga yozing\.$/.test(normalized);
        if (!isStarter) {
          const ownerKey = `${storageKey}:legacy-language`;
          const savedOwner = read(ownerKey);
          const owner = savedOwner ?? detectPastedLanguage(legacy, availableLanguages, language) ?? language;
          if (!savedOwner) write(ownerKey, owner);
          if (owner === language) {
            draft = legacy;
            write(editorKey, legacy);
          }
        }
      }
    }
    // The former preview editor kept an independent, unscoped HTML draft.
    const problemId = storageKey?.match(/^problem-(\d+)-code$/)?.[1];
    if (language === 'html' && problemId && draft === undefined) {
      draft = read(`problem-${problemId}code-editor-codehtml`) ??
        read(`template-code-problem-${problemId}-html`);
      if (draft !== undefined) write(editorKey, draft);
    }
    const code = draft ?? (storageKey ? template || '' : '');
    codeRef.current = code;
    setInitialCode(code);
    setHasCode(Boolean(code));
  }, [storageKey, editorKey, template, language, availableLanguages, read, write]);

  const persistCode = useCallback(
    (value: string, targetLanguage = language) => {
      if (targetLanguage === language) {
        if (codeRef.current === value) return;
        codeRef.current = value;
        if (language === 'html') setInitialCode(value);
        setHasCode(Boolean(value));
      }
      if (storageKey) write(draftKey(storageKey, targetLanguage), value);
    },
    [language, storageKey, write],
  );

  return { initialCode, editorKey, codeRef, hasCode, persistCode };
};
