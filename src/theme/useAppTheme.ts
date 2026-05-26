import React from 'react';
import { darkTheme, lightTheme } from '@tetherto/wdk-uikit-react-native';

import { useSettingsStore } from '@/store/settingsStore';

export function useAppTheme() {
  const themeMode = useSettingsStore(state => state.themeMode);

  return React.useMemo(() => {
    if (themeMode === 'dark') {
      return darkTheme;
    }
    if (themeMode === 'light') {
      return lightTheme;
    }
    return lightTheme;
  }, [themeMode]);
}
