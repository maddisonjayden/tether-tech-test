import { appConfig } from '@/config/env';
import {
  indexerTransfersResponseSchema,
  type IndexerTransfer,
} from '@/schemas/forms';

type FetchTransfersParams = {
  address: string;
  token?: string;
  blockchain?: string;
};

type RawTransfer = {
  transactionHash?: string;
  hash?: string;
  from: string;
  to: string;
  amount: string;
  token?: string;
  timestamp?: number;
  blockNumber?: number;
  direction?: 'in' | 'out';
};

function normalizeTransfer(raw: RawTransfer, walletAddress: string): IndexerTransfer {
  const hash = raw.transactionHash ?? raw.hash ?? '';
  const direction =
    raw.direction ??
    (raw.to.toLowerCase() === walletAddress.toLowerCase() ? 'in' : 'out');

  return {
    hash,
    from: raw.from,
    to: raw.to,
    amount: raw.amount,
    token: raw.token,
    timestamp: raw.timestamp,
    blockNumber: raw.blockNumber,
    direction,
  };
}

export async function fetchTokenTransfers({
  address,
  token = 'usdt',
  blockchain = 'ethereum',
}: FetchTransfersParams): Promise<IndexerTransfer[]> {
  const url = `${appConfig.indexerBaseUrl}/api/v1/${blockchain}/${token}/${address}/token-transfers`;
  const response = await fetch(url, {
    headers: {
      'x-api-key': appConfig.indexerApiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`Indexer request failed (${response.status})`);
  }

  const json = await response.json();
  const parsed = indexerTransfersResponseSchema.parse(json);
  const transfers = parsed.transfers ?? parsed.tokenTransfers ?? [];

  const normalized = transfers.map(item => normalizeTransfer(item, address));
  normalized.sort((a, b) => (b.blockNumber ?? 0) - (a.blockNumber ?? 0));
  return normalized;
}

export async function fetchEthTransfers(address: string): Promise<IndexerTransfer[]> {
  try {
    return await fetchTokenTransfers({ address, token: 'eth' });
  } catch {
    return [];
  }
}
