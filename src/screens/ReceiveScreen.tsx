import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useAccount } from '@tetherto/wdk-react-native-core';
import { QRCode } from '@tetherto/wdk-uikit-react-native';
import { Copy } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '@/components/ScreenContainer';
import { appConfig } from '@/config/env';
import type { RootStackParamList } from '@/app/navigation';
import { copyWithTimeout } from '@/services/clipboard';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type Props = NativeStackScreenProps<RootStackParamList, 'Receive'>;

export function ReceiveScreen(_props: Props) {
  const styles = useStyles();
  const theme = useThemeTokens();
  const { address, isLoading } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });

  const handleCopy = async () => {
    if (!address) {
      return;
    }
    await copyWithTimeout('address', address);
    Alert.alert('Copied', 'Address copied. Clipboard clears in 60 seconds.');
  };

  return (
    <ScreenContainer title="Receive">
      <Text style={styles.help}>
        Share this address or QR code to receive funds on Sepolia.
      </Text>

      <View style={styles.qrWrap}>
        {address ? <QRCode value={address} size={220} /> : null}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={handleCopy}
        disabled={!address}
        style={({ pressed }) => [
          styles.copyRow,
          !address && styles.disabled,
          pressed && !!address && styles.pressed,
        ]}>
        <View style={styles.copyText}>
          <Text style={styles.copyLabel}>Wallet address</Text>
          <Text style={styles.copyAddress} numberOfLines={1} ellipsizeMode="middle">
            {isLoading ? 'Loading…' : address ?? '—'}
          </Text>
        </View>
        <Copy size={20} color={theme.colors.primary} />
      </Pressable>
    </ScreenContainer>
  );
}

const useStyles = makeStyles(theme => ({
  help: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.base,
    marginBottom: theme.spacing.lg,
  },
  qrWrap: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    alignSelf: 'center',
  },
  copyRow: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  copyText: { flex: 1 },
  copyLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: 4,
  },
  copyAddress: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.sm,
  },
}));
