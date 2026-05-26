import React from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAccount } from '@tetherto/wdk-react-native-core';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OfflineBanner, useOnlineStatus } from '@/components/OfflineBanner';
import { AppButton, ScreenContainer } from '@/components/ui';
import { appConfig } from '@/config/env';
import type { RootStackParamList } from '@/app/navigation';
import { sendFormSchema } from '@/schemas/forms';
import { buildExplorerTxUrl, parseTokenAmount } from '@/services/format';
import { usdtAsset } from '@/wdk/assets';
import { usePendingTxStore } from '@/store/pendingTxStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Send'>;

export function SendScreen({ navigation, route }: Props) {
  const online = useOnlineStatus();
  const prefilledTo = route.params?.to ?? '';
  const { address, estimateFee, send } = useAccount({
    network: appConfig.networkKey,
    accountIndex: appConfig.accountIndex,
  });
  const addPendingTx = usePendingTxStore(state => state.addPendingTx);

  const [to, setTo] = React.useState(prefilledTo);
  const [amount, setAmount] = React.useState('');
  const [fee, setFee] = React.useState<string | null>(null);
  const [loadingFee, setLoadingFee] = React.useState(false);
  const [sending, setSending] = React.useState(false);

  React.useEffect(() => {
    if (prefilledTo) {
      setTo(prefilledTo);
    }
  }, [prefilledTo]);

  const txParams = React.useMemo(
    () => ({
      to: to.trim(),
      asset: usdtAsset,
      amount: parseTokenAmount(amount || '0', 6),
    }),
    [amount, to],
  );

  const handleEstimate = async () => {
    try {
      sendFormSchema.parse({ to, amount });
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
    try {
      sendFormSchema.parse({ to, amount });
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
      <OfflineBanner />
      <ScrollView>
        <AppButton title="Scan QR code" variant="secondary" onPress={() => navigation.navigate('ScanQr')} />
        <Text style={styles.label}>Recipient</Text>
        <TextInput
          style={styles.input}
          value={to}
          onChangeText={setTo}
          placeholder="0x..."
          placeholderTextColor="#6b7280"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor="#6b7280"
          keyboardType="decimal-pad"
        />
        <AppButton
          title={loadingFee ? 'Estimating fee...' : 'Estimate fee'}
          variant="secondary"
          disabled={!online || loadingFee}
          onPress={handleEstimate}
        />
        {fee ? (
          <View style={styles.feeBox}>
            <Text style={styles.feeLabel}>Estimated fee</Text>
            <Text style={styles.feeValue}>{fee} wei</Text>
          </View>
        ) : null}
        <AppButton
          title={sending ? 'Sending...' : 'Confirm and send'}
          disabled={!online || sending || !fee}
          onPress={handleSend}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#d1d5db',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#111827',
    borderRadius: 12,
    color: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  feeBox: {
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  feeLabel: {
    color: '#9ca3af',
    marginBottom: 4,
  },
  feeValue: {
    color: '#fff',
    fontWeight: '600',
  },
});
