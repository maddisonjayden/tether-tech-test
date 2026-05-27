import React from 'react';
import { StyleSheet, Text } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { AppButton, ScreenContainer } from '@/components/ui';
import { useSettingsStore } from '@/store/settingsStore';

type Props = {
  walletId: string;
};

export function UnlockScreen({ walletId }: Props) {
  const { unlock } = useWalletManager();
  const biometricsEnabled = useSettingsStore(state => state.biometricsEnabled);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleUnlock = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (biometricsEnabled) {
        const [hasHardware, isEnrolled] = await Promise.all([
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.isEnrolledAsync(),
        ]);

        if (!hasHardware) {
          throw new Error('Biometric hardware not available on this device.');
        }
        if (!isEnrolled) {
          throw new Error('No biometrics enrolled. Add a fingerprint or face in device settings.');
        }

        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Unlock Tether Wallet',
          cancelLabel: 'Cancel',
          disableDeviceFallback: false,
        });

        if (!result.success) {
          throw new Error(
            'error' in result && result.error ? result.error : 'Biometric authentication cancelled.',
          );
        }
      }

      await unlock(walletId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed');
    } finally {
      setLoading(false);
    }
  }, [biometricsEnabled, unlock, walletId]);

  React.useEffect(() => {
    if (biometricsEnabled) {
      void handleUnlock();
    }
  }, [biometricsEnabled, handleUnlock]);

  return (
    <ScreenContainer title="Unlock wallet">
      <Text style={styles.subtitle}>
        {biometricsEnabled
          ? 'Use biometrics to unlock your wallet and access your funds.'
          : 'Biometrics are disabled in Settings. Tap below to unlock.'}
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AppButton
        title={biometricsEnabled ? 'Unlock with biometrics' : 'Unlock'}
        disabled={loading}
        onPress={handleUnlock}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: '#9ca3af',
    marginBottom: 20,
  },
  error: {
    color: '#fca5a5',
    marginBottom: 12,
  },
});
