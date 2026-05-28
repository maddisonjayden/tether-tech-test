import React from 'react';
import { Text } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { makeStyles } from '@/theme/makeStyles';

type Props = {
  onCreate: () => void;
  onImport: () => void;
};

export function WelcomeScreen({ onCreate, onImport }: Props) {
  const styles = useStyles();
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

const useStyles = makeStyles(theme => ({
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    lineHeight: 22,
    marginBottom: theme.spacing.lg,
  },
  note: {
    color: theme.colors.success,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.md,
  },
}));
