import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { AppButton, ScreenContainer } from '@/components/ui';
import { appConfig } from '@/config/env';
import { useSettingsStore, type ThemeMode } from '@/store/settingsStore';

const themeOptions: ThemeMode[] = ['system', 'light', 'dark'];

export function SettingsScreen() {
  const { lock } = useWalletManager();
  const themeMode = useSettingsStore(state => state.themeMode);
  const setThemeMode = useSettingsStore(state => state.setThemeMode);
  const biometricsEnabled = useSettingsStore(state => state.biometricsEnabled);
  const setBiometricsEnabled = useSettingsStore(state => state.setBiometricsEnabled);

  return (
    <ScreenContainer title="Settings">
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        {themeOptions.map(option => (
          <AppButton
            key={option}
            title={`Theme: ${option}${themeMode === option ? ' (active)' : ''}`}
            variant={themeMode === option ? 'primary' : 'secondary'}
            onPress={() => setThemeMode(option)}
          />
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>
        <AppButton
          title={`Biometrics ${biometricsEnabled ? 'enabled' : 'disabled'}`}
          variant="secondary"
          onPress={() => setBiometricsEnabled(!biometricsEnabled)}
        />
        <AppButton
          title="Lock wallet"
          variant="danger"
          onPress={() => {
            lock();
            Alert.alert('Wallet locked');
          }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Network</Text>
        <Text style={styles.meta}>Chain ID: {appConfig.chainId}</Text>
        <Text style={styles.meta}>Network: Sepolia (EVM)</Text>
        <Text style={styles.meta}>Indexer: {appConfig.indexerApiKey ? 'configured' : 'missing API key'}</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  meta: {
    color: '#9ca3af',
    marginBottom: 6,
  },
});
