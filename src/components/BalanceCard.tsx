import React from 'react';
import { Text, View } from 'react-native';

import { makeStyles } from '@/theme/makeStyles';

type Props = {
  label: string;
  value: string;
  loading?: boolean;
};

export function BalanceCard({ label, value, loading }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{loading ? '…' : value}</Text>
    </View>
  );
}

const useStyles = makeStyles(theme => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.sm,
  },
  value: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xxl,
    fontWeight: theme.typography.fontWeight.bold,
  },
}));
