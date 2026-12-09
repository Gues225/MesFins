import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { AppData, Income, Category, FixedExpense, VariableExpense, SavingsGoal, Threshold, MonthTemplate, MonthClosure } from './types';
import { defaultCategories } from './defaults';
import { buildDemoData } from './lib/demoData';

const STORAGE_KEY = 'mesfins_data';
const ONBOARDING_KEY = 'mesfins_onboarded';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function createDefaultData(): AppData {
  return {
    incomes: [],
    categories: defaultCategories.map(c => ({ ...c, id: generateId() })),
    fixedExpenses: [],
    variableExpenses: [],
    savingsGoals: [],
    thresholds: [
      { id: generateId(), type: 'min_balance', value: 50000, enabled: true },
      { id: generateId(), type: 'max_expense_pct', value: 40, enabled: true },
      { id: generateId(), type: 'min_savings_rate', value: 20, enabled: true },
    ],
    monthTemplates: [],
    monthClosures: [],
    currency: 'FCFA',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      // Migration: ensure categories exist
      if (!parsed.categories || parsed.categories.length === 0) {
        parsed.categories = defaultCategories.map(c => ({ ...c, id: generateId() }));
      }
      // Migration : champs ajoutés après la v1 (bilans, modèles de mois)
      if (!Array.isArray(parsed.monthTemplates)) parsed.monthTemplates = [];
      if (!Array.isArray(parsed.monthClosures)) parsed.monthClosures = [];
      return parsed;
    }
  } catch (e) {
    console.error('Erreur chargement données:', e);
  }
  return createDefaultData();
}

