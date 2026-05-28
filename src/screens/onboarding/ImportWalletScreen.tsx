import React from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { useWalletManager, validateMnemonic } from '@tetherto/wdk-react-native-core';
import { SeedPhrase } from '@tetherto/wdk-uikit-react-native';

import { SecureScreen } from '@/components/SecureScreen';
import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { seedPhraseSchema, walletNameSchema } from '@/schemas/forms';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

type Props = {
  onDone: () => void;
  onBack: () => void;
};

const EMPTY_WORDS = Array.from({ length: 12 }, () => '');

export function ImportWalletScreen({ onDone, onBack }: Props) {
  const styles = useStyles();
  const theme = useThemeTokens();
  const { restoreWallet } = useWalletManager();
  const [name, setName] = React.useState('Imported-Wallet');
  const [words, setWords] = React.useState<string[]>(EMPTY_WORDS);
  const [loading, setLoading] = React.useState(false);

  const phrase = React.useMemo(
    () =>
      words
        .map(word => word.trim().toLowerCase())
        .filter(Boolean)
        .join(' '),
    [words],
  );

  const handleWordChange = (index: number, word: string) => {
    setWords(prev => {
      const next = [...prev];
      next[index] = word;
      return next;
    });
  };

  const handleImport = async () => {
    try {
      walletNameSchema.parse({ name });
      seedPhraseSchema.parse({ phrase });

      if (!validateMnemonic(phrase)) {
        throw new Error('Invalid seed phrase');
      }

      setLoading(true);
      await restoreWallet(phrase, name.trim());
      onDone();
    } catch (error) {
      Alert.alert('Import failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SecureScreen>
      <ScreenContainer
        title="Import wallet"
        subtitle="Enter your 12-word seed phrase to restore an existing wallet.">
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Wallet name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Wallet name"
            placeholderTextColor={theme.colors.textDisabled}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Seed phrase</Text>
          <View style={styles.seedWrap}>
            <SeedPhrase words={words} editable onWordChange={handleWordChange} />
          </View>

          <AppButton title="Import wallet" disabled={loading} onPress={handleImport} />
          <AppButton title="Back" variant="secondary" onPress={onBack} />
        </ScrollView>
      </ScreenContainer>
    </SecureScreen>
  );
}

const useStyles = makeStyles(theme => ({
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
  seedWrap: { marginBottom: theme.spacing.md },
}));
