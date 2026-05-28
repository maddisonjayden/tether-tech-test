import React from 'react';
import { Linking, Pressable, RefreshControl, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useAccount } from '@tetherto/wdk-react-native-core';
import { TransactionItem, type Transaction } from '@tetherto/wdk-uikit-react-native';
import { Check, Clock, X } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { appConfig } from '@/config/env';
import { useTransactions } from '@/queries/useTransactions';
import type { IndexerTransfer } from '@/schemas/forms';
import { buildExplorerTxUrl, shortenAddress } from '@/services/format';
import { usePendingTxStore, type PendingTransaction } from '@/store/pendingTxStore';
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
  status: PendingTransaction['status'];
  createdAt: number;
};

type ActivityItem = IndexedItem | PendingItem;

function toTransaction(transfer: IndexerTransfer, index: number): Transaction {
  const tokenSymbol = transfer.token?.toUpperCase() ?? 'USDT';
  const incoming = transfer.direction === 'in';
  return {
    id: `${transfer.hash}-${index}`,
    token: tokenSymbol,
    amount: `${transfer.amount} ${tokenSymbol}`,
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
  const removePendingTx = usePendingTxStore(state => state.removePendingTx);
  const query = useTransactions(address);

  const walletPendingTxs = React.useMemo(() => {
    if (!address) {
      return [];
    }
    const lowered = address.toLowerCase();
    return pendingTxs.filter(tx => tx.from.toLowerCase() === lowered);
  }, [pendingTxs, address]);

  const indexedHashSet = React.useMemo(() => {
    const set = new Set<string>();
    query.data?.pages.forEach(page =>
      page.forEach(tx => set.add(tx.hash.toLowerCase())),
    );
    return set;
  }, [query.data?.pages]);

  React.useEffect(() => {
    walletPendingTxs.forEach(tx => {
      if (indexedHashSet.has(tx.hash.toLowerCase())) {
        removePendingTx(tx.hash);
      }
    });
  }, [walletPendingTxs, indexedHashSet, removePendingTx]);

  const items = React.useMemo<ActivityItem[]>(() => {
    const pendingItems: PendingItem[] = walletPendingTxs
      .filter(tx => !indexedHashSet.has(tx.hash.toLowerCase()))
      .map(tx => ({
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
  }, [walletPendingTxs, query.data?.pages, indexedHashSet]);

  const pendingVisuals = (status: PendingTransaction['status']) => {
    if (status === 'confirmed') {
      return { color: theme.colors.success, Icon: Check as LucideIcon, label: 'CONFIRMED' };
    }
    if (status === 'failed') {
      return { color: theme.colors.error, Icon: X as LucideIcon, label: 'FAILED' };
    }
    return { color: theme.colors.warning, Icon: Clock as LucideIcon, label: 'PENDING' };
  };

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
            const { color, Icon, label } = pendingVisuals(item.status);
            return (
              <Pressable
                onPress={() =>
                  Linking.openURL(buildExplorerTxUrl(appConfig.explorerUrl, item.hash))
                }
                style={({ pressed }) => [
                  styles.pendingTile,
                  { borderColor: color },
                  pressed && styles.pressed,
                ]}>
                <View style={styles.pendingHeader}>
                  <Icon size={14} color={color} />
                  <Text style={[styles.pendingStatus, { color }]}>{label}</Text>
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
  },
  pressed: { opacity: 0.85 },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  pendingStatus: {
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
