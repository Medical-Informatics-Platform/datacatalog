import { accessTier, groupByTier, TIERS } from './federation-tier';
import { Federation } from '../interfaces/federations.interface';

const fed = (code: string): Federation => ({
  code,
  title: code,
  url: '',
  description: '',
  dataModelIds: [],
  institutions: 0,
  records: 0,
});

describe('federation-tier', () => {
  it('orders tiers public, fair, then restricted', () => {
    expect(TIERS.map((t) => t.tier)).toEqual(['mip-public', 'fair', 'restricted']);
  });

  it('classifies known public codes case-insensitively', () => {
    expect(accessTier('public')).toBe('mip-public');
    expect(accessTier('PUBLIC')).toBe('mip-public');
    expect(accessTier('Public')).toBe('mip-public');
  });

  it('classifies fair codes and defaults everything else to restricted', () => {
    expect(accessTier('fair')).toBe('fair');
    expect(accessTier('FAIR')).toBe('fair');
    expect(accessTier('dementia')).toBe('restricted');
    expect(accessTier(undefined)).toBe('restricted');
    expect(accessTier('')).toBe('restricted');
  });

  it('groups federations into each tier, preserving order within a tier', () => {
    const groups = groupByTier([fed('public'), fed('dementia'), fed('fair'), fed('cardio')]);
    expect(groups['mip-public'].map((f) => f.code)).toEqual(['public']);
    expect(groups.fair.map((f) => f.code)).toEqual(['fair']);
    expect(groups.restricted.map((f) => f.code)).toEqual(['dementia', 'cardio']);
  });
});