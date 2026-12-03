import { Federation } from '../interfaces/federations.interface';

/** Access tiers, ordered from easiest to hardest to access. */
export type AccessTier = 'mip-public' | 'fair' | 'restricted';

/**
 * Federation codes that belong to each tier. Anything not listed falls back to
 * `restricted`. Edit these sets to re-classify a federation; no backend change
 * is needed. Codes are compared case-insensitively.
 */
const MIP_PUBLIC_CODES = new Set(['public']);
const FAIR_CODES = new Set(['fair']);

export interface TierMeta {
  tier: AccessTier;
  title: string;
  intro: string;
}

/** Sections in display order: public first, then fair, then the restricted rest. */
export const TIERS: readonly TierMeta[] = [
  { tier: 'mip-public', title: 'Public', intro: 'Open, easy-to-access data. Requires only an EBRAINS account.' },
  { tier: 'fair', title: 'FAIR', intro: 'Datasets that are easier to access, with light registration.' },
  { tier: 'restricted', title: 'Restricted', intro: 'Harder-to-access data that needs approval or credentials.' },
];

export function accessTier(code: string | undefined | null): AccessTier {
  const c = (code ?? '').trim().toLowerCase();
  if (MIP_PUBLIC_CODES.has(c)) return 'mip-public';
  if (FAIR_CODES.has(c)) return 'fair';
  return 'restricted';
}

/** Group federations by tier, preserving input order within each tier. */
export function groupByTier<T extends Federation>(federations: readonly T[]): Record<AccessTier, T[]> {
  const groups: Record<AccessTier, T[]> = { 'mip-public': [], fair: [], restricted: [] };
  for (const f of federations) groups[accessTier(f.code)].push(f);
  return groups;
}