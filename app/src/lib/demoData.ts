import type { AppData, Category, FixedExpense, Income, SavingsGoal, VariableExpense } from '../types';
import { defaultCategories } from '../defaults';

const id = () => Math.random().toString(36).slice(2, 10);

function monthPrefix(offset = 0): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function dayOfMonthIso(day: number, offset = 0): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}

/**
 * Données de démonstration : un jeune cadre à Abidjan, revenu 1,2 M FCFA.
 * Assez réalistes pour que le diagnostic du coach soit crédible en démo.
 */
export function buildDemoData(): AppData {
  const cats: Category[] = defaultCategories.map(c => ({ ...c, id: id() }));
  const catId = (name: string) => {
    const exact = cats.find(c => c.name === name)?.id;
    if (exact) return exact;
    const part = name.split('/')[0].trim();
    return cats.find(c => c.name.split('/')[0].trim() === part)?.id ?? cats.find(c => c.type === 'variable')!.id;
  };

  // Budgets sur quelques catégories variables
  const budgets: Record<string, number> = {
    Alimentation: 180_000,
    Transport: 90_000,
    Loisirs: 70_000,
    Santé: 40_000,
    Vêtements: 45_000,
  };
  cats.forEach(c => {
    if (budgets[c.name]) c.monthlyBudget = budgets[c.name];
  });

  const incomes: Income[] = [
    { id: id(), label: 'Salaire net', amount: 1_050_000, recurrence: 'monthly', active: true, createdAt: new Date().toISOString() },
    { id: id(), label: 'Freelance design', amount: 150_000, recurrence: 'monthly', active: true, createdAt: new Date().toISOString() },
  ];

  const fixedExpenses: FixedExpense[] = [
    { id: id(), categoryId: catId('Logement'), label: 'Loyer appartement Cocody', amount: 250_000, dayOfMonth: 3, recurrence: 'monthly', paid: true, createdAt: new Date().toISOString() },
    { id: id(), categoryId: catId('Énergie'), label: 'CIE électricité', amount: 42_000, dayOfMonth: 8, recurrence: 'monthly', paid: true, createdAt: new Date().toISOString() },
    { id: id(), categoryId: catId('Énergie'), label: 'SODECI eau', amount: 14_000, dayOfMonth: 8, recurrence: 'monthly', paid: true, createdAt: new Date().toISOString() },
    { id: id(), categoryId: catId('Télécom'), label: 'Orange fibre + mobile', amount: 38_000, dayOfMonth: 12, recurrence: 'monthly', paid: false, createdAt: new Date().toISOString() },
    { id: id(), categoryId: catId('Assurances'), label: 'Assurance santé CNPS', amount: 32_000, dayOfMonth: 15, recurrence: 'monthly', paid: false, createdAt: new Date().toISOString() },
    { id: id(), categoryId: catId('Abonnements'), label: 'Netflix + Spotify', amount: 12_500, dayOfMonth: 20, recurrence: 'monthly', paid: false, createdAt: new Date().toISOString() },
    { id: id(), categoryId: catId('Crédits'), label: 'Crédit moto', amount: 65_000, dayOfMonth: 25, recurrence: 'monthly', paid: false, createdAt: new Date().toISOString() },
  ];

  // Dépenses variables : mois courant (jusqu'à aujourd'hui), mois -1 et -2
  const variableExpenses: VariableExpense[] = [];
  const push = (name: string, amount: number, day: number, note: string, offset = 0) => {
    variableExpenses.push({
      id: id(),
      categoryId: catId(name),
      amount,
      date: dayOfMonthIso(day, offset),
      note,
      createdAt: new Date().toISOString(),
    });
  };

  const today = new Date().getDate();

  // Mois courant
  const current: [string, number, number, string][] = [
    ['Alimentation', 32_000, 2, 'Marché Plateau'],
    ['Transport', 9_000, 2, 'Carburant'],
    ['Alimentation', 18_500, 4, 'Déjeuner bureau'],
    ['Loisirs', 25_000, 5, 'Cinéma + dîner'],
    ['Alimentation', 45_000, 7, 'Courses Carrefour'],
    ['Transport', 12_000, 9, 'Carburant'],
    ['Vêtements', 38_000, 11, 'Chemises'],
    ['Alimentation', 22_000, 12, 'Restaurant'],
    ['Santé', 15_000, 14, 'Pharmacie'],
    ['Transport', 8_000, 15, 'VTC'],
    ['Alimentation', 27_000, 17, 'Courses marché'],
    ['Loisirs', 32_000, 18, 'Sortie week-end'],
    ['Hygiène / soins', 9_500, 19, 'Coiffeur'],
  ];
  current.filter(c => c[2] <= today).forEach(([n, a, d, note]) => push(n, a, d, note));

  // Deux mois d'historique (pour les tendances)
  const history: [string, number, number, string][] = [
    ['Alimentation', 156_000, 6, 'Courses du mois'],
    ['Transport', 74_000, 10, 'Carburant + VTC'],
    ['Loisirs', 58_000, 15, 'Sorties'],
    ['Alimentation', 38_000, 20, 'Restaurants'],
    ['Vêtements', 25_000, 22, 'Chaussures'],
    ['Santé', 12_000, 24, 'Pharmacie'],
  ];
  history.forEach(([n, a, d, note]) => push(n, a, d, note, -1));

  const history2: [string, number, number, string][] = [
    ['Alimentation', 171_000, 5, 'Courses du mois'],
    ['Transport', 82_000, 11, 'Carburant'],
    ['Loisirs', 91_000, 16, 'Anniversaire + sorties'],
    ['Alimentation', 41_000, 21, 'Restaurants'],
    ['Éducation', 45_000, 25, 'Formation en ligne'],
    ['Imprévus / autres', 28_000, 27, 'Réparation téléphone'],
  ];
  history2.forEach(([n, a, d, note]) => push(n, a, d, note, -2));

  const savingsGoals: SavingsGoal[] = [
    { id: id(), name: 'Fonds de sécurité', targetAmount: 1_200_000, targetDate: dayOfMonthIso(1, 10), currentAmount: 480_000, color: '#47e6a8', createdAt: new Date().toISOString() },
    { id: id(), name: 'Voyage Dakar', targetAmount: 600_000, targetDate: dayOfMonthIso(1, 7), currentAmount: 235_000, color: '#a78bfa', createdAt: new Date().toISOString() },
    { id: id(), name: 'MacBook', targetAmount: 850_000, targetDate: dayOfMonthIso(1, 9), currentAmount: 120_000, color: '#ffc961', createdAt: new Date().toISOString() },
  ];

  return {
    incomes,
    categories: cats,
    fixedExpenses,
    variableExpenses,
    savingsGoals,
    thresholds: [
      { id: id(), type: 'min_balance', value: 100_000, enabled: true },
      { id: id(), type: 'max_expense_pct', value: 35, enabled: true },
      { id: id(), type: 'min_savings_rate', value: 20, enabled: true },
    ],
    monthTemplates: [
      {
        id: id(),
        name: 'Mois type — cadre Abidjan',
        createdAt: new Date().toISOString(),
        incomes: incomes.map(i => ({ label: i.label, amount: i.amount, recurrence: i.recurrence, active: i.active })),
        fixedExpenses: fixedExpenses.map(e => ({
          categoryId: e.categoryId,
          label: e.label,
          amount: e.amount,
          dayOfMonth: e.dayOfMonth,
          recurrence: e.recurrence,
        })),
        budgets: cats
          .filter(c => c.monthlyBudget > 0)
          .map(c => ({ categoryId: c.id, monthlyBudget: c.monthlyBudget })),
      },
    ],
    monthClosures: [],
    currency: 'FCFA',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export { monthPrefix };
