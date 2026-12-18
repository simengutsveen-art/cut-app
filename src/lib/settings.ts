import type { AppSettings, SeedSettings } from '../types';
import { stableStringify } from './util';

/** Alle innstillingsfeltene i seed. Mangler ett, feiler typesjekken under. */
const SEED_SETTINGS_KEYS = [
  'startDate',
  'weeks',
  'person',
  'startWeightKg',
  'startWaistCm',
  'goalWeightRangeKg',
  'goalWaistRangeCm',
  'kcalTarget',
  'kcalTolerance',
  'kcalFloor',
  'maintenanceEstimateKcal',
  'bmrKcal',
  'proteinTargetG',
  'fatTargetG',
  'carbTargetG',
  'fiberMinG',
  'waterL',
  'plannedLossKgPerWeek',
  'steps',
  'dislikedFoods',
  'stores',
  'weeklySchedule',
  'mealPrepDays',
] as const satisfies readonly (keyof SeedSettings)[];

type MissingSeedKey = Exclude<keyof SeedSettings, (typeof SEED_SETTINGS_KEYS)[number]>;
const allSeedKeysListed: [MissingSeedKey] extends [never] ? true : MissingSeedKey = true;
void allSeedKeysListed;

/**
 * Feltene «Oppdater plan» overskriver når innstillingene ikke er brukerendret (se applySeedUpdate).
 * Endres ett av dem i Innstillinger, regnes innstillingene som brukerendret. Startdatoen er unntatt:
 * den beskyttes av planStarted.
 */
const SEED_OWNED_KEYS: (keyof AppSettings)[] = [
  ...SEED_SETTINGS_KEYS.filter((k) => k !== 'startDate'),
  'currentKcalTarget',
  'standardMeals',
];

/** Innstillingene slik de lagres fra Innstillinger, med riktige markeringer. */
export function settingsToSave(prev: AppSettings, next: AppSettings): AppSettings {
  const seedChanged = SEED_OWNED_KEYS.some(
    (k) => stableStringify(next[k]) !== stableStringify(prev[k]),
  );
  // Velger brukeren startdato selv, regnes planen som startet (og datoen beholdes ved plan-oppdatering).
  const startChanged = next.startDate !== prev.startDate;
  return {
    ...next,
    planStarted: prev.planStarted || startChanged,
    userModified: prev.userModified || seedChanged,
  };
}
