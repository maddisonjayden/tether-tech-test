export const queryKeys = {
  all: ['tether-wallet'] as const,
  transactions: (address: string, token: string) =>
    [...queryKeys.all, 'transactions', address, token] as const,
  feeEstimate: (address: string, to: string, amount: string, assetId: string) =>
    [...queryKeys.all, 'fee', address, to, amount, assetId] as const,
};
