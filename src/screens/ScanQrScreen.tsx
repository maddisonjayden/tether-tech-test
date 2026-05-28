import React from 'react';
import { Text, View } from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '@/components/ScreenContainer';
import type { RootStackParamList } from '@/app/navigation';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type Props = NativeStackScreenProps<RootStackParamList, 'ScanQr'>;

export function ScanQrScreen({ navigation }: Props) {
  const styles = useStyles();
  const theme = useThemeTokens();
  return (
    <ScreenContainer title="Scan QR">
      <Text style={styles.help}>Point the camera at a wallet address QR code.</Text>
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
          laserColor={theme.colors.primary}
          frameColor={theme.colors.primary}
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
