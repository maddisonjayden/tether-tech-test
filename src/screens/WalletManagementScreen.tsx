import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check } from 'lucide-react-native';

import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import type { RootStackParamList } from '@/app/navigation';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type Props = NativeStackScreenProps<RootStackParamList, 'WalletManagement'>;

export function WalletManagementScreen({ navigation }: Props) {
  const styles = useStyles();
  const theme = useThemeTokens();
  const { wallets, activeWalletId, setActiveWalletId, createWallet, lock } = useWalletManager();
  const [creating, setCreating] = React.useState(false);

  const handleCreate = async () => {
    try {
      setCreating(true);
      const id = `wallet-${Date.now()}`;
      await createWallet(id);
      Alert.alert('Wallet created', id);
    } catch (error) {
      Alert.alert('Create failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setCreating(false);
    }
  };

  const handleSwitch = (walletId: string) => {
    setActiveWalletId(walletId);
    lock();
    Alert.alert('Wallet switched', 'Unlock again to use this wallet.');
    navigation.goBack();
  };

  return (
    <ScreenContainer title="Wallets">
      {wallets.length === 0 ? (
        <Text style={styles.empty}>No wallets yet.</Text>
      ) : (
        wallets.map(wallet => {
          const active = wallet.identifier === activeWalletId;
          return (
            <View
              key={wallet.identifier}
              style={[styles.card, active && styles.cardActive]}>
              <View style={styles.cardHeader}>
                <Text style={styles.name}>{wallet.identifier}</Text>
                {active ? <Check size={18} color={theme.colors.primary} /> : null}
              </View>
              <Text style={[styles.meta, active && styles.metaActive]}>
                {active ? 'Active' : 'Inactive'}
              </Text>
              <AppButton
                title={active ? 'Current wallet' : 'Switch to this wallet'}
                variant={active ? 'secondary' : 'primary'}
                disabled={active}
                onPress={() => handleSwitch(wallet.identifier)}
              />
            </View>
          );
        })
      )}
      <AppButton
        title={creating ? 'Creating…' : 'Create another wallet'}
        disabled={creating}
        onPress={handleCreate}
      />
      <AppButton title="Back" variant="secondary" onPress={() => navigation.goBack()} />
    </ScreenContainer>
  );
}

const useStyles = makeStyles(theme => ({
  empty: {
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardActive: { borderColor: theme.colors.primary },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  name: {
    flex: 1,
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
  },
  meta: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.sm,
  },
  metaActive: { color: theme.colors.primary },
}));
