import React from 'react';
import { Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { CloudOff } from 'lucide-react-native';

import { makeStyles } from '@/theme/makeStyles';
import { useThemeTokens } from '@/theme/useAppTheme';

export function OfflineBanner() {
  const styles = useStyles();
  const theme = useThemeTokens();
  const online = useOnlineStatus();

  if (online) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <CloudOff size={16} color={theme.colors.onPrimary} />
      <Text style={styles.text}>
        You are offline. Balances may be stale and sending is disabled.
      </Text>
    </View>
  );
}

export function useOnlineStatus() {
  const [online, setOnline] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    });
    return unsubscribe;
  }, []);

  return online;
}

const useStyles = makeStyles(theme => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.error,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.base,
  },
  text: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.fontSize.sm,
    flex: 1,
  },
}));
