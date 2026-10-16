"use client";

import { createContext, useContext } from "react";
import type { Person, Social } from "@/types";
import type { SiteLanguage } from "@/types/db.types";
import { copy, type SiteCopy } from "@/resources/copy";

interface SiteData {
  language: SiteLanguage;
  c: SiteCopy;
  person: Person;
  social: Social;
}

const fallbackPerson: Person = {
  firstName: "",
  lastName: "",
  name: "",
  role: "",
  avatar: "",
  email: "",
  location: "Asia/Jakarta",
};

const SiteDataContext = createContext<SiteData>({
  language: "en",
  c: copy.en,
  person: fallbackPerson,
  social: [],
});

export function SiteDataProvider({
  language,
  person,
  social,
  children,
}: {
  language: SiteLanguage;
  person: Person;
  social: Social;
  children: React.ReactNode;
}) {
  return (
    <SiteDataContext.Provider value={{ language, c: copy[language], person, social }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteCopy(): SiteCopy {
  return useContext(SiteDataContext).c;
}

export function useSiteLanguage(): SiteLanguage {
  return useContext(SiteDataContext).language;
}

export function useSitePerson(): Person {
  return useContext(SiteDataContext).person;
}

export function useSiteSocial(): Social {
  return useContext(SiteDataContext).social;
}
