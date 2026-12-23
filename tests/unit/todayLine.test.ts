import { describe, expect, it } from 'vitest';
import { sparklinePoints, todayLine, type TodayLineInput } from '../../src/lib/todayLine';

const base: TodayLineInput = {
  status: 'active',
  weeks: 12,
  daysLeft: 12,
  sessionName: 'Pull',
  sessionState: 'planned',
  protein: 0,
  proteinMin: 170,
};
const text = (patch: Partial<TodayLineInput>) =>
  todayLine({ ...base, ...patch })
    .map((p) => `${p.strong} ${p.soft}`.trim())
    .join(' ');

describe('setningen øverst på «I dag»', () => {
  it('før noe er spist vises dager igjen', () => {
    expect(text({})).toBe('Pull venter. 12 dager igjen.');
    expect(text({ daysLeft: 1 })).toBe('Pull venter. 1 dag igjen.');
  });

  it('viser protein når noe er spist, og følger økta', () => {
    expect(text({ protein: 98 })).toBe('Pull venter. 98 av 170 g protein.');
    expect(text({ sessionState: 'active' })).toContain('Pull er i gang.');
    expect(text({ sessionState: 'done' })).toContain('Pull er gjort.');
  });

  it('hviledag, før start og etter planen', () => {
    expect(text({ sessionName: null })).toContain('Hviledag i dag.');
    expect(text({ status: 'waiting', weeks: 16 })).toBe('Planen venter. 16 uker er satt opp.');
    expect(text({ status: 'after' })).toBe('12 uker er gjort. Bra jobba.');
  });
});

describe('sparklinePoints', () => {
  it('trenger minst to verdier og holder seg i boksen', () => {
    expect(sparklinePoints([80], 100, 30)).toBe('');
    expect(sparklinePoints([80, 79], 100, 30)).toBe('0.0,2.0 100.0,28.0');
    expect(sparklinePoints([80, 80], 100, 30)).toBe('0.0,15.0 100.0,15.0');
  });
});
