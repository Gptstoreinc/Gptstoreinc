// Flat-fee model used across the demo: $2.99 + 2% of principal, no interest.
// Mirrors server/src/routes/applications.ts computeFee().
export function computeFee(amount: number): number {
  return Math.round((2.99 + amount * 0.02) * 100) / 100;
}

// Cost expressed as APR for the disclosure (TILA-style equal prominence).
export function equivalentApr(amount: number, days: number): number {
  if (amount <= 0 || days <= 0) return 0;
  return (computeFee(amount) / amount) * (365 / days) * 100;
}

export function money(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T12:00:00');
  return Math.max(1, Math.round((target.getTime() - Date.now()) / 86_400_000));
}
