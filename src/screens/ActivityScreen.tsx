import React from 'react';
import { Linking, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useAccount } from '@tetherto/wdk-react-native-core';

import { ScreenContainer } from '@/components/ui';
import { appConfig } from '@/config/env';
import { useTransactions } from '@/queries/useTransactions';
import type { IndexerTransfer } from '@/schemas/forms';
import { buildExplorerTxUrl, formatTokenAmount, shortenAddress } from '@/services/format';
import { usePendingTxStore } from '@/store/pendingTxStore';

type ActivityItem =
  | (IndexerTransfer & { kind: 'indexed'; id: string })
  | {
      kind: 'pending';
      id: string;
      hash: string;
      to: string;
      amount: string;
      symbol: string;
      status: 'pending' | 'confirmed' | 'failed';
      createdAt: number;
    };

export function ActivityScreen() {
  const { address } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });
  const pendingTxs = usePendingTxStore(state => state.pendingTxs);
  const query = useTransactions(address);

  const items = React.useMemo<ActivityItem[]>(() => {
    const pendingItems: ActivityItem[] = pendingTxs.map(tx => ({
      kind: 'pending',
      id: tx.hash,
      hash: tx.hash,
      to: tx.to,
      amount: tx.amount,
      symbol: tx.symbol,
      status: tx.status,
      createdAt: tx.createdAt,
    }));

    const indexedItems: ActivityItem[] =
      query.data?.pages.flatMap(page =>
        page.map((tx, index) => ({
          ...tx,
          kind: 'indexed' as const,
          id: `${tx.hash}-${index}`,
        })),
      ) ?? [];

    return [...pendingItems, ...indexedItems];
  }, [pendingTxs, query.data?.pages]);

  return (
    <ScreenContainer title="Activity">
      <FlashList
        data={items}
        refreshControl={
          <RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {query.isLoading ? 'Loading transactions...' : 'No transactions yet'}
          </Text>
        }
        renderItem={({ item }) => {
          if (item.kind === 'pending') {
            return (
              <View style={styles.row}>
                <Text style={styles.direction}>Pending send</Text>
                <Text style={styles.amount}>
                  -{item.amount} {item.symbol}
                </Text>
                <Text style={styles.meta}>To {shortenAddress(item.to)}</Text>
                <Pressable
                  onPress={() =>
                    Linking.openURL(buildExplorerTxUrl(appConfig.explorerUrl, item.hash))
                  }>
                  <Text style={styles.link}>{shortenAddress(item.hash, 8)}</Text>
                </Pressable>
              </View>
            );
          }

          const incoming = item.direction === 'in';
          return (
            <View style={styles.row}>
              <Text style={styles.direction}>{incoming ? 'Received' : 'Sent'}</Text>
              <Text style={styles.amount}>
                {incoming ? '+' : '-'}
                {formatTokenAmount(item.amount, 6)} {item.token?.toUpperCase() ?? 'USDT'}
              </Text>
              <Text style={styles.meta}>
                {incoming ? 'From' : 'To'} {shortenAddress(incoming ? item.from : item.to)}
              </Text>
              <Pressable
                onPress={() =>
                  Linking.openURL(buildExplorerTxUrl(appConfig.explorerUrl, item.hash))
                }>
                <Text style={styles.link}>{shortenAddress(item.hash, 8)}</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 40,
  },
  row: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  direction: {
    color: '#9ca3af',
    fontSize: 12,
    marginBottom: 4,
  },
  amount: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  meta: {
    color: '#d1d5db',
    fontSize: 13,
    marginBottom: 6,
  },
  link: {
    color: '#34d399',
    fontSize: 13,
  },
});
