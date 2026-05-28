import React from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { useAccount, useBalance } from '@tetherto/wdk-react-native-core';
import { AmountInput, CryptoAddressInput } from '@tetherto/wdk-uikit-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OfflineBanner, useOnlineStatus } from '@/components/OfflineBanner';
import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { appConfig } from '@/config/env';
import type { RootStackParamList } from '@/app/navigation';
import { sendFormSchema } from '@/schemas/forms';
import { readFromClipboard } from '@/services/clipboard';
import { buildExplorerTxUrl, formatTokenAmount, parseTokenAmount } from '@/services/format';
import { usdtAsset } from '@/wdk/assets';
import { usePendingTxStore } from '@/store/pendingTxStore';
import { makeStyles } from '@/theme/makeStyles';

type Props = NativeStackScreenProps<RootStackParamList, 'Send'>;

export function SendScreen({ navigation, route }: Props) {
  const styles = useStyles();
  const online = useOnlineStatus();
  const prefilledTo = route.params?.to ?? '';
  const { address, estimateFee, send } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });
  const usdtBalance = useBalance(appConfig.accountIndex, usdtAsset);
  const addPendingTx = usePendingTxStore(state => state.addPendingTx);

  const [to, setTo] = React.useState(prefilledTo);
  const [amount, setAmount] = React.useState('');
  const [fee, setFee] = React.useState<string | null>(null);
  const [loadingFee, setLoadingFee] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [addressError, setAddressError] = React.useState<string | undefined>();
  const [amountError, setAmountError] = React.useState<string | undefined>();

  React.useEffect(() => {
    if (prefilledTo) {
      setTo(prefilledTo);
    }
  }, [prefilledTo]);

  const formattedBalance = React.useMemo(
    () => formatTokenAmount(usdtBalance.data?.balance ?? null, 6),
    [usdtBalance.data?.balance],
  );

  const txParams = React.useMemo(
    () => ({
      to: to.trim(),
      asset: usdtAsset,
      amount: parseTokenAmount(amount || '0', 6),
    }),
    [amount, to],
  );

  const validate = () => {
    setAddressError(undefined);
    setAmountError(undefined);
    const result = sendFormSchema.safeParse({ to, amount });
    if (!result.success) {
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'to') {
          setAddressError(issue.message);
        }
        if (issue.path[0] === 'amount') {
          setAmountError(issue.message);
        }
      }
      return false;
    }
    return true;
  };

  const handlePaste = async () => {
    const value = (await readFromClipboard()).trim();
    if (value) {
      setTo(value);
    }
  };

  const handleEstimate = async () => {
    if (!validate()) {
      return;
    }
    try {
      setLoadingFee(true);
      const result = await estimateFee(txParams);
      if (!result.success) {
        throw new Error(result.error ?? 'Fee estimation failed');
      }
      setFee(result.fee ?? null);
    } catch (error) {
      Alert.alert('Fee estimate failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoadingFee(false);
    }
  };

  const handleSend = async () => {
    if (!validate()) {
      return;
    }
    try {
      setSending(true);
      const result = await send(txParams);
      if (!result.success || !result.hash) {
        throw new Error(result.error ?? 'Transaction failed');
      }

      addPendingTx({
        hash: result.hash,
        from: address ?? '',
        to: txParams.to,
        amount,
        symbol: 'USDT',
        createdAt: Date.now(),
        status: 'pending',
      });

      Alert.alert(
        'Transaction sent',
        `Hash: ${result.hash}`,
        [
          {
            text: 'View on explorer',
            onPress: () => Linking.openURL(buildExplorerTxUrl(appConfig.explorerUrl, result.hash!)),
          },
          { text: 'OK' },
        ],
      );
      navigation.goBack();
    } catch (error) {
      Alert.alert('Send failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setSending(false);
    }
  };

  return (
    <ScreenContainer title="Send USDT">
      <ScrollView keyboardShouldPersistTaps="handled">
        <OfflineBanner />

        <CryptoAddressInput
          label="Recipient address"
          value={to}
          onChangeText={value => {
            setTo(value);
            if (addressError) setAddressError(undefined);
          }}
          placeholder="0x..."
          error={addressError}
          onPaste={handlePaste}
          onQRScan={() => navigation.navigate('ScanQr')}
        />

        <AmountInput
          label="Amount"
          value={amount}
          onChangeText={value => {
            setAmount(value);
            if (amountError) setAmountError(undefined);
          }}
          tokenSymbol="USDT"
          tokenBalance={formattedBalance}
          tokenBalanceUSD=""
          inputMode="token"
          onToggleInputMode={() => {}}
          onUseMax={() => setAmount(formattedBalance)}
          error={amountError}
        />

        {fee ? (
          <View style={styles.feeBox}>
            <Text style={styles.feeLabel}>Estimated fee</Text>
            <Text style={styles.feeValue}>{fee} wei</Text>
          </View>
        ) : null}

        <AppButton
          title={loadingFee ? 'Estimating fee…' : 'Estimate fee'}
          variant="secondary"
          disabled={!online || loadingFee}
          onPress={handleEstimate}
        />
        <AppButton
          title={sending ? 'Sending…' : 'Confirm and send'}
          disabled={!online || sending || !fee}
          onPress={handleSend}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const useStyles = makeStyles(theme => ({
  feeBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  feeLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: 4,
  },
  feeValue: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
  },
}));
