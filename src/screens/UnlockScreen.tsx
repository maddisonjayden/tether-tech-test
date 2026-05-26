import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { AppButton, ScreenContainer } from '@/components/ui';

type Props = {
  walletId: string;
};

export function UnlockScreen({ walletId }: Props) {
  const { unlock } = useWalletManager();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleUnlock = async () => {
    try {
      setLoading(true);
      setError(null);
      await unlock(walletId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer title="Unlock wallet">
      <Text style={styles.subtitle}>Use biometrics to unlock your wallet and access your funds.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AppButton title="Unlock with biometrics" disabled={loading} onPress={handleUnlock} />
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
