import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@tetherto/wdk-uikit-react-native';
import { WdkAppProvider } from '@tetherto/wdk-react-native-core';

import { AppNavigation } from '@/app/AppNavigation';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useSettingsStore } from '@/store/settingsStore';
import { wdkConfigs } from '@/wdk/config';
import { bundle } from '@/wdk/bundle';

function SettingsThemeBridge({ children }: { children: React.ReactNode }) {
  const { setMode } = useTheme();
  const themeMode = useSettingsStore(state => state.themeMode);

  React.useEffect(() => {
    setMode(themeMode === 'system' ? 'auto' : themeMode);
  }, [themeMode, setMode]);

  return <>{children}</>;
}

export function AppProviders() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider defaultMode="auto">
          <SettingsThemeBridge>
            <ErrorBoundary>
              <WdkAppProvider
                bundle={{ bundle }}
                wdkConfigs={wdkConfigs}
                clearSensitiveDataOnBackground
              >
                <AppNavigation />
              </WdkAppProvider>
            </ErrorBoundary>
          </SettingsThemeBridge>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
