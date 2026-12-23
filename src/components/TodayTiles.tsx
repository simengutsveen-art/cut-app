import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useDoneWorkoutDates } from '../hooks/useDoneWorkoutDates';
import type { DayPlan } from '../hooks/useDayPlan';
import { dayLabel, planProgress, WEEKDAY_LETTERS } from '../lib/calendar';
import { cx } from '../lib/cx';
import { formatDate, isoWeekday, planStatusFor, weekDates } from '../lib/dates';
import { formatNumber } from '../lib/format';
import type { IntakeStatus } from '../lib/nutrition';
import { dayPlanFor, phaseForWeek, prescriptionForWeek } from '../lib/prescription';
import { sparklinePoints } from '../lib/todayLine';
import { useAppData } from '../state/appData';
import { IconChevronRight } from './icons';
import { Ring } from './Ring';
import { Badge } from './ui';

/** Overskriften i et kort på «I dag». Med `to` er hele linja en lenke på 44 px. */
export function TileHead({ title, right, to }: { title: string; right?: ReactNode; to?: string }) {
  const content = (
    <>
      <h2 className="flex-1 text-[14px] font-medium">{title}</h2>
      {right}
      {to && <IconChevronRight size={16} className="shrink-0 text-muted" />}
    </>
  );
  return to ? (
    <Link to={to} className="-my-2.5 flex min-h-11 items-center gap-1.5">
      {content}
    </Link>
  ) : (
    <div className="flex items-center gap-1.5">{content}</div>
  );
}

/** Ring med dagen i planen. Åpner kalenderen. */
export function PlanTile({ today }: { today: string }) {
  const { settings, plan } = useAppData();
  const status = planStatusFor(settings, today);
  const progress = planProgress(settings.startDate, settings.weeks, today, !!settings.planStarted);
  const phase = phaseForWeek(plan.phases, status.week);
  return (
    <section className="surface rounded-[18px]" aria-label="Fremdrift i planen">
      <Link
        to="/fremgang/kalender"
        className="pressable flex h-full flex-col items-center justify-between gap-2 p-3"
      >
        <span className="flex w-full items-center justify-between gap-1 text-[14px] font-medium">
          Planen
          {phase && <Badge className="text-[11px]">{phase.name}</Badge>}
        </span>
        <Ring
          value={progress.dayNumber}
          max={progress.totalDays}
          label="Dager fullført i planen"
          size={96}
          stroke={5}
        >
          <span className="sr-only">Dag </span>
          <span className="num text-[36px] leading-none font-light">{progress.dayNumber}</span>
          <span className="mt-0.5 text-[12px] text-muted">av {progress.totalDays}</span>
        </Ring>
        <span className="text-center text-[12px] text-muted">
          {progress.finished
            ? 'Planen er ferdig'
            : `${formatNumber(progress.daysLeft)} ${progress.daysLeft === 1 ? 'dag' : 'dager'} igjen`}
          <span className="block text-[11px]">Ferdig {formatDate(progress.endDate)}</span>
        </span>
      </Link>
    </section>
  );
}

const BAR_MAX = 70;

