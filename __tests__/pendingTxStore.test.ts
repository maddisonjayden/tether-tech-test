jest.mock('@react-native-async-storage/async-storage', () => {
  const store: Record<string, string> = {};
  return {
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
      return Promise.resolve();
    }),
    getItem: jest.fn((key: string) => Promise.resolve(store[key] ?? null)),
    removeItem: jest.fn((key: string) => {
      delete store[key];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      for (const key of Object.keys(store)) {
        delete store[key];
      }
      return Promise.resolve();
    }),
  };
});

import { usePendingTxStore, type PendingTransaction } from '@/store/pendingTxStore';

const baseTx = (overrides: Partial<PendingTransaction> = {}): PendingTransaction => ({
  hash: '0xhash1',
  from: '0xfrom',
  to: '0xto',
  amount: '1',
  symbol: 'ETH',
  createdAt: 1,
  status: 'pending',
  ...overrides,
});

describe('pendingTxStore', () => {
  beforeEach(() => {
    usePendingTxStore.setState({ pendingTxs: [] });
  });

  it('adds new pending transactions to the front of the list', () => {
    const first = baseTx({ hash: '0x1', createdAt: 1 });
    const second = baseTx({ hash: '0x2', createdAt: 2 });

    usePendingTxStore.getState().addPendingTx(first);
    usePendingTxStore.getState().addPendingTx(second);

    expect(usePendingTxStore.getState().pendingTxs.map(tx => tx.hash)).toEqual(['0x2', '0x1']);
  });

  it('dedupes entries with the same hash when re-adding', () => {
    usePendingTxStore.getState().addPendingTx(baseTx({ hash: '0xdup', amount: '1' }));
    usePendingTxStore.getState().addPendingTx(baseTx({ hash: '0xdup', amount: '2' }));

    const txs = usePendingTxStore.getState().pendingTxs;
    expect(txs).toHaveLength(1);
    expect(txs[0].amount).toBe('2');
  });

  it('updates the status of a tx by hash', () => {
    usePendingTxStore.getState().addPendingTx(baseTx({ hash: '0xupd' }));
    usePendingTxStore.getState().updatePendingTx('0xupd', 'confirmed');

    expect(usePendingTxStore.getState().pendingTxs[0].status).toBe('confirmed');
  });

  it('does not throw when updating an unknown hash', () => {
    expect(() => usePendingTxStore.getState().updatePendingTx('0xmissing', 'failed')).not.toThrow();
    expect(usePendingTxStore.getState().pendingTxs).toEqual([]);
  });

  it('removes a tx by hash', () => {
    usePendingTxStore.getState().addPendingTx(baseTx({ hash: '0xkeep' }));
    usePendingTxStore.getState().addPendingTx(baseTx({ hash: '0xdrop' }));
    usePendingTxStore.getState().removePendingTx('0xdrop');

    const hashes = usePendingTxStore.getState().pendingTxs.map(tx => tx.hash);
    expect(hashes).toEqual(['0xkeep']);
  });
});
