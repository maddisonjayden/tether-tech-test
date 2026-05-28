import React from 'react';
import {
  RefreshControl,
  ScrollView,
  Text,
  View,
  type RefreshControlProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { makeStyles } from '@/theme/makeStyles';

type Props = {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps, typeof RefreshControl>;
  contentStyle?: ViewStyle;
};

const SAFE_EDGES = ['top', 'left', 'right'] as const;

export function ScreenContainer({
  children,
  title,
  subtitle,
  scroll = false,
  refreshControl,
  contentStyle,
}: Props) {
  const styles = useStyles();

  const header = title ? (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  ) : null;

  return (
    <SafeAreaView style={styles.container} edges={SAFE_EDGES}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.inner, contentStyle]}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}>
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, styles.inner, contentStyle]}>
          {header}
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const useStyles = makeStyles(theme => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: { flex: 1 },
  inner: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  header: { marginBottom: theme.spacing.lg },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xxxl,
    fontWeight: theme.typography.fontWeight.bold,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.base,
    marginTop: 4,
  },
}));