/** Søyler med planlagte sett per dag i uka: hvit = økt gjort, oransje = i dag. */
export function WeekTile({ today }: { today: string }) {
  const { settings, plan, sessionsById } = useAppData();
  const done = useDoneWorkoutDates();
  const { week } = planStatusFor(settings, today);
  const days = weekDates(week, settings.startDate).map((date) => {
    const dp = dayPlanFor(settings, isoWeekday(date));
    const session = dp.kind === 'session' ? sessionsById.get(dp.sessionId) : undefined;
    const sets = session
      ? prescriptionForWeek(session, plan.phases, week).reduce((n, p) => n + p.sets, 0)
      : 0;
    return { date, sets, planned: !!session, isDone: done.has(date) };
  });
  const max = Math.max(1, ...days.map((d) => d.sets));
  return (
    <section
      className="surface flex flex-col justify-between gap-2 rounded-[18px] p-3"
      aria-label="Ukas sett"
    >
      <div className="flex items-center justify-between gap-1 text-[14px] font-medium">
        Ukas sett
        <Badge className="num text-[11px]">{days.reduce((n, d) => n + d.sets, 0)}</Badge>
      </div>
      <ol className="flex items-end gap-1">
        {days.map(({ date, sets, planned, isDone }) => (
          <li key={date} className="flex-1 text-center">
            <span
              aria-hidden="true"
              className={cx(
                'block rounded-[5px]',
                isDone ? 'bg-accent' : date === today ? 'bg-glow' : 'bg-surface-3',
              )}
              style={{ height: Math.max(3, (sets / max) * BAR_MAX) }}
            />
            <span
              aria-hidden="true"
              className={cx('mt-1 block text-[11px]', date === today ? 'font-bold' : 'text-muted')}
            >
              {WEEKDAY_LETTERS[isoWeekday(date) - 1]}
            </span>
            <span className="sr-only">
              {dayLabel(date, today, planned, isDone)}, {sets} sett
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const STATUS: Record<IntakeStatus, { text: string | null; className: string }> = {
  ok: { text: 'I rute', className: 'text-good' },
  under: { text: 'Under målet', className: 'text-warn' },
  over: { text: 'Over målet', className: 'text-bad' },
  remaining: { text: null, className: 'text-muted' },
};

/** Kcal i midten, og én ring og én linje for hvert av protein, karbo og fett. */
export function MacroSummary({ day }: { day: DayPlan }) {
  const { settings } = useAppData();
  const { eaten } = day;
  const target = settings.currentKcalTarget;
  const status = STATUS[day.kcal];
  const macros = [
    {
      label: 'Protein',
      value: eaten.protein,
      max: settings.proteinTargetG[0],
      color: 'var(--c-glow)',
      r: 46,
    },
    {
      label: 'Karbo',
      value: eaten.carbs,
      max: settings.carbTargetG[0],
      color: 'var(--c-carbs)',
      r: 38.5,
    },
    { label: 'Fett', value: eaten.fat, max: settings.fatTargetG[0], color: 'var(--c-fat)', r: 31 },
  ].map((m) => ({ ...m, pct: m.max > 0 ? Math.min(100, (m.value / m.max) * 100) : 0 }));
  return (
    <div className="flex items-center gap-3.5">
      <div className="flex shrink-0 flex-col items-center gap-1.5">
        <div
          role="meter"
          aria-label="Kcal"
          aria-valuenow={Math.round(eaten.kcal)}
          aria-valuemin={0}
          aria-valuemax={target}
          className="relative h-[104px] w-[104px]"
        >
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            {macros.map((m) => (
              <g key={m.label} fill="none" strokeWidth={5}>
                <circle cx={50} cy={50} r={m.r} stroke="var(--c-surface-3)" />
                {m.pct > 0 && (
                  <circle
                    cx={50}
                    cy={50}
                    r={m.r}
                    stroke={m.color}
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={`${m.pct} 100`}
                    style={{ transition: 'stroke-dasharray 600ms var(--ease-out)' }}
                  />
                )}
              </g>
            ))}
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="num text-[20px] leading-none font-normal">
              {formatNumber(eaten.kcal)}
            </span>
            <span className="text-[11px] text-muted">kcal</span>
          </span>
        </div>
        <span className={cx('text-[12px]', status.className)}>
          {status.text ?? `${formatNumber(Math.max(0, target - eaten.kcal))} igjen`}
        </span>
      </div>
      <div className="grid min-w-0 flex-1 gap-2.5">
        {macros.map((m) => (
          <div key={m.label}>
            <div className="flex justify-between gap-1 text-[12px]">
              <span>{m.label}</span>
              <span className="tabular whitespace-nowrap">
                {formatNumber(m.value)} / {m.max} g
              </span>
            </div>
            <div
              role="meter"
              aria-label={m.label}
              aria-valuenow={Math.round(m.value)}
              aria-valuemin={0}
              aria-valuemax={m.max}
              className="mt-1 h-[5px] overflow-hidden rounded-full bg-surface-3"
            >
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${m.pct}%`, background: m.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Liten linjegraf uten akser. Tallene står ved siden av, så den er skjult for skjermlesere. */
export function Sparkline({ values }: { values: number[] }) {
  const points = sparklinePoints(values, 120, 26);
  if (!points) return null;
  return (
    <svg
      viewBox="0 0 120 26"
      preserveAspectRatio="none"
      className="h-[26px] w-full"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
