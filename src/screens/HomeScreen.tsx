import React from 'react';
import { Pressable, RefreshControl, Text, View } from 'react-native';
import { useAccount, useBalance } from '@tetherto/wdk-react-native-core';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowDownToLine, ArrowUpFromLine, Wallet } from 'lucide-react-native';

import { BalanceCard } from '@/components/BalanceCard';
import { OfflineBanner, useOnlineStatus } from '@/components/OfflineBanner';
import { ScreenContainer } from '@/components/ScreenContainer';
import { appConfig } from '@/config/env';
import type { RootStackParamList } from '@/app/navigation';
import { ethAsset, usdtAsset } from '@/wdk/assets';
import { formatTokenAmount, shortenAddress } from '@/services/format';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

const usdtFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function HomeScreen() {
  const styles = useStyles();
  const theme = useThemeTokens();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const online = useOnlineStatus();
  const { address, isLoading: addressLoading } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });

  const ethBalance = useBalance(appConfig.accountIndex, ethAsset);
  const usdtBalance = useBalance(appConfig.accountIndex, usdtAsset);

  const refreshing = ethBalance.isFetching || usdtBalance.isFetching;

  const usdtDisplay = React.useMemo(() => {
    const formatted = formatTokenAmount(usdtBalance.data?.balance ?? null, 6);
    const parsed = parseFloat(formatted);
    return usdtFormatter.format(Number.isFinite(parsed) ? parsed : 0);
  }, [usdtBalance.data?.balance]);

  const ethDisplay = formatTokenAmount(ethBalance.data?.balance ?? null, 18, 4);

  return (
    <ScreenContainer
      scroll
      refreshControl={
        <RefreshControl
          tintColor={theme.colors.primary}
          refreshing={refreshing}
          onRefresh={() => {
            ethBalance.refetch();
            usdtBalance.refetch();
          }}
        />
      }>
      <OfflineBanner />

      <View style={styles.header}>
        <Text style={styles.network}>Sepolia testnet</Text>
        <Text style={styles.address}>
          {addressLoading ? 'Loading address…' : shortenAddress(address ?? 'No address')}
        </Text>
        {!online ? <Text style={styles.stale}>Showing cached balances</Text> : null}
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>USDT balance</Text>
        <View style={styles.heroAmountRow}>
          <Text style={styles.heroAmount} numberOfLines={1} adjustsFontSizeToFit>
            {usdtBalance.isLoading ? '…' : usdtDisplay}
          </Text>
          <Text style={styles.heroCurrency}>USD₮</Text>
        </View>
      </View>

      <BalanceCard
        label="ETH balance (gas)"
        loading={ethBalance.isLoading}
        value={`${ethDisplay} ETH`}
      />

      <View style={styles.actionsRow}>
        <ActionTile
          icon={<ArrowUpFromLine size={22} color={theme.colors.onPrimary} />}
          label="Send"
          tone="primary"
          disabled={!online}
          onPress={() => navigation.getParent()?.navigate('Send')}
        />
        <ActionTile
          icon={<ArrowDownToLine size={22} color={theme.colors.text} />}
          label="Receive"
          tone="surface"
          onPress={() => navigation.getParent()?.navigate('Receive')}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.getParent()?.navigate('WalletManagement')}
        style={({ pressed }) => [styles.manage, pressed && styles.pressed]}>
        <Wallet size={18} color={theme.colors.textSecondary} />
        <Text style={styles.manageText}>Manage wallets</Text>
      </Pressable>
    </ScreenContainer>
  );
}

type ActionTileProps = {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  tone: 'primary' | 'surface';
  disabled?: boolean;
};

function ActionTile({ icon, label, onPress, tone, disabled }: ActionTileProps) {
  const styles = useTileStyles();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        tone === 'primary' ? styles.primary : styles.surface,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      {icon}
      <Text style={[styles.label, tone === 'primary' ? styles.primaryText : styles.surfaceText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles(theme => ({
  header: { marginBottom: theme.spacing.lg },
  network: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semiBold,
    marginBottom: 4,
  },
  address: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.base,
  },
  stale: {
    color: theme.colors.warning,
    fontSize: theme.typography.fontSize.sm,
    marginTop: theme.spacing.sm,
  },
  heroCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  heroLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: 2,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  heroAmount: {
    color: theme.colors.text,
    fontSize: 36,
    fontWeight: theme.typography.fontWeight.bold,
    flexShrink: 1,
  },
  heroCurrency: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
    marginLeft: theme.spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.base,
    marginTop: theme.spacing.sm,
  },
  manage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    marginTop: theme.spacing.base,
  },
  pressed: { opacity: 0.7 },
  manageText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.base,
  },
}));

const useTileStyles = makeStyles(theme => ({
  tile: {
    flex: 1,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  primary: { backgroundColor: theme.colors.primary },
  surface: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  label: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
  },
  primaryText: { color: theme.colors.onPrimary },
  surfaceText: { color: theme.colors.text },
}));
