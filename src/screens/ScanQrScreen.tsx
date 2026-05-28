import React from 'react';
import { Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import type { RootStackParamList } from '@/app/navigation';
import { makeStyles } from '@/theme/makeStyles';

type Props = NativeStackScreenProps<RootStackParamList, 'ScanQr'>;

export function ScanQrScreen({ navigation }: Props) {
  const styles = useStyles();
  const [permission, requestPermission] = useCameraPermissions();
  const handledRef = React.useRef(false);

  if (!permission) {
    return (
      <ScreenContainer title="Scan QR">
        <Text style={styles.help}>Checking camera permissions…</Text>
      </ScreenContainer>
    );
  }

  if (!permission.granted) {
    return (
      <ScreenContainer title="Scan QR">
        <Text style={styles.help}>
          Camera access is needed to scan a wallet address QR code.
        </Text>
        <AppButton title="Grant camera access" onPress={requestPermission} />
        <AppButton title="Back" variant="secondary" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title="Scan QR">
      <Text style={styles.help}>Point the camera at a wallet address QR code.</Text>
      <View style={styles.cameraWrap}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            if (handledRef.current) {
              return;
            }
            if (data?.startsWith('0x') && data.length === 42) {
              handledRef.current = true;
              navigation.navigate('Send', { to: data });
            }
          }}
        />
      </View>
    </ScreenContainer>
  );
}

const useStyles = makeStyles(theme => ({
  help: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.md,
  },
  cameraWrap: {
    flex: 1,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  camera: { flex: 1 },
}));
