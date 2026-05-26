import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type PendingTransaction = {
  hash: string;
  from: string;
  to: string;
  amount: string;
  symbol: string;
  createdAt: number;
  status: 'pending' | 'confirmed' | 'failed';
};

type PendingTxState = {
  pendingTxs: PendingTransaction[];
  addPendingTx: (tx: PendingTransaction) => void;
  updatePendingTx: (hash: string, status: PendingTransaction['status']) => void;
  removePendingTx: (hash: string) => void;
};

export const usePendingTxStore = create<PendingTxState>()(
  persist(
    set => ({
      pendingTxs: [],
      addPendingTx: tx =>
        set(state => ({
          pendingTxs: [tx, ...state.pendingTxs.filter(item => item.hash !== tx.hash)],
        })),
      updatePendingTx: (hash, status) =>
        set(state => ({
          pendingTxs: state.pendingTxs.map(item =>
            item.hash === hash ? { ...item, status } : item,
          ),
        })),
      removePendingTx: hash =>
        set(state => ({
          pendingTxs: state.pendingTxs.filter(item => item.hash !== hash),
        })),
    }),
    {
      name: 'pending-tx-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
