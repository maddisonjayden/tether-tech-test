import Config from 'react-native-config';

function parseRpcUrls(value: string | undefined): string[] {
  if (!value) {
    return [
      'https://ethereum-sepolia-rpc.publicnode.com',
      'https://sepolia.gateway.tenderly.co',
      'https://eth-sepolia.public.blastapi.io',
      'https://rpc.sepolia.ethpandaops.io',
    ];
  }
  return value.split(',').map(url => url.trim()).filter(Boolean);
}

export const appConfig = {
  chainId: Number(Config.CHAIN_ID ?? 11155111),
  explorerUrl: Config.EXPLORER_URL ?? 'https://sepolia.etherscan.io',
  indexerBaseUrl: Config.WDK_INDEXER_BASE_URL ?? 'https://wdk-api.tether.io',
  indexerApiKey: Config.WDK_INDEXER_API_KEY ?? '',
  rpcUrls: parseRpcUrls(Config.RPC_URLS),
  networkKey: 'ethereum' as const,
  accountIndex: 0,
};

export const USDT_SEPOLIA_ADDRESS =
  '0xaA8E23Fb1079EA71e0a56F48a2aA51851D8433D0';
