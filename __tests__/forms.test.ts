import {
  indexerTransferSchema,
  sendFormSchema,
  seedPhraseSchema,
  walletNameSchema,
} from '@/schemas/forms';

describe('walletNameSchema', () => {
  it('accepts standard identifiers', () => {
    expect(walletNameSchema.safeParse({ name: 'My-Wallet' }).success).toBe(true);
    expect(walletNameSchema.safeParse({ name: 'jayden_1' }).success).toBe(true);
    expect(walletNameSchema.safeParse({ name: 'user@example.com' }).success).toBe(true);
  });

  it('trims surrounding whitespace before validating', () => {
    const result = walletNameSchema.safeParse({ name: '  hello  ' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('hello');
    }
  });

  it('rejects empty, oversized, and spaced names', () => {
    expect(walletNameSchema.safeParse({ name: '' }).success).toBe(false);
    expect(walletNameSchema.safeParse({ name: 'a'.repeat(33) }).success).toBe(false);
    expect(walletNameSchema.safeParse({ name: 'has space' }).success).toBe(false);
    expect(walletNameSchema.safeParse({ name: 'bad/char' }).success).toBe(false);
  });
});

describe('seedPhraseSchema', () => {
  const make = (words: number) => Array.from({ length: words }, () => 'abandon').join(' ');

  it('accepts 12 or 24 word phrases regardless of whitespace', () => {
    expect(seedPhraseSchema.safeParse({ phrase: make(12) }).success).toBe(true);
    expect(seedPhraseSchema.safeParse({ phrase: make(24) }).success).toBe(true);
    expect(seedPhraseSchema.safeParse({ phrase: `  ${make(12)}  ` }).success).toBe(true);
  });

  it('rejects other word counts', () => {
    expect(seedPhraseSchema.safeParse({ phrase: make(11) }).success).toBe(false);
    expect(seedPhraseSchema.safeParse({ phrase: make(15) }).success).toBe(false);
    expect(seedPhraseSchema.safeParse({ phrase: '' }).success).toBe(false);
  });
});

describe('sendFormSchema', () => {
  const validAddress = '0x' + 'a'.repeat(40);

  it('accepts a valid address and positive amount', () => {
    expect(sendFormSchema.safeParse({ to: validAddress, amount: '0.1' }).success).toBe(true);
  });

  it('rejects malformed addresses', () => {
    expect(sendFormSchema.safeParse({ to: '0x123', amount: '1' }).success).toBe(false);
    expect(sendFormSchema.safeParse({ to: 'not-an-address', amount: '1' }).success).toBe(false);
  });

  it('rejects non-positive amounts', () => {
    expect(sendFormSchema.safeParse({ to: validAddress, amount: '0' }).success).toBe(false);
    expect(sendFormSchema.safeParse({ to: validAddress, amount: '-1' }).success).toBe(false);
    expect(sendFormSchema.safeParse({ to: validAddress, amount: 'abc' }).success).toBe(false);
  });
});

describe('indexerTransferSchema', () => {
  it('accepts the WDK indexer transfer shape with transactionHash', () => {
    const result = indexerTransferSchema.safeParse({
      transactionHash: '0xabc',
      from: '0xaaa',
      to: '0xbbb',
      amount: '10.013067',
      token: 'usdt',
      blockchain: 'ethereum',
      blockNumber: 25195676,
      timestamp: 1779993347000,
      transferIndex: 2,
      transactionIndex: 16,
      logIndex: 238,
      label: 'transaction',
      metadata: null,
    });
    expect(result.success).toBe(true);
  });

  it('also accepts the legacy hash field for backwards compatibility', () => {
    const result = indexerTransferSchema.safeParse({
      hash: '0xabc',
      from: '0xaaa',
      to: '0xbbb',
      amount: '1',
    });
    expect(result.success).toBe(true);
  });

  it('rejects unknown direction values', () => {
    const result = indexerTransferSchema.safeParse({
      transactionHash: '0xabc',
      from: '0xaaa',
      to: '0xbbb',
      amount: '1',
      direction: 'sideways',
    });
    expect(result.success).toBe(false);
  });
});
