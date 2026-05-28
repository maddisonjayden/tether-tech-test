import React from 'react';
import { Pressable, Text } from 'react-native';

import { makeStyles } from '@/theme/makeStyles';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type Props = {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
};

export function AppButton({
  title,
  subtitle,
  onPress,
  disabled,
  variant = 'primary',
}: Props) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text style={[styles.title, styles[`${variant}Text` as const]]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, styles[`${variant}Text` as const]]}>{subtitle}</Text>
      ) : null}
    </Pressable>
  );
}

const useStyles = makeStyles(theme => ({
  base: {
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.base + 2,
    marginBottom: theme.spacing.base,
  },
  primary: { backgroundColor: theme.colors.primary },
  secondary: { backgroundColor: theme.colors.surfaceVariant },
  danger: { backgroundColor: theme.colors.error },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  title: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semiBold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.typography.fontSize.xs,
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.8,
  },
  primaryText: { color: theme.colors.onPrimary },
  secondaryText: { color: theme.colors.text },
  dangerText: { color: theme.colors.onPrimary },
}));
