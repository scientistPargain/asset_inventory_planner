export function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function yearsBetween(fromIso: string, toDate: Date): number {
  const from = new Date(fromIso);
  const ms = toDate.getTime() - from.getTime();
  return Math.max(0, ms / (365.25 * 24 * 60 * 60 * 1000));
}

export function monthsBetween(fromIso: string, toDate: Date): number {
  return yearsBetween(fromIso, toDate) * 12;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
