import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { AppState } from 'react-native';
import { useWalletManager, useWdkApp } from '@tetherto/wdk-react-native-core';

import type { MainTabParamList, RootStackParamList } from '@/app/navigation';
import { ActivityScreen } from '@/screens/ActivityScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { ReceiveScreen } from '@/screens/ReceiveScreen';
import { ScanQrScreen } from '@/screens/ScanQrScreen';
import { SendScreen } from '@/screens/SendScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { UnlockScreen } from '@/screens/UnlockScreen';
import { WalletManagementScreen } from '@/screens/WalletManagementScreen';
import { CreateWalletScreen } from '@/screens/onboarding/CreateWalletScreen';
import { ImportWalletScreen } from '@/screens/onboarding/ImportWalletScreen';
import { WelcomeScreen } from '@/screens/onboarding/WelcomeScreen';
import { useSettingsStore } from '@/store/settingsStore';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0b1220',
    card: '#111827',
    text: '#ffffff',
    border: '#1f2937',
    primary: '#009393',
  },
};

function MainTabs() {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tabs.Screen name="ActivityTab" component={ActivityScreen} options={{ title: 'Activity' }} />
      <Tabs.Screen name="SettingsTab" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tabs.Navigator>
  );
}

function AppStateLockWatcher({ children }: { children: React.ReactNode }) {
  const { lock } = useWalletManager();
  const lockTimeoutMs = useSettingsStore(state => state.lockTimeoutMs);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'background' || nextState === 'inactive') {
        lock();
        return;
      }

      if (nextState === 'active') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => lock(), lockTimeoutMs);
      }
    });

    return () => {
      subscription.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [lock, lockTimeoutMs]);

  return <>{children}</>;
}

function RootNavigator() {
  const { state } = useWdkApp();
  const { wallets } = useWalletManager();
  const existingWallet = wallets.find(wallet => wallet.exists);

  const onboardingStack = (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OnboardingWelcome">
        {({ navigation }) => (
          <WelcomeScreen
            onCreate={() => navigation.navigate('OnboardingCreate')}
            onImport={() => navigation.navigate('OnboardingImport')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="OnboardingCreate">
        {({ navigation }) => (
          <CreateWalletScreen onDone={() => navigation.replace('MainTabs')} onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="OnboardingImport">
        {({ navigation }) => (
          <ImportWalletScreen onDone={() => navigation.replace('MainTabs')} onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );

  const unlockStack = (walletId: string) => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Unlock">{() => <UnlockScreen walletId={walletId} />}</Stack.Screen>
    </Stack.Navigator>
  );

  if (state.status === 'INITIALIZING') {
    return null;
  }

  if (state.status === 'LOCKED') {
    return unlockStack(state.walletId);
  }

  if (state.status === 'NO_WALLET') {
    return existingWallet ? unlockStack(existingWallet.identifier) : onboardingStack;
  }

  if (state.status === 'ERROR') {
    return existingWallet ? unlockStack(existingWallet.identifier) : onboardingStack;
  }

  return (
    <AppStateLockWatcher>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Receive" component={ReceiveScreen} />
        <Stack.Screen name="Send" component={SendScreen} />
        <Stack.Screen name="ScanQr" component={ScanQrScreen} />
        <Stack.Screen name="WalletManagement" component={WalletManagementScreen} />
      </Stack.Navigator>
    </AppStateLockWatcher>
  );
}

export function AppNavigation() {
  return (
    <NavigationContainer theme={navTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}
