import type { AppData } from '../types';

/** Jeu de données minimal et déterministe pour les tests. */
export function makeData(overrides: Partial<AppData> = {}): AppData {
  return {
    incomes: [
      {
        id: 'i1',
        label: 'Salaire',
        amount: 500_000,
        recurrence: 'monthly',
        active: true,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    categories: [
      { id: 'c-fixed', name: 'Logement', type: 'fixed', color: '#111111', icon: '🏠', monthlyBudget: 0, isDefault: true },
      { id: 'c-food', name: 'Alimentation', type: 'variable', color: '#22c55e', icon: '🛒', monthlyBudget: 100_000, isDefault: true },
      { id: 'c-transport', name: 'Transport', type: 'variable', color: '#3b82f6', icon: '🚗', monthlyBudget: 50_000, isDefault: true },
    ],
    fixedExpenses: [
      {
        id: 'f1',
        categoryId: 'c-fixed',
        label: 'Loyer',
        amount: 150_000,
        dayOfMonth: 3,
        recurrence: 'monthly',
        paid: true,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    variableExpenses: [
      { id: 'v1', categoryId: 'c-food', amount: 40_000, date: '2026-03-05', note: 'Marché', createdAt: '2026-03-05T10:00:00.000Z' },
      { id: 'v2', categoryId: 'c-food', amount: 25_000, date: '2026-03-12', note: 'Courses', createdAt: '2026-03-12T10:00:00.000Z' },
      { id: 'v3', categoryId: 'c-transport', amount: 10_000, date: '2026-03-08', note: 'Carburant', createdAt: '2026-03-08T10:00:00.000Z' },
      { id: 'v4', categoryId: 'c-transport', amount: 20_000, date: '2026-02-11', note: 'VTC', createdAt: '2026-02-11T10:00:00.000Z' },
    ],
    savingsGoals: [],
    thresholds: [
      { id: 't1', type: 'min_balance', value: 50_000, enabled: true },
      { id: 't2', type: 'max_expense_pct', value: 40, enabled: true },
      { id: 't3', type: 'min_savings_rate', value: 20, enabled: true },
    ],
    monthTemplates: [],
    monthClosures: [],
    currency: 'FCFA',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
