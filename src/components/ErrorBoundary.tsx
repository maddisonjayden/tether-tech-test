import React from 'react';
import { Text, View } from 'react-native';

import { makeStyles } from '@/theme/makeStyles';

type Props = {
  children: React.ReactNode;
};

type State = {
  error: Error | null;
};

function ErrorView({ message }: { message: string }) {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return <ErrorView message={this.state.error.message} />;
    }

    return this.props.children;
  }
}

const useStyles = makeStyles(theme => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    marginBottom: theme.spacing.sm,
  },
  message: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
}));
