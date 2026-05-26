import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';

type SettingsState = {
  themeMode: ThemeMode;
  biometricsEnabled: boolean;
  lockTimeoutMs: number;
  setThemeMode: (mode: ThemeMode) => void;
  setBiometricsEnabled: (enabled: boolean) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      themeMode: 'system',
      biometricsEnabled: true,
      lockTimeoutMs: 5 * 60 * 1000,
      setThemeMode: themeMode => set({ themeMode }),
      setBiometricsEnabled: biometricsEnabled => set({ biometricsEnabled }),
    }),
    {
      name: 'settings-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
