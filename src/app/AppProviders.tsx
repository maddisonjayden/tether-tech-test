import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@tetherto/wdk-uikit-react-native';
import { WdkAppProvider } from '@tetherto/wdk-react-native-core';

import { AppNavigation } from '@/app/AppNavigation';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useSettingsStore } from '@/store/settingsStore';
import { wdkConfigs } from '@/wdk/config';
import { bundle } from '@/wdk/bundle';

function ThemedApp() {
  const systemScheme = useColorScheme();
  const themeMode = useSettingsStore(state => state.themeMode);
  const barStyle =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark')
      ? 'light-content'
      : 'dark-content';

  return (
    <>
      <StatusBar barStyle={barStyle} />
      <AppNavigation />
    </>
  );
}

export function AppProviders() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <ThemeProvider defaultMode="dark">
            <WdkAppProvider
              bundle={{ bundle }}
              wdkConfigs={wdkConfigs}
              clearSensitiveDataOnBackground
            >
              <ThemedApp />
            </WdkAppProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
