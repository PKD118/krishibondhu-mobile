/**
 * i18n init — bn (default) + en. Persists active locale in AsyncStorage.
 *
 * Pattern: Zustand store wraps i18n-js so React components reactively
 * re-render on locale change. `t(key)` is exported as a thin wrapper.
 */
import { I18n } from "i18n-js";
import { getLocales } from "expo-localization";
import { create } from "zustand";
import { storage, StorageKeys } from "@/lib/storage/storage";

import bn from "./messages/bn.json";
import en from "./messages/en.json";

export type AppLocale = "bn" | "en";

const i18n = new I18n({ bn, en });
i18n.enableFallback = true;
i18n.defaultLocale = "bn";
i18n.locale = "bn";

// ----- Zustand store ------------------------------------------------------

interface LocaleState {
  locale: AppLocale;
  hydrated: boolean;
  setLocale: (l: AppLocale) => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: "bn",
  hydrated: false,
  setLocale: async (l) => {
    i18n.locale = l;
    set({ locale: l });
    await storage.set(StorageKeys.locale, l);
  },
  hydrate: async () => {
    if (get().hydrated) return;
    const saved = await storage.get<AppLocale>(StorageKeys.locale);
    if (saved === "bn" || saved === "en") {
      i18n.locale = saved;
      set({ locale: saved, hydrated: true });
      return;
    }
    // Fall back to device locale if it starts with "bn"; else "bn" (Bangla-first product).
    const device = getLocales()[0]?.languageCode ?? "bn";
    const initial: AppLocale = device.startsWith("bn") ? "bn" : "bn";
    i18n.locale = initial;
    set({ locale: initial, hydrated: true });
  },
}));

// ----- Public API ---------------------------------------------------------

export function t(key: string, options?: Record<string, unknown>): string {
  return i18n.t(key, options);
}

/**
 * Translate a Zod/RHF error message that's a translation key.
 *
 * Zod schemas in [@/lib/utils/validators] emit dot-path keys (e.g.
 * `"validation.phone.required"`) instead of literal strings, so the same
 * schema yields the right language. Forms call `tError(field?.message)` when
 * rendering errors. Falls back to the key itself if missing (`enableFallback`).
 */
export function tError(message: string | undefined): string | undefined {
  if (!message) return undefined;
  return i18n.t(message);
}

/** Pull a Bilingual {bn, en} object's correct field for the active locale. */
export function pickLang(obj: { bn?: string; en?: string } | undefined, locale?: AppLocale): string {
  if (!obj) return "";
  const l = locale ?? (i18n.locale as AppLocale);
  return l === "bn" ? obj.bn ?? obj.en ?? "" : obj.en ?? obj.bn ?? "";
}

export { i18n };
