import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { AppButton, ScreenContainer } from '@/components/ui';

type Props = {
  onCreate: () => void;
  onImport: () => void;
};

export function WelcomeScreen({ onCreate, onImport }: Props) {
  const { wallets } = useWalletManager();

  return (
    <ScreenContainer title="Tether Wallet">
      <Text style={styles.subtitle}>
        A simple Sepolia wallet built with WDK. Create a new wallet or import an existing seed phrase.
      </Text>
      {wallets.length > 0 ? (
        <Text style={styles.note}>{wallets.length} wallet(s) found on this device.</Text>
      ) : null}
      <AppButton title="Create new wallet" onPress={onCreate} />
      <AppButton title="Import seed phrase" variant="secondary" onPress={onImport} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: '#9ca3af',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  note: {
    color: '#6ee7b7',
    marginBottom: 16,
  },
});
