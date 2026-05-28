import { z } from 'zod';

/** Matches @tetherto/wdk-react-native-secure-storage identifier rules */
export const walletIdentifierPattern =
  /^[a-zA-Z0-9._+-]+(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})?$/;

export const seedPhraseSchema = z.object({
  phrase: z
    .string()
    .trim()
    .refine(value => {
      const words = value.split(/\s+/).filter(Boolean);
      return words.length === 12 || words.length === 24;
    }, 'Seed phrase must be 12 or 24 words'),
});

export const walletNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Wallet name is required')
    .max(32)
    .regex(
      walletIdentifierPattern,
      'Use letters, numbers, dots, dashes, underscores, or plus signs only (no spaces)',
    ),
});

export const sendFormSchema = z.object({
  to: z.string().trim().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address'),
  amount: z
    .string()
    .trim()
    .refine(value => Number(value) > 0, 'Amount must be greater than 0'),
});

export const indexerTransferSchema = z.object({
  transactionHash: z.string().optional(),
  hash: z.string().optional(),
  from: z.string(),
  to: z.string(),
  amount: z.string(),
  token: z.string().optional(),
  timestamp: z.number().optional(),
  blockNumber: z.number().optional(),
  blockchain: z.string().optional(),
  transferIndex: z.number().optional(),
  transactionIndex: z.number().optional(),
  logIndex: z.number().optional(),
  label: z.string().optional(),
  metadata: z.unknown().optional(),
  direction: z.enum(['in', 'out']).optional(),
});

export const indexerTransfersResponseSchema = z.object({
  transfers: z.array(indexerTransferSchema).optional(),
  tokenTransfers: z.array(indexerTransferSchema).optional(),
});

export type SeedPhraseForm = z.infer<typeof seedPhraseSchema>;
export type WalletNameForm = z.infer<typeof walletNameSchema>;
export type SendForm = z.infer<typeof sendFormSchema>;

export type IndexerTransfer = {
  hash: string;
  from: string;
  to: string;
  amount: string;
  token?: string;
  timestamp?: number;
  blockNumber?: number;
  direction?: 'in' | 'out';
};
