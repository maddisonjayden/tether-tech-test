import React from 'react';
import { Text, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useWalletManager } from '@tetherto/wdk-react-native-core';
import { Fingerprint } from 'lucide-react-native';

import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useSettingsStore } from '@/store/settingsStore';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type Props = {
  walletId: string;
};

export function UnlockScreen({ walletId }: Props) {
  const styles = useStyles();
  const theme = useThemeTokens();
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
      <View style={styles.iconWrap}>
        <View style={styles.iconCircle}>
          <Fingerprint size={48} color={theme.colors.primary} />
        </View>
      </View>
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

const useStyles = makeStyles(theme => ({
  iconWrap: {
    alignItems: 'center',
    marginVertical: theme.spacing.xl,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.base,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  error: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: theme.spacing.base,
  },
}));
