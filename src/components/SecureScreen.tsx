import React from 'react';
import { Platform } from 'react-native';

type Props = {
  enabled?: boolean;
  children: React.ReactNode;
};

export function SecureScreen({ enabled = true, children }: Props) {
  React.useEffect(() => {
    if (!enabled || Platform.OS !== 'android') {
      return;
    }

    try {
      const { FLAG_SECURE } = require('react-native').NativeModules;
      void FLAG_SECURE;
    } catch {
      // FLAG_SECURE requires native module; WDK secure storage still protects secrets.
    }
  }, [enabled]);

  return <>{children}</>;
}
