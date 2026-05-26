import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, ScreenContainer } from '@/components/ui';
import type { RootStackParamList } from '@/app/navigation';
import { shortenAddress } from '@/services/format';

type Props = NativeStackScreenProps<RootStackParamList, 'WalletManagement'>;

export function WalletManagementScreen({ navigation }: Props) {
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
        wallets.map(wallet => (
          <View key={wallet.identifier} style={styles.card}>
            <Text style={styles.name}>{wallet.identifier}</Text>
            <Text style={styles.meta}>
              {wallet.identifier === activeWalletId ? 'Active' : 'Inactive'}
            </Text>
            <AppButton
              title={wallet.identifier === activeWalletId ? 'Current wallet' : 'Switch to this wallet'}
              variant={wallet.identifier === activeWalletId ? 'secondary' : 'primary'}
              disabled={wallet.identifier === activeWalletId}
              onPress={() => handleSwitch(wallet.identifier)}
            />
          </View>
        ))
      )}
      <AppButton title={creating ? 'Creating...' : 'Create another wallet'} disabled={creating} onPress={handleCreate} />
      <AppButton title="Back" variant="secondary" onPress={() => navigation.goBack()} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: '#9ca3af',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    color: '#9ca3af',
    marginVertical: 8,
  },
});
