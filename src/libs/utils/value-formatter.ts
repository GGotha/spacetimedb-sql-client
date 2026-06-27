export function formatTimestampMicros(micros: bigint): string {
  return new Date(Number(micros / 1000n)).toISOString();
}

export function formatIdentity(hex: string): string {
  if (hex.length > 12) return `${hex.slice(0, 6)}…${hex.slice(-4)}`;
  return hex;
}
