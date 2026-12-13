"use client";

import type { AdminLanguage } from "@/types/db.types";
import { createContext, useCallback, useContext, useState } from "react";
import { type TranslationKey, dictionaries } from "./i18n";

interface I18nContextValue {
  language: AdminLanguage;
  setLanguage: (language: AdminLanguage) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: AdminLanguage;
  children: React.ReactNode;
}) {
  const [language, setLanguage] = useState<AdminLanguage>(initialLanguage);

  const t = useCallback(
    (key: TranslationKey) => dictionaries[language][key] ?? dictionaries.id[key] ?? key,
    [language],
  );

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n harus dipakai di dalam <I18nProvider>");
  }
  return context;
}
