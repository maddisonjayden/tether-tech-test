import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAccount, useBalance } from '@tetherto/wdk-react-native-core';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { BalanceCard } from '@/components/BalanceCard';
import { OfflineBanner, useOnlineStatus } from '@/components/OfflineBanner';
import { AppButton, ScreenContainer } from '@/components/ui';
import { appConfig } from '@/config/env';
import type { RootStackParamList } from '@/app/navigation';
import { ethAsset, usdtAsset } from '@/wdk/assets';
import { formatTokenAmount, shortenAddress } from '@/services/format';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const online = useOnlineStatus();
  const { address, isLoading: addressLoading } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });

  const ethBalance = useBalance(appConfig.accountIndex, ethAsset);
  const usdtBalance = useBalance(appConfig.accountIndex, usdtAsset);

  const refreshing = ethBalance.isFetching || usdtBalance.isFetching;

  return (
    <ScreenContainer title="Home">
      <OfflineBanner />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              ethBalance.refetch();
              usdtBalance.refetch();
            }}
          />
        }>
        <View style={styles.header}>
          <Text style={styles.network}>Sepolia testnet</Text>
          <Text style={styles.address}>
            {addressLoading ? 'Loading address...' : shortenAddress(address ?? 'No address')}
          </Text>
          {!online ? <Text style={styles.stale}>Showing cached balances</Text> : null}
        </View>

        <BalanceCard
          label="ETH balance"
          loading={ethBalance.isLoading}
          value={`${formatTokenAmount(ethBalance.data?.balance ?? null, 18)} ETH`}
        />
        <BalanceCard
          label="USDT balance"
          loading={usdtBalance.isLoading}
          value={`${formatTokenAmount(usdtBalance.data?.balance ?? null, 6)} USDT`}
        />

        <AppButton title="Receive" onPress={() => navigation.getParent()?.navigate('Receive')} />
        <AppButton
          title="Send"
          variant="secondary"
          disabled={!online}
          onPress={() => navigation.getParent()?.navigate('Send')}
        />
        <AppButton
          title="Manage wallets"
          variant="secondary"
          onPress={() => navigation.getParent()?.navigate('WalletManagement')}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 16,
  },
  network: {
    color: '#6ee7b7',
    fontSize: 13,
    marginBottom: 4,
  },
  address: {
    color: '#d1d5db',
    fontSize: 15,
  },
  stale: {
    color: '#fbbf24',
    marginTop: 8,
    fontSize: 13,
  },
});
