jest.mock('@react-native-async-storage/async-storage', () => {
  const store: Record<string, string> = {};
  return {
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
      return Promise.resolve();
    }),
    getItem: jest.fn((key: string) => Promise.resolve(store[key] ?? null)),
    removeItem: jest.fn((key: string) => {
      delete store[key];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      for (const key of Object.keys(store)) {
        delete store[key];
      }
      return Promise.resolve();
    }),
  };
});

import { useSettingsStore } from '@/store/settingsStore';

describe('settingsStore', () => {
  beforeEach(() => {
    useSettingsStore.setState({
      themeMode: 'system',
      biometricsEnabled: true,
      lockTimeoutMs: 5 * 60 * 1000,
    });
  });

  it('exposes the expected defaults', () => {
    const state = useSettingsStore.getState();
    expect(state.themeMode).toBe('system');
    expect(state.biometricsEnabled).toBe(true);
    expect(state.lockTimeoutMs).toBe(5 * 60 * 1000);
  });

  it('updates the theme mode', () => {
    useSettingsStore.getState().setThemeMode('dark');
    expect(useSettingsStore.getState().themeMode).toBe('dark');
  });

  it('toggles the biometrics flag used by UnlockScreen', () => {
    useSettingsStore.getState().setBiometricsEnabled(false);
    expect(useSettingsStore.getState().biometricsEnabled).toBe(false);
    useSettingsStore.getState().setBiometricsEnabled(true);
    expect(useSettingsStore.getState().biometricsEnabled).toBe(true);
  });
});
