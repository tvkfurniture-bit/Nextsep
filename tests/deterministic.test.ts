import { describe, expect, it } from 'vitest';
import {
  ALL_PILLARS,
  calculateDeterministicTotals,
  classifyProspectQuadrant,
  EVIDENCE_TIER_META,
  extractYouTubeVideoId,
} from '../src/config/constants';

describe('Deterministic Proposal & Invoice Financial Math', () => {
  it('computes subtotal, discount, tax, and total accurately to 2 decimals', () => {
    const res = calculateDeterministicTotals(
      [
        { description: 'Business Growth Audit', quantity: 1, unit_price: 750 },
        { description: 'Customised Blueprint', quantity: 2, unit_price: 900.255 },
      ],
      150.5,
      10
    );

    // 750 + round2(2 * 900.255 = 1800.51) = 2550.51
    expect(res.subtotal).toBe(2550.51);
    expect(res.discount_amount).toBe(150.5);
    // taxable = 2550.51 - 150.50 = 2400.01; 10% tax = 240.001 -> 240.00
    expect(res.tax_amount).toBe(240);
    expect(res.total_amount).toBe(2640.01);
  });

  it('rejects negative unit prices, zero quantities, and excessive discounts', () => {
    expect(() =>
      calculateDeterministicTotals([{ description: 'Bad Qty', quantity: 0, unit_price: 100 }], 0, 0)
    ).toThrow();

    expect(() =>
      calculateDeterministicTotals([{ description: 'Neg Price', quantity: 1, unit_price: -10 }], 0, 0)
    ).toThrow();

    expect(() =>
      calculateDeterministicTotals([{ description: 'Over Disc', quantity: 1, unit_price: 100 }], 120, 0)
    ).toThrow();

    expect(() =>
      calculateDeterministicTotals([{ description: 'Bad Tax', quantity: 1, unit_price: 100 }], 0, 120)
    ).toThrow();
  });
});

describe('2x2 Prospect Prioritisation Quadrant Classification', () => {
  it('classifies boundary and core quadrants deterministically', () => {
    expect(classifyProspectQuadrant(60, 65).key).toBe('READY_TO_PITCH');
    expect(classifyProspectQuadrant(88, 92).key).toBe('READY_TO_PITCH');
    expect(classifyProspectQuadrant(60, 64).key).toBe('VALIDATE_FIRST');
    expect(classifyProspectQuadrant(85, 30).key).toBe('VALIDATE_FIRST');
    expect(classifyProspectQuadrant(59, 65).key).toBe('NURTURE');
    expect(classifyProspectQuadrant(40, 40).key).toBe('DEPRIORITISE');
  });
});

describe('YouTube Video ID Extraction & Validation', () => {
  it('extracts valid 11-character YouTube IDs across supported URL formats', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ');
    expect(extractYouTubeVideoId('https://youtu.be/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ');
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ');
    expect(extractYouTubeVideoId('https://www.youtube.com/shorts/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ');
    expect(extractYouTubeVideoId('aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ');
  });

  it('rejects malformed URLs and unsafe payloads', () => {
    expect(extractYouTubeVideoId('javascript:alert(1)')).toBeNull();
    expect(extractYouTubeVideoId('https://evil.example.com/watch?v=123')).toBeNull();
    expect(extractYouTubeVideoId('')).toBeNull();
  });
});

describe('Domain Structural Invariants', () => {
  it('defines all 8 required opportunity pillars and 4 evidence tiers', () => {
    expect(ALL_PILLARS).toHaveLength(8);
    expect(ALL_PILLARS).toEqual([
      'CUSTOMER_ACQUISITION',
      'B2B_SALES',
      'LEAD_GENERATION',
      'DIGITAL_PRESENCE',
      'CUSTOMER_RETENTION',
      'WORKFLOW_AUTOMATION',
      'OPERATIONAL_EFFICIENCY',
      'REVENUE_DIVERSIFICATION',
    ]);
    expect(Object.keys(EVIDENCE_TIER_META)).toEqual([
      'VERIFIED',
      'OBSERVATION',
      'AI_ANALYSIS',
      'ASSUMPTION',
    ]);
  });
});
