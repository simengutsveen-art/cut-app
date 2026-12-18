import { describe, expect, it } from 'vitest';
import { settingsFromSeed } from '../../src/data/seedSync';
import { settingsToSave } from '../../src/lib/settings';
import type { AppSettings } from '../../src/types';
import { fixtureSeed } from '../helpers';

function base(): AppSettings {
  return { ...settingsFromSeed(fixtureSeed()), userModified: false, planStarted: false };
}

describe('settingsToSave', () => {
  it('markerer endret kcal-mål som brukerendret', () => {
    const prev = base();
    const saved = settingsToSave(prev, {
      ...prev,
      currentKcalTarget: prev.currentKcalTarget - 200,
    });
    expect(saved.userModified).toBe(true);
  });

  it('markerer «Juster kcal etter vekt» (kcalTarget) som brukerendret', () => {
    const prev = base();
    const saved = settingsToSave(prev, { ...prev, kcalTarget: 2200, currentKcalTarget: 2200 });
    expect(saved.userModified).toBe(true);
  });

  it('markerer endrede standardmåltider som brukerendret', () => {
    const prev = base();
    const saved = settingsToSave(prev, {
      ...prev,
      standardMeals: { ...prev.standardMeals, frokost: 'F2' },
    });
    expect(saved.userModified).toBe(true);
  });

  it('lar planen være urørt når bare tema endres', () => {
    const prev = base();
    const saved = settingsToSave(prev, { ...prev, theme: 'light' });
    expect(saved.userModified).toBe(false);
    expect(saved.theme).toBe('light');
  });

  it('regner planen som startet når startdatoen endres, uten å markere den som brukerendret', () => {
    const prev = base();
    const saved = settingsToSave(prev, { ...prev, startDate: '2026-11-02' });
    expect(saved.planStarted).toBe(true);
    expect(saved.userModified).toBe(false);
  });

  it('beholder en tidligere brukerendring', () => {
    const prev = { ...base(), userModified: true, planStarted: true };
    const saved = settingsToSave(prev, { ...prev, theme: 'dark' });
    expect(saved.userModified).toBe(true);
    expect(saved.planStarted).toBe(true);
  });
});
