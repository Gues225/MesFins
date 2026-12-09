import { describe, expect, it } from 'vitest';
import {
  categoryColor,
  categoryIcon,
  categoryName,
  computeSummary,
  expensesByCategory,
  formatFCFA,
  formatFCFAShort,
  getAlerts,
  healthLevel,
  todayISO,
} from './utils';
import { makeData } from './test/fixtures';

function dataWithCurrentMonthSpending() {
  return makeData({
    variableExpenses: [
      { id: 'v1', categoryId: 'c-food', amount: 40_000, date: todayISO(), note: 'Marché', createdAt: new Date().toISOString() },
      { id: 'v2', categoryId: 'c-food', amount: 25_000, date: '2026-03-12', note: 'Courses', createdAt: '2026-03-12T10:00:00.000Z' },
      { id: 'v3', categoryId: 'c-transport', amount: 10_000, date: todayISO(), note: 'Carburant', createdAt: new Date().toISOString() },
    ],
  });
}

describe('formatage FCFA', () => {
  it('sépare les milliers et ajoute la devise', () => {
    expect(formatFCFA(750_000)).toMatch(/750\s000\sFCFA/);
    expect(formatFCFA(0)).toBe('0 FCFA');
  });

  it('produit une version courte', () => {
    expect(formatFCFAShort(1_500_000)).toBe('1.5 M FCFA');
    expect(formatFCFAShort(250_000)).toBe('250 k FCFA');
    expect(formatFCFAShort(900)).toBe('900 FCFA');
  });
});

describe('computeSummary', () => {
  it('ne compte que les dépenses variables du mois courant', () => {
    const summary = computeSummary(dataWithCurrentMonthSpending());
    expect(summary.incomeTotal).toBe(500_000);
    expect(summary.fixedTotal).toBe(150_000);
    expect(summary.variableTotal).toBe(50_000);
    expect(summary.leftover).toBe(300_000);
    expect(summary.savingsRate).toBeCloseTo(60, 5);
    expect(summary.fixedRatio).toBeCloseTo(30, 5);
    expect(summary.variableRatio).toBeCloseTo(10, 5);
  });

  it('reste stable à revenu nul', () => {
    const summary = computeSummary(makeData({ incomes: [] }));
    expect(summary.incomeTotal).toBe(0);
    expect(summary.savingsRate).toBe(0);
    expect(summary.leftover).toBe(-150_000);
  });
});

describe('getAlerts', () => {
  it('ne déclenche rien quand tout est dans les seuils', () => {
    const data = dataWithCurrentMonthSpending();
    expect(getAlerts(data, computeSummary(data))).toHaveLength(0);
  });

  it('alerte sous le seuil de reste à vivre', () => {
    const data = dataWithCurrentMonthSpending();
    data.thresholds[0].value = 350_000;
    const alerts = getAlerts(data, computeSummary(data));
    expect(alerts.some(a => a.type === 'min_balance')).toBe(true);
    expect(alerts.find(a => a.type === 'min_balance')?.level).toBe('orange');
  });

  it('alerte en rouge sur un dépassement de budget catégorie', () => {
    const data = dataWithCurrentMonthSpending();
    data.categories.find(c => c.id === 'c-food')!.monthlyBudget = 30_000;
    const alert = getAlerts(data, computeSummary(data)).find(a => a.type === 'category_budget');
    expect(alert?.level).toBe('red');
    expect(alert?.message).toContain('Alimentation');
  });

  it('ignore les seuils désactivés', () => {
    const data = dataWithCurrentMonthSpending();
    data.thresholds[0].value = 400_000;
    data.thresholds[0].enabled = false;
    expect(getAlerts(data, computeSummary(data)).some(a => a.type === 'min_balance')).toBe(false);
  });
});

describe('utilitaires de catégorie', () => {
  it('retrouve nom, couleur et icône', () => {
    const data = makeData();
    expect(categoryName(data, 'c-food')).toBe('Alimentation');
    expect(categoryColor(data, 'c-food')).toBe('#22c55e');
    expect(categoryIcon(data, 'c-food')).toBe('🛒');
    expect(categoryName(data, 'inconnu')).toBe('Inconnu');
    expect(categoryIcon(data, 'inconnu')).toBe('📦');
  });

  it('agrège les dépenses par catégorie et trie', () => {
    const data = makeData();
    expect(expensesByCategory(data, 'variable')[0]).toMatchObject({ name: 'Alimentation', amount: 65_000 });
    expect(expensesByCategory(data, 'fixed')).toEqual([
      { name: 'Logement', amount: 150_000, color: '#111111', icon: '🏠' },
    ]);
  });
});

describe('healthLevel', () => {
  it('interprète les seuils dans les deux sens', () => {
    expect(healthLevel(60, 50, 30)).toBe('green');
    expect(healthLevel(40, 50, 30)).toBe('orange');
    expect(healthLevel(10, 50, 30)).toBe('red');
    expect(healthLevel(10, 30, 50, false)).toBe('green');
    expect(healthLevel(40, 30, 50, false)).toBe('orange');
    expect(healthLevel(70, 30, 50, false)).toBe('red');
  });
});
