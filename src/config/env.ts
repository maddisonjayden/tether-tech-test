import Config from 'react-native-config';

function requireEnv(name: string): string {
  const value = Config[name];
  if (value === undefined || value === null || value === '') {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Copy .env.example to .env and fill in the values, then rebuild the app.`,
    );
  }
  return value;
}

function requireEnvNumber(name: string): number {
  const raw = requireEnv(name);
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new Error(
      `Environment variable ${name} must be a number, got "${raw}".`,
    );
  }
  return parsed;
}

function parseRpcUrls(name: string): string[] {
  const raw = requireEnv(name);
  const urls = raw
    .split(',')
    .map(url => url.trim())
    .filter(Boolean);
  if (urls.length === 0) {
    throw new Error(`Environment variable ${name} must contain at least one URL.`);
  }
  return urls;
}

export const appConfig = {
  chainId: requireEnvNumber('CHAIN_ID'),
  explorerUrl: requireEnv('EXPLORER_URL'),
  indexerBaseUrl: requireEnv('WDK_INDEXER_BASE_URL'),
  indexerApiKey: requireEnv('WDK_INDEXER_API_KEY'),
  rpcUrls: parseRpcUrls('RPC_URLS'),
  networkKey: 'ethereum' as const,
  accountIndex: 0,
};

export const USDT_SEPOLIA_ADDRESS =
  '0xaA8E23Fb1079EA71e0a56F48a2aA51851D8433D0';
