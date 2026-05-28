export function shortenAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 2) {
    return address;
  }
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatTokenAmount(
  raw: string | null | undefined,
  decimals: number,
  maxFractionDigits?: number,
): string {
  if (!raw) {
    return '0';
  }

  const value = BigInt(raw);
  const divisor = 10n ** BigInt(decimals);
  const whole = value / divisor;
  const fraction = value % divisor;
  let fractionStr = fraction.toString().padStart(decimals, '0');

  if (typeof maxFractionDigits === 'number' && maxFractionDigits >= 0) {
    fractionStr = fractionStr.slice(0, maxFractionDigits);
  }

  fractionStr = fractionStr.replace(/0+$/, '');

  return fractionStr ? `${whole}.${fractionStr}` : whole.toString();
}

export function parseTokenAmount(input: string, decimals: number): string {
  const [whole = '0', fraction = ''] = input.split('.');
  const paddedFraction = fraction.padEnd(decimals, '0').slice(0, decimals);
  const normalized = `${whole}${paddedFraction}`.replace(/^0+/, '') || '0';
  return normalized;
}

export function buildExplorerTxUrl(baseUrl: string, hash: string): string {
  return `${baseUrl.replace(/\/$/, '')}/tx/${hash}`;
}

export function buildExplorerAddressUrl(baseUrl: string, address: string): string {
  return `${baseUrl.replace(/\/$/, '')}/address/${address}`;
}
