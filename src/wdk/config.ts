import type { WdkConfigs } from '@tetherto/wdk-react-native-core';

import { appConfig } from '@/config/env';

export const wdkConfigs: WdkConfigs = {
  networks: {
    ethereum: {
      blockchain: 'ethereum',
      config: {
        chainId: appConfig.chainId,
        provider: appConfig.rpcUrls,
        retries: 2,
      },
    },
  },
};