function saveData(data: AppData): void {
  data.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

interface StoreContextType {
  data: AppData;
  isDemo: boolean;
  hasOnboarded: boolean;
  completeOnboarding: () => void;
  loadDemo: () => void;
  startFresh: (seed?: { income?: number }) => void;
  // Income
  addIncome: (income: Omit<Income, 'id' | 'createdAt'>) => void;
  updateIncome: (id: string, updates: Partial<Income>) => void;
  deleteIncome: (id: string) => void;
  // Categories
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  // Fixed expenses
  addFixedExpense: (exp: Omit<FixedExpense, 'id' | 'createdAt'>) => void;
  updateFixedExpense: (id: string, updates: Partial<FixedExpense>) => void;
  deleteFixedExpense: (id: string) => void;
  toggleFixedPaid: (id: string) => void;
  // Variable expenses
  addVariableExpense: (exp: Omit<VariableExpense, 'id' | 'createdAt'>) => void;
  deleteVariableExpense: (id: string) => void;
  // Savings goals
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => void;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  deleteSavingsGoal: (id: string) => void;
  addSavingsAmount: (id: string, amount: number) => void;
  // Thresholds
  updateThreshold: (id: string, updates: Partial<Threshold>) => void;
  // Month templates
  saveMonthTemplate: (template: Omit<MonthTemplate, 'id' | 'createdAt'>) => void;
  applyMonthTemplate: (id: string) => void;
  deleteMonthTemplate: (id: string) => void;
  // Month closures
  closeMonth: (closure: Omit<MonthClosure, 'id' | 'closedAt'>) => void;
  reopenMonth: (key: string) => void;
  // Reset
  resetData: () => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData);
  const [isDemo, setIsDemo] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mesfins_demo') === '1';
    } catch {
      return false;
    }
  });
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveData(data);
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem('mesfins_demo', isDemo ? '1' : '0');
    } catch { /* stockage indisponible */ }
  }, [isDemo]);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData(prev => fn({ ...prev }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasOnboarded(true);
    try {
      localStorage.setItem(ONBOARDING_KEY, '1');
    } catch { /* stockage indisponible */ }
  }, []);

  const loadDemo = useCallback(() => {
    setData(buildDemoData());
    setIsDemo(true);
    setHasOnboarded(true);
    try {
      localStorage.setItem(ONBOARDING_KEY, '1');
    } catch { /* stockage indisponible */ }
  }, []);

  const startFresh = useCallback((seed?: { income?: number }) => {
    const fresh = createDefaultData();
    const income = Math.round(seed?.income ?? 0);
    // Le revenu saisi pendant l'onboarding ne doit pas être perdu.
    if (income > 0) {
      fresh.incomes = [{
        id: generateId(),
        label: 'Salaire',
        amount: income,
        recurrence: 'monthly',
        active: true,
        createdAt: new Date().toISOString(),
      }];
    }
    setData(fresh);
    setIsDemo(false);
    setHasOnboarded(true);
    try {
      localStorage.setItem(ONBOARDING_KEY, '1');
    } catch { /* stockage indisponible */ }
  }, []);

  // Income
  const addIncome = useCallback((income: Omit<Income, 'id' | 'createdAt'>) => {
    update(d => ({ ...d, incomes: [...d.incomes, { ...income, id: generateId(), createdAt: new Date().toISOString() }] }));
  }, [update]);
  const updateIncome = useCallback((id: string, updates: Partial<Income>) => {
    update(d => ({ ...d, incomes: d.incomes.map(i => i.id === id ? { ...i, ...updates } : i) }));
  }, [update]);
  const deleteIncome = useCallback((id: string) => {
    update(d => ({ ...d, incomes: d.incomes.filter(i => i.id !== id) }));
  }, [update]);

  // Categories
  const addCategory = useCallback((cat: Omit<Category, 'id'>) => {
    update(d => ({ ...d, categories: [...d.categories, { ...cat, id: generateId() }] }));
  }, [update]);
  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    update(d => ({ ...d, categories: d.categories.map(c => c.id === id ? { ...c, ...updates } : c) }));
  }, [update]);
  const deleteCategory = useCallback((id: string) => {
    update(d => ({
      ...d,
      categories: d.categories.filter(c => c.id !== id),
      // On supprime aussi les écritures liées pour ne pas laisser d'orphelines.
      fixedExpenses: d.fixedExpenses.filter(e => e.categoryId !== id),
      variableExpenses: d.variableExpenses.filter(e => e.categoryId !== id),
      monthTemplates: d.monthTemplates.map(t => ({
        ...t,
        fixedExpenses: t.fixedExpenses.filter(e => e.categoryId !== id),
        budgets: t.budgets.filter(b => b.categoryId !== id),
      })),
    }));
  }, [update]);

  // Fixed expenses
  const addFixedExpense = useCallback((exp: Omit<FixedExpense, 'id' | 'createdAt'>) => {
    update(d => ({ ...d, fixedExpenses: [...d.fixedExpenses, { ...exp, id: generateId(), createdAt: new Date().toISOString() }] }));
  }, [update]);
  const updateFixedExpense = useCallback((id: string, updates: Partial<FixedExpense>) => {
    update(d => ({ ...d, fixedExpenses: d.fixedExpenses.map(e => e.id === id ? { ...e, ...updates } : e) }));
  }, [update]);
  const deleteFixedExpense = useCallback((id: string) => {
    update(d => ({ ...d, fixedExpenses: d.fixedExpenses.filter(e => e.id !== id) }));
  }, [update]);
  const toggleFixedPaid = useCallback((id: string) => {
    update(d => ({ ...d, fixedExpenses: d.fixedExpenses.map(e => e.id === id ? { ...e, paid: !e.paid } : e) }));
  }, [update]);

  // Variable expenses
  const addVariableExpense = useCallback((exp: Omit<VariableExpense, 'id' | 'createdAt'>) => {
    update(d => ({ ...d, variableExpenses: [...d.variableExpenses, { ...exp, id: generateId(), createdAt: new Date().toISOString() }] }));
  }, [update]);
  const deleteVariableExpense = useCallback((id: string) => {
    update(d => ({ ...d, variableExpenses: d.variableExpenses.filter(e => e.id !== id) }));
  }, [update]);

  // Savings goals
  const addSavingsGoal = useCallback((goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => {
    update(d => ({ ...d, savingsGoals: [...d.savingsGoals, { ...goal, id: generateId(), createdAt: new Date().toISOString() }] }));
  }, [update]);
  const updateSavingsGoal = useCallback((id: string, updates: Partial<SavingsGoal>) => {
    update(d => ({ ...d, savingsGoals: d.savingsGoals.map(g => g.id === id ? { ...g, ...updates } : g) }));
  }, [update]);
  const deleteSavingsGoal = useCallback((id: string) => {
    update(d => ({ ...d, savingsGoals: d.savingsGoals.filter(g => g.id !== id) }));
  }, [update]);
  const addSavingsAmount = useCallback((id: string, amount: number) => {
    update(d => ({ ...d, savingsGoals: d.savingsGoals.map(g => g.id === id ? { ...g, currentAmount: g.currentAmount + amount } : g) }));
  }, [update]);

  // Thresholds
  const updateThreshold = useCallback((id: string, updates: Partial<Threshold>) => {
    update(d => ({ ...d, thresholds: d.thresholds.map(t => t.id === id ? { ...t, ...updates } : t) }));
  }, [update]);

  // Modèles de mois
  const saveMonthTemplate = useCallback((template: Omit<MonthTemplate, 'id' | 'createdAt'>) => {
    update(d => ({
      ...d,
      monthTemplates: [
        ...d.monthTemplates,
        { ...template, id: generateId(), createdAt: new Date().toISOString() },
      ],
    }));
  }, [update]);

  const applyMonthTemplate = useCallback((id: string) => {
    update(d => {
      const template = d.monthTemplates.find(t => t.id === id);
      if (!template) return d;
      const now = new Date().toISOString();
      const categoryIds = new Set(d.categories.map(c => c.id));
      return {
        ...d,
        incomes: template.incomes.map(i => ({ ...i, id: generateId(), createdAt: now })),
        fixedExpenses: template.fixedExpenses
          .filter(e => categoryIds.has(e.categoryId))
          .map(e => ({ ...e, id: generateId(), paid: false, createdAt: now })),
        categories: d.categories.map(c => {
          const budget = template.budgets.find(b => b.categoryId === c.id);
          return budget ? { ...c, monthlyBudget: budget.monthlyBudget } : c;
        }),
      };
    });
  }, [update]);

  const deleteMonthTemplate = useCallback((id: string) => {
    update(d => ({ ...d, monthTemplates: d.monthTemplates.filter(t => t.id !== id) }));
  }, [update]);

  // Clôtures de mois
  const closeMonth = useCallback((closure: Omit<MonthClosure, 'id' | 'closedAt'>) => {
    update(d => ({
      ...d,
      monthClosures: [
        ...d.monthClosures.filter(c => c.key !== closure.key),
        { ...closure, id: generateId(), closedAt: new Date().toISOString() },
      ],
    }));
  }, [update]);

  const reopenMonth = useCallback((key: string) => {
    update(d => ({ ...d, monthClosures: d.monthClosures.filter(c => c.key !== key) }));
  }, [update]);

  const resetData = useCallback(() => {
    setData(createDefaultData());
    setIsDemo(false);
  }, []);

  return (
    <StoreContext.Provider value={{
      data, isDemo, hasOnboarded, completeOnboarding, loadDemo, startFresh,
      addIncome, updateIncome, deleteIncome,
      addCategory, updateCategory, deleteCategory,
      addFixedExpense, updateFixedExpense, deleteFixedExpense, toggleFixedPaid,
      addVariableExpense, deleteVariableExpense,
      addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, addSavingsAmount,
      updateThreshold, resetData,
      saveMonthTemplate, applyMonthTemplate, deleteMonthTemplate,
      closeMonth, reopenMonth,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}