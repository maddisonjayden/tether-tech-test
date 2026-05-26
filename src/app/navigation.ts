import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  HomeTab: undefined;
  ActivityTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Receive: undefined;
  Send: { to?: string } | undefined;
  ScanQr: undefined;
  WalletManagement: undefined;
  OnboardingWelcome: undefined;
  OnboardingCreate: undefined;
  OnboardingImport: undefined;
  Unlock: { walletId: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
