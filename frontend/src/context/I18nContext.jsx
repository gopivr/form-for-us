import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

// Auto-discover every locale JSON dropped into src/i18n/locales/ without changing app code.
const localeModules = import.meta.glob('../i18n/locales/*.json', { eager: true });

const LOCALES_MAP = {};
Object.entries(localeModules).forEach(([path, mod]) => {
  const data = mod.default || mod;
  const fallbackCode = path.split('/').pop().replace('.json', '');
  const code = data?._meta?.code || fallbackCode;
  LOCALES_MAP[code] = data;
});

const AVAILABLE_LOCALES = Object.entries(LOCALES_MAP).map(([code, data]) => ({
  code,
  bcp47: data?._meta?.bcp47 || code,
  label: data?._meta?.label || code.toUpperCase(),
  region: data?._meta?.region || '',
  dir: data?._meta?.dir || 'ltr'
})).sort((a, b) => (a.code === 'en' ? -1 : b.code === 'en' ? 1 : a.label.localeCompare(b.label)));

const STORAGE_KEY = 'farmforus_locale';
const I18nContext = createContext(null);

function resolveKey(obj, key) {
  if (!obj || !key) return undefined;
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LOCALES_MAP[saved]) return saved;
      const browserLang = (navigator.language || 'en').split('-')[0].toLowerCase();
      if (LOCALES_MAP[browserLang]) return browserLang;
    } catch {
      // Ignore storage errors
    }
    return LOCALES_MAP.en ? 'en' : (AVAILABLE_LOCALES[0]?.code || 'en');
  });

  const activeMeta = useMemo(
    () => AVAILABLE_LOCALES.find((l) => l.code === locale) || { code: 'en', bcp47: 'en-NG', label: 'English', dir: 'ltr' },
    [locale]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = activeMeta.bcp47 || locale;
    document.documentElement.dir = activeMeta.dir || 'ltr';
  }, [locale, activeMeta]);

  const setLocale = (nextLocale) => {
    if (LOCALES_MAP[nextLocale]) {
      setLocaleState(nextLocale);
    }
  };

  const t = (key, fallback = key) => {
    const localized = resolveKey(LOCALES_MAP[locale], key);
    if (localized !== undefined) return localized;
    const english = resolveKey(LOCALES_MAP.en, key);
    return english !== undefined ? english : fallback;
  };

  const formatDate = (value, options) => {
    try {
      return new Intl.DateTimeFormat(activeMeta.bcp47 || locale, options).format(new Date(value));
    } catch {
      return String(value ?? '');
    }
  };

  const formatNumber = (value, options) => {
    try {
      return new Intl.NumberFormat(activeMeta.bcp47 || locale, options).format(Number(value));
    } catch {
      return String(value ?? '');
    }
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      locales: AVAILABLE_LOCALES,
      dir: activeMeta.dir || 'ltr',
      bcp47: activeMeta.bcp47 || locale,
      t,
      formatDate,
      formatNumber
    }),
    [locale, activeMeta]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
