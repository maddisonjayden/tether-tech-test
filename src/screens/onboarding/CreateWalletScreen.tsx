import React from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';
import { SeedPhrase } from '@tetherto/wdk-uikit-react-native';

import { SecureScreen } from '@/components/SecureScreen';
import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { walletNameSchema } from '@/schemas/forms';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type Props = {
  onDone: () => void;
  onBack: () => void;
};

export function CreateWalletScreen({ onDone, onBack }: Props) {
  const styles = useStyles();
  const theme = useThemeTokens();
  const { restoreWallet, generateMnemonic } = useWalletManager();
  const [name, setName] = React.useState('My-Wallet');
  const [mnemonic, setMnemonic] = React.useState<string | null>(null);
  const [confirmed, setConfirmed] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleGenerate = React.useCallback(async () => {
    const phrase = await generateMnemonic(12);
    setMnemonic(phrase);
    setConfirmed(false);
  }, [generateMnemonic]);

  React.useEffect(() => {
    void handleGenerate();
  }, [handleGenerate]);

  const words = React.useMemo(() => {
    if (!mnemonic) {
      return [];
    }
    return mnemonic.trim().split(/\s+/);
  }, [mnemonic]);

  const handleCreate = async () => {
    try {
      walletNameSchema.parse({ name });
      if (!mnemonic) {
        return;
      }
      setLoading(true);
      await restoreWallet(mnemonic, name.trim());
      onDone();
    } catch (error) {
      Alert.alert('Could not create wallet', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SecureScreen>
      <ScreenContainer
        title="Backup seed phrase"
        subtitle="Write these words down and store them safely. Never share them.">
        <View style={styles.seedWrap}>
          <SeedPhrase words={words.length ? words : Array(12).fill('')} isLoading={!mnemonic} />
        </View>

        <AppButton
          title={confirmed ? 'Seed phrase saved' : 'I have saved my seed phrase'}
          variant={confirmed ? 'secondary' : 'primary'}
          onPress={() => setConfirmed(true)}
        />

        <Text style={styles.label}>Wallet name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="My-Wallet"
          placeholderTextColor={theme.colors.textDisabled}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <AppButton title="Create wallet" disabled={!confirmed || loading} onPress={handleCreate} />
        <AppButton title="Back" variant="secondary" onPress={onBack} />
      </ScreenContainer>
    </SecureScreen>
  );
}

const useStyles = makeStyles(theme => ({
  seedWrap: { marginBottom: theme.spacing.lg },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.sm,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.base,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
}));
