import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useAccount } from '@tetherto/wdk-react-native-core';
import { QRCode } from '@tetherto/wdk-uikit-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, ScreenContainer } from '@/components/ui';
import { appConfig } from '@/config/env';
import type { RootStackParamList } from '@/app/navigation';
import { copyWithTimeout } from '@/services/clipboard';
import { shortenAddress } from '@/services/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Receive'>;

export function ReceiveScreen(_props: Props) {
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
      <Text style={styles.help}>Share this address or QR code to receive funds on Sepolia.</Text>
      <View style={styles.qrWrap}>
        {address ? <QRCode value={address} size={220} /> : null}
      </View>
      <Text style={styles.address}>{isLoading ? 'Loading...' : address}</Text>
      <AppButton title={`Copy ${shortenAddress(address ?? '')}`} onPress={handleCopy} disabled={!address} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  help: {
    color: '#9ca3af',
    marginBottom: 20,
  },
  qrWrap: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  address: {
    color: '#d1d5db',
    fontSize: 13,
    marginBottom: 16,
  },
});
