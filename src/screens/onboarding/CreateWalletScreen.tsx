import React from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { SecureScreen } from '@/components/SecureScreen';
import { AppButton, ScreenContainer } from '@/components/ui';
import { walletNameSchema } from '@/schemas/forms';

type Props = {
  onDone: () => void;
  onBack: () => void;
};

export function CreateWalletScreen({ onDone, onBack }: Props) {
  const { restoreWallet, generateMnemonic } = useWalletManager();
  const [name, setName] = React.useState('My Wallet');
  const [mnemonic, setMnemonic] = React.useState<string | null>(null);
  const [confirmed, setConfirmed] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleGenerate = async () => {
    const phrase = await generateMnemonic(12);
    setMnemonic(phrase);
    setConfirmed(false);
  };

  React.useEffect(() => {
    void handleGenerate();
  }, []);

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
      <ScreenContainer title="Backup seed phrase">
        <Text style={styles.help}>Write these words down and store them safely. Never share them.</Text>
        <View style={styles.phraseBox}>
          <Text style={styles.phrase}>{mnemonic ?? 'Generating...'}</Text>
        </View>
        <AppButton
          title={confirmed ? 'Seed phrase saved' : 'I have saved my seed phrase'}
          variant={confirmed ? 'secondary' : 'primary'}
          onPress={() => setConfirmed(true)}
        />
        <AppButton
          title="Create wallet"
          disabled={!confirmed || loading}
          onPress={handleCreate}
        />
        <AppButton title="Back" variant="secondary" onPress={onBack} />
        <TextInput
          style={styles.hiddenInput}
          value={name}
          onChangeText={setName}
          accessibilityLabel="Wallet name"
        />
      </ScreenContainer>
    </SecureScreen>
  );
}

const styles = StyleSheet.create({
  help: {
    color: '#9ca3af',
    marginBottom: 16,
  },
  phraseBox: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  phrase: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
  },
  hiddenInput: {
    display: 'none',
  },
});
