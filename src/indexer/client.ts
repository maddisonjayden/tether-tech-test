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

function normalizeTransfer(
  transfer: IndexerTransfer,
  walletAddress: string,
): IndexerTransfer {
  const direction =
    transfer.direction ??
    (transfer.to.toLowerCase() === walletAddress.toLowerCase() ? 'in' : 'out');

  return { ...transfer, direction };
}

export async function fetchTokenTransfers({
  address,
  token = 'usdt',
  blockchain = 'ethereum',
}: FetchTransfersParams): Promise<IndexerTransfer[]> {
  if (!appConfig.indexerApiKey) {
    return [];
  }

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

  return transfers.map(item => normalizeTransfer(item, address));
}

export async function fetchEthTransfers(address: string): Promise<IndexerTransfer[]> {
  try {
    return await fetchTokenTransfers({ address, token: 'eth' });
  } catch {
    return [];
  }
}
