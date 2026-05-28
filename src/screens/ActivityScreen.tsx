import React from 'react';
import { Linking, Pressable, RefreshControl, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useAccount } from '@tetherto/wdk-react-native-core';
import { TransactionItem, type Transaction } from '@tetherto/wdk-uikit-react-native';
import { Clock } from 'lucide-react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { appConfig } from '@/config/env';
import { useTransactions } from '@/queries/useTransactions';
import type { IndexerTransfer } from '@/schemas/forms';
import { buildExplorerTxUrl, formatTokenAmount, shortenAddress } from '@/services/format';
import { usePendingTxStore } from '@/store/pendingTxStore';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type IndexedItem = {
  kind: 'indexed';
  id: string;
  hash: string;
  raw: IndexerTransfer;
  transaction: Transaction;
};

type PendingItem = {
  kind: 'pending';
  id: string;
  hash: string;
  to: string;
  amount: string;
  symbol: string;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: number;
};

type ActivityItem = IndexedItem | PendingItem;

function toTransaction(transfer: IndexerTransfer, index: number): Transaction {
  const tokenSymbol = transfer.token?.toUpperCase() ?? 'USDT';
  const amount = formatTokenAmount(transfer.amount, 6);
  const incoming = transfer.direction === 'in';
  return {
    id: `${transfer.hash}-${index}`,
    token: tokenSymbol,
    amount: `${amount} ${tokenSymbol}`,
    fiatAmount: '',
    fiatCurrency: '',
    network: 'Sepolia',
    type: incoming ? 'received' : 'sent',
  };
}

export function ActivityScreen() {
  const styles = useStyles();
  const theme = useThemeTokens();
  const { address } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });
  const pendingTxs = usePendingTxStore(state => state.pendingTxs);
  const query = useTransactions(address);

  const items = React.useMemo<ActivityItem[]>(() => {
    const pendingItems: PendingItem[] = pendingTxs.map(tx => ({
      kind: 'pending',
      id: `pending-${tx.hash}`,
      hash: tx.hash,
      to: tx.to,
      amount: tx.amount,
      symbol: tx.symbol,
      status: tx.status,
      createdAt: tx.createdAt,
    }));

    const indexedItems: IndexedItem[] =
      query.data?.pages.flatMap((page, pageIndex) =>
        page.map((tx, index) => ({
          kind: 'indexed' as const,
          id: `${tx.hash}-${pageIndex}-${index}`,
          hash: tx.hash,
          raw: tx,
          transaction: toTransaction(tx, pageIndex * 100 + index),
        })),
      ) ?? [];

    return [...pendingItems, ...indexedItems];
  }, [pendingTxs, query.data?.pages]);

  return (
    <ScreenContainer title="Activity">
      <FlashList
        data={items}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            tintColor={theme.colors.primary}
            refreshing={query.isRefetching}
            onRefresh={() => query.refetch()}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {query.isLoading ? 'Loading transactions…' : 'No transactions yet'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.kind === 'pending') {
            return (
              <Pressable
                onPress={() =>
                  Linking.openURL(buildExplorerTxUrl(appConfig.explorerUrl, item.hash))
                }
                style={({ pressed }) => [styles.pendingTile, pressed && styles.pressed]}>
                <View style={styles.pendingHeader}>
                  <Clock size={14} color={theme.colors.warning} />
                  <Text style={styles.pendingStatus}>{item.status}</Text>
                </View>
                <Text style={styles.pendingAmount}>
                  -{item.amount} {item.symbol}
                </Text>
                <Text style={styles.pendingMeta}>
                  To {shortenAddress(item.to)} · {shortenAddress(item.hash, 6)}
                </Text>
              </Pressable>
            );
          }

          return (
            <TransactionItem
              transaction={item.transaction}
              onPress={() =>
                Linking.openURL(buildExplorerTxUrl(appConfig.explorerUrl, item.hash))
              }
            />
          );
        }}
      />
    </ScreenContainer>
  );
}

const useStyles = makeStyles(theme => ({
  empty: {
    alignItems: 'center',
    marginTop: theme.spacing.xxl,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.base,
  },
  pendingTile: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.warning,
  },
  pressed: { opacity: 0.85 },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  pendingStatus: {
    color: theme.colors.warning,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.semiBold,
    textTransform: 'uppercase',
  },
  pendingAmount: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
  },
  pendingMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginTop: 2,
  },
}));
