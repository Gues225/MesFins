import { describe, expect, it } from 'vitest';
import {
  buildMonthReport,
  compareWithPreviousMonth,
  csvText,
  deltaLabel,
  escapeHTML,
  isTemplateEmpty,
  lastMonths,
  monthKey,
  monthOfKey,
  reportToCSV,
  reportToHTML,
  shiftMonth,
  templateFromData,
  type MonthCursor,
} from './reports';
import { makeData } from '../test/fixtures';

const MARCH: MonthCursor = { year: 2026, month: 3 };

describe('repères de mois', () => {
  it('formate la clé et lit une clé', () => {
    expect(monthKey(MARCH)).toBe('2026-03');
    expect(monthOfKey('2026-11')).toEqual({ year: 2026, month: 11 });
  });

  it('franchit correctement le changement d’année', () => {
    expect(monthKey(shiftMonth({ year: 2026, month: 1 }, -1))).toBe('2025-12');
    expect(monthKey(shiftMonth({ year: 2026, month: 12 }, 1))).toBe('2027-01');
  });

  it('liste les derniers mois du plus ancien au plus récent', () => {
    const months = lastMonths(3, { year: 2026, month: 1 });
    expect(months.map(monthKey)).toEqual(['2025-11', '2025-12', '2026-01']);
  });
});

describe('buildMonthReport', () => {
  it('calcule les totaux d’un mois', () => {
    const report = buildMonthReport(makeData(), MARCH);
    expect(report.incomeTotal).toBe(500_000);
    expect(report.fixedTotal).toBe(150_000);
    expect(report.variableTotal).toBe(75_000);
    expect(report.totalExpenses).toBe(225_000);
    expect(report.leftover).toBe(275_000);
    expect(report.savingsRate).toBeCloseTo(55, 5);
    expect(report.transactionCount).toBe(3);
  });

  it('trie les catégories par montant décroissant et calcule les parts', () => {
    const report = buildMonthReport(makeData(), MARCH);
    expect(report.categories.map(c => c.name)).toEqual(['Logement', 'Alimentation', 'Transport']);
    expect(report.categories[1].amount).toBe(65_000);
    expect(report.categories[1].share).toBeCloseTo((65_000 / 225_000) * 100, 5);
  });

  it('suit le paiement des charges fixes', () => {
    const report = buildMonthReport(makeData(), MARCH);
    expect(report.fixedCount).toBe(1);
    expect(report.fixedPaidCount).toBe(1);
    expect(report.fixedPaidTotal).toBe(150_000);
    expect(report.fixedUnpaidTotal).toBe(0);
  });

  it('retourne un mois vide sans erreur', () => {
    const report = buildMonthReport(makeData(), { year: 2020, month: 1 });
    expect(report.variableTotal).toBe(0);
    expect(report.leftover).toBe(350_000);
    expect(report.categories.some(c => c.id === 'c-food')).toBe(false);
  });

  it('ignore les revenus inactifs', () => {
    const data = makeData({
      incomes: [
        { id: 'a', label: 'Salaire', amount: 500_000, recurrence: 'monthly', active: true, createdAt: '2026-01-01' },
        { id: 'b', label: 'Ancien job', amount: 200_000, recurrence: 'monthly', active: false, createdAt: '2026-01-01' },
      ],
    });
    expect(buildMonthReport(data, MARCH).incomeTotal).toBe(500_000);
  });
});

describe('compareWithPreviousMonth', () => {
  it('compare le mois avec le précédent', () => {
    const comparison = compareWithPreviousMonth(makeData(), MARCH);
    expect(comparison.previous.key).toBe('2026-02');
    expect(comparison.previous.variableTotal).toBe(20_000);
    expect(comparison.variable.diff).toBe(55_000);
    expect(comparison.variable.pct).toBeCloseTo(275, 5);
    expect(comparison.leftover.diff).toBe(-55_000);
    expect(comparison.income.diff).toBe(0);
  });

  it('gère une base précédente nulle', () => {
    const comparison = compareWithPreviousMonth(makeData(), { year: 2020, month: 1 });
    expect(comparison.variable.pct).toBeNull();
    expect(comparison.variable.diff).toBe(0);
  });
});

describe('exports', () => {
  it('produit un CSV avec les totaux et les catégories', () => {
    const data = makeData();
    const report = buildMonthReport(data, MARCH);
    const csv = reportToCSV(report, compareWithPreviousMonth(data, MARCH));
    expect(csv).toContain('"Bilan MesFins";"mars 2026"');
    expect(csv).toContain('"Reste à vivre";275000;330000;-55000');
    expect(csv).toContain('"Alimentation";Variable;65000;100000;28.9');
  });

  it('ajoute le BOM UTF-8 pour Excel', () => {
    const data = makeData();
    const csv = csvText(buildMonthReport(data, MARCH));
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });

  it('échappe le HTML et inclut le mois', () => {
    const data = makeData({
      categories: [
        { id: 'x', name: '<script>alert(1)</script>', type: 'variable', color: '#000', icon: '⚠', monthlyBudget: 0, isDefault: false },
      ],
      fixedExpenses: [],
      variableExpenses: [{ id: 'v', categoryId: 'x', amount: 1_000, date: '2026-03-01', note: '', createdAt: '2026-03-01' }],
    });
    const html = reportToHTML(buildMonthReport(data, MARCH));
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('mars 2026');
  });

  it('escapeHTML neutralise les cinq caractères', () => {
    expect(escapeHTML(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it('affiche un écart lisible', () => {
    expect(deltaLabel({ current: 110, previous: 100, diff: 10, pct: 10 })).toBe('↑ 10 %');
    expect(deltaLabel({ current: 90, previous: 100, diff: -10, pct: -10 })).toBe('↓ 10 %');
    expect(deltaLabel({ current: 5, previous: 0, diff: 5, pct: null })).toBe('+5 FCFA');
  });
});

describe('modèles de mois', () => {
  it('capture revenus, charges fixes et budgets non nuls', () => {
    const template = templateFromData(makeData(), '  Mois standard  ');
    expect(template.name).toBe('Mois standard');
    expect(template.incomes).toEqual([
      { label: 'Salaire', amount: 500_000, recurrence: 'monthly', active: true },
    ]);
    expect(template.fixedExpenses).toHaveLength(1);
    expect(template.budgets.map(b => b.categoryId)).toEqual(['c-food', 'c-transport']);
    expect(isTemplateEmpty(template)).toBe(false);
  });

  it('détecte un modèle vide', () => {
    const data = makeData({ incomes: [], fixedExpenses: [], categories: [] });
    expect(isTemplateEmpty(templateFromData(data, 'Vide'))).toBe(true);
  });
});
