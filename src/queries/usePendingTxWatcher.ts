import React from 'react';

import { appConfig } from '@/config/env';
import { usePendingTxStore } from '@/store/pendingTxStore';

type RpcReceipt = {
  status?: string;
  blockNumber?: string;
};

const POLL_INTERVAL_MS = 10_000;

async function fetchReceipt(hash: string): Promise<RpcReceipt | null> {
  for (const url of appConfig.rpcUrls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'eth_getTransactionReceipt',
          params: [hash],
        }),
      });
      if (!res.ok) {
        continue;
      }
      const json = (await res.json()) as { result?: RpcReceipt | null };
      if (json.result && json.result.blockNumber) {
        return json.result;
      }
      return null;
    } catch {
      // try the next RPC
    }
  }
  return null;
}

export function PendingTxWatcher(): null {
  React.useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const { pendingTxs, updatePendingTx } = usePendingTxStore.getState();
      const pendingHashes = pendingTxs
        .filter(tx => tx.status === 'pending')
        .map(tx => tx.hash);

      for (const hash of pendingHashes) {
        if (cancelled) return;
        const receipt = await fetchReceipt(hash);
        if (cancelled) return;
        if (receipt) {
          updatePendingTx(hash, receipt.status === '0x1' ? 'confirmed' : 'failed');
        }
      }
    };

    void check();
    const id = setInterval(check, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return null;
}
