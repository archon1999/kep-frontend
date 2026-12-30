import { SupportedLocales, initialConfig } from 'app/config.ts';
import { getItemFromStore } from 'shared/lib/utils';
import { getIndividualAlias, resources } from '../routes/resources';

export type I18nLanguage = SupportedLocales;
export type BackendLanguage = 'en' | 'ru' | 'uz';

const I18N_LANGUAGE_BY_LOCALE: Record<SupportedLocales, I18nLanguage> = {
  'en-US': 'en-US',
  'ru-RU': 'ru-RU',
  'uz-UZ': 'uz-UZ',
};

const BACKEND_LANGUAGE_BY_LOCALE: Record<SupportedLocales, BackendLanguage> = {
  'en-US': 'en',
  'ru-RU': 'ru',
  'uz-UZ': 'uz',
};

export const normalizeSupportedLocale = (value?: string | null): SupportedLocales => {
  const normalized = `${value ?? ''}`.trim().replace('_', '-').toLowerCase();

  if (normalized.startsWith('ru')) return 'ru-RU';
  if (normalized.startsWith('uz')) return 'uz-UZ';
  if (normalized.startsWith('en')) return 'en-US';

  return initialConfig.locale;
};

// Match the language of the mentor's notes on a guest's first direct visit.
const entryLocale =
  typeof window !== 'undefined' &&
  (window.location?.pathname === resources.Labs ||
    window.location?.pathname?.startsWith(resources.Labs + '/') ||
    window.location?.pathname?.startsWith(resources.Individual.split(':')[0]) ||
    getIndividualAlias(window.location?.pathname || ''))
    ? 'uz-UZ'
    : initialConfig.locale;

export const getStoredLocale = (): SupportedLocales =>
  normalizeSupportedLocale(getItemFromStore('locale', entryLocale) as string | null);

export const toI18nLanguage = (value?: string | null): I18nLanguage =>
  I18N_LANGUAGE_BY_LOCALE[normalizeSupportedLocale(value)];

export const toBackendLanguage = (value?: string | null): BackendLanguage =>
  BACKEND_LANGUAGE_BY_LOCALE[normalizeSupportedLocale(value)];
