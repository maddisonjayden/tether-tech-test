import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '@/components/ui';
import type { RootStackParamList } from '@/app/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ScanQr'>;

export function ScanQrScreen({ navigation }: Props) {
  return (
    <ScreenContainer title="Scan QR">
      <View style={styles.cameraWrap}>
        <Camera
          style={styles.camera}
          cameraType={CameraType.Back}
          scanBarcode
          onReadCode={event => {
            const value = event.nativeEvent.codeStringValue;
            if (value?.startsWith('0x') && value.length === 42) {
              navigation.navigate('Send', { to: value });
            }
          }}
          showFrame
          laserColor="#009393"
          frameColor="#009393"
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cameraWrap: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
});
