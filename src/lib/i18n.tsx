import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync } from 'expo';
import { getLocales } from 'expo-localization';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, Platform, View } from 'react-native';

import { type Key, type Language, strings } from './strings';

const STORAGE_KEY = 'language';

function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return code === 'zh' || code === 'ar' ? code : 'en';
}

/** Sets the native layout direction. Takes effect after the next reload. */
function applyNativeDirection(rtl: boolean) {
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
}

type I18n = {
  language: Language;
  isRTL: boolean;
  t: (key: Key) => string;
  formatDate: (date: Date) => string;
  setLanguage: (language: Language) => Promise<void>;
};

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setState] = useState<Language | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      const next = stored && stored in strings ? (stored as Language) : deviceLanguage();
      // No reload here: if the host resets RTL (Expo Go) that would loop forever.
      if (Platform.OS !== 'web' && I18nManager.isRTL !== (next === 'ar')) {
        applyNativeDirection(next === 'ar');
      }
      setState(next);
    });
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && language) {
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
  }, [language]);

  const value = useMemo<I18n | null>(() => {
    if (!language) return null;
    return {
      language,
      isRTL: language === 'ar',
      t: (key) => strings[language][key],
      formatDate: (date) =>
        // Android's Hermes falls back to the system locale for 'zh-CN'; the script subtag is needed.
        date.toLocaleString(language === 'zh' ? 'zh-Hans-CN' : language, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
      setLanguage: async (next) => {
        await AsyncStorage.setItem(STORAGE_KEY, next);
        setState(next);
        const rtl = next === 'ar';
        if (Platform.OS !== 'web' && I18nManager.isRTL !== rtl) {
          applyNativeDirection(rtl);
          await reloadAppAsync('layout direction changed');
        }
      },
    };
  }, [language]);

  if (!value) return null;

  // react-native-web mirrors the layout from the `dir` prop; native uses I18nManager.
  const webProps = Platform.OS === 'web' ? { dir: value.isRTL ? 'rtl' : 'ltr' } : {};
  return (
    <I18nContext.Provider value={value}>
      <View style={{ flex: 1 }} {...webProps}>
        {children}
      </View>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
