import React from 'react';
import { Alert, Pressable, Switch, Text, View } from 'react-native';
import { useWalletManager } from '@tetherto/wdk-react-native-core';

import { AppButton } from '@/components/AppButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { appConfig } from '@/config/env';
import { useSettingsStore, type ThemeMode } from '@/store/settingsStore';
import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

const themeOptions: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export function SettingsScreen() {
  const styles = useStyles();
  const theme = useThemeTokens();
  const { lock } = useWalletManager();
  const themeMode = useSettingsStore(state => state.themeMode);
  const setThemeMode = useSettingsStore(state => state.setThemeMode);
  const biometricsEnabled = useSettingsStore(state => state.biometricsEnabled);
  const setBiometricsEnabled = useSettingsStore(state => state.setBiometricsEnabled);

  return (
    <ScreenContainer title="Settings">
      <Section title="Appearance">
        <View style={styles.segmented}>
          {themeOptions.map(option => {
            const active = themeMode === option.id;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                onPress={() => setThemeMode(option.id)}
                style={({ pressed }) => [
                  styles.segment,
                  active && styles.segmentActive,
                  pressed && !active && styles.segmentPressed,
                ]}>
                <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Security">
        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.switchTitle}>Biometric unlock</Text>
            <Text style={styles.switchSubtitle}>
              Require fingerprint or face to unlock the wallet.
            </Text>
          </View>
          <Switch
            value={biometricsEnabled}
            onValueChange={setBiometricsEnabled}
            trackColor={{ false: theme.colors.surfaceVariant, true: theme.colors.primary }}
            thumbColor={theme.colors.onPrimary}
          />
        </View>

        <AppButton
          title="Lock wallet"
          variant="danger"
          onPress={() => {
            lock();
            Alert.alert('Wallet locked');
          }}
        />
      </Section>

      <Section title="Network">
        <View style={styles.networkCard}>
          <Row label="Chain ID" value={String(appConfig.chainId)} />
          <Row label="Network" value="Sepolia (EVM)" />
          <Row
            label="Indexer"
            value={appConfig.indexerApiKey ? 'configured' : 'missing API key'}
            last
          />
        </View>
      </Section>
    </ScreenContainer>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const useStyles = makeStyles(theme => ({
  flex: { flex: 1 },
  section: { marginBottom: theme.spacing.lg },
  sectionTitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: theme.spacing.sm,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  segment: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  segmentActive: { backgroundColor: theme.colors.primary },
  segmentPressed: { opacity: 0.7 },
  segmentLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semiBold,
  },
  segmentLabelActive: { color: theme.colors.onPrimary },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.base,
    marginBottom: theme.spacing.base,
  },
  switchTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
  },
  switchSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginTop: 2,
  },
  networkCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
  },
  rowValue: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
  },
}));
