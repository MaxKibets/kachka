import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import uk from "./locales/uk.json";

const resources = {
  en: { translation: en },
  uk: { translation: uk },
} satisfies Record<string, { translation: typeof en }>;

type Language = keyof typeof resources;

const fallbackLanguage: Language = "en";
const languages = Object.keys(resources) as Language[];

function isSupported(code: string | null): code is Language {
  return languages.some((language) => language === code);
}

/** The first device-preferred language the app ships, else English. */
function detectLanguage(): Language {
  for (const { languageCode } of getLocales()) {
    if (isSupported(languageCode)) {
      return languageCode;
    }
  }
  return fallbackLanguage;
}

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: (typeof resources)["en"];
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: fallbackLanguage,
  supportedLngs: languages,
  interpolation: { escapeValue: false },
  initAsync: false,
});

export default i18n;
