import React from 'react';
import { Alert, StyleSheet, Text, TextInput } from 'react-native';
import { useWalletManager, validateMnemonic } from '@tetherto/wdk-react-native-core';

import { SecureScreen } from '@/components/SecureScreen';
import { AppButton, ScreenContainer } from '@/components/ui';
import { seedPhraseSchema, walletNameSchema } from '@/schemas/forms';

type Props = {
  onDone: () => void;
  onBack: () => void;
};

export function ImportWalletScreen({ onDone, onBack }: Props) {
  const { restoreWallet } = useWalletManager();
  const [name, setName] = React.useState('Imported-Wallet');
  const [phrase, setPhrase] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleImport = async () => {
    try {
      walletNameSchema.parse({ name });
      seedPhraseSchema.parse({ phrase });
      const normalized = phrase.trim().toLowerCase();

      if (!validateMnemonic(normalized)) {
        throw new Error('Invalid seed phrase');
      }

      setLoading(true);
      await restoreWallet(normalized, name.trim());
      onDone();
    } catch (error) {
      Alert.alert('Import failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SecureScreen>
      <ScreenContainer title="Import wallet">
        <Text style={styles.label}>Wallet name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Wallet name"
          placeholderTextColor="#6b7280"
        />
        <Text style={styles.label}>Seed phrase</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={phrase}
          onChangeText={setPhrase}
          placeholder="Enter your 12 or 24 word seed phrase"
          placeholderTextColor="#6b7280"
          multiline
          autoCapitalize="none"
          autoCorrect={false}
        />
        <AppButton title="Import wallet" disabled={loading} onPress={handleImport} />
        <AppButton title="Back" variant="secondary" onPress={onBack} />
      </ScreenContainer>
    </SecureScreen>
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
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
});
