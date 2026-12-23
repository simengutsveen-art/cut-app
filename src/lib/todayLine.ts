import type { PlanStatus } from './dates';
import { formatNumber } from './format';

/** Én setning i to toner: `strong` vises hvitt, `soft` dempet. */
export interface LinePart {
  strong: string;
  soft: string;
}

export interface TodayLineInput {
  status: PlanStatus['kind'];
  weeks: number;
  daysLeft: number;
  /** Økta i dag, eller null på en hviledag */
  sessionName: string | null;
  sessionState: 'planned' | 'active' | 'done';
  protein: number;
  proteinMin: number;
}

/** De to setningene øverst på «I dag»: hvor økta står, og protein eller dager igjen. */
export function todayLine(i: TodayLineInput): [LinePart, LinePart] {
  if (i.status === 'waiting' || i.status === 'before') {
    return [
      { strong: 'Planen', soft: 'venter.' },
      { strong: `${i.weeks} uker`, soft: 'er satt opp.' },
    ];
  }
  if (i.status === 'after') {
    return [
      { strong: `${i.weeks} uker`, soft: 'er gjort.' },
      { strong: 'Bra jobba.', soft: '' },
    ];
  }
  const stateText = { planned: 'venter.', active: 'er i gang.', done: 'er gjort.' };
  const first = i.sessionName
    ? { strong: i.sessionName, soft: stateText[i.sessionState] }
    : { strong: 'Hviledag', soft: 'i dag.' };
  const second =
    i.protein > 0
      ? { strong: `${formatNumber(i.protein)} av ${i.proteinMin} g`, soft: 'protein.' }
      : { strong: `${i.daysLeft} ${i.daysLeft === 1 ? 'dag' : 'dager'}`, soft: 'igjen.' };
  return [first, second];
}

/** Punkter til en linjegraf i en boks på width × height, med luft til streken. */
export function sparklinePoints(values: number[], width: number, height: number): string {
  if (values.length < 2) return '';
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const pad = 2;
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const t = range === 0 ? 0.5 : (v - min) / range;
      return `${x.toFixed(1)},${(height - pad - t * (height - 2 * pad)).toFixed(1)}`;
    })
    .join(' ');
}
