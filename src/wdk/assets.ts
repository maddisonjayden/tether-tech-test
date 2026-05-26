import { BaseAsset } from '@tetherto/wdk-react-native-core';

import { appConfig, USDT_SEPOLIA_ADDRESS } from '@/config/env';

export const ethAsset = new BaseAsset({
  id: 'eth-ethereum',
  network: appConfig.networkKey,
  symbol: 'ETH',
  name: 'Ethereum',
  decimals: 18,
  isNative: true,
});

export const usdtAsset = new BaseAsset({
  id: 'usdt-ethereum',
  network: appConfig.networkKey,
  symbol: 'USDT',
  name: 'Tether USD',
  decimals: 6,
  isNative: false,
  address: USDT_SEPOLIA_ADDRESS,
});

export const trackedAssets = [ethAsset, usdtAsset];
