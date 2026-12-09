import type { AppData, MonthTemplate } from '../types';
import { formatFCFA } from '../utils';

/* ============================================================
   Bilan de fin de mois — calculs purs, testables
   ============================================================ */

export interface MonthCursor {
  year: number;
  month: number; // 1-12
}

export interface CategoryLine {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'fixed' | 'variable';
  amount: number;
  budget: number;
  share: number; // % des dépenses du mois
}

export interface TopExpense {
  id: string;
  label: string;
  category: string;
  amount: number;
  date: string;
}

export interface MonthReport {
  year: number;
  month: number;
  key: string;
  label: string;
  shortLabel: string;
  incomeTotal: number;
  fixedTotal: number;
  variableTotal: number;
  totalExpenses: number;
  leftover: number;
  savingsRate: number;
  fixedRatio: number;
  variableRatio: number;
  categories: CategoryLine[];
  transactionCount: number;
  fixedCount: number;
  fixedPaidCount: number;
  fixedPaidTotal: number;
  fixedUnpaidTotal: number;
  topExpenses: TopExpense[];
}

export interface ReportDelta {
  current: number;
  previous: number;
  diff: number;
  pct: number | null; // null si la base précédente est nulle
}

export interface MonthComparison {
  current: MonthReport;
  previous: MonthReport;
  income: ReportDelta;
  fixed: ReportDelta;
  variable: ReportDelta;
  totalExpenses: ReportDelta;
  leftover: ReportDelta;
  savingsRate: ReportDelta;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function monthKey(c: MonthCursor): string {
  return `${c.year}-${pad2(c.month)}`;
}

export function monthOfKey(key: string): MonthCursor {
  const [year, month] = key.split('-').map(Number);
  return { year: year || new Date().getFullYear(), month: month || 1 };
}

export function currentMonthCursor(now = new Date()): MonthCursor {
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function monthLabel(c: MonthCursor): string {
  return new Date(c.year, c.month - 1, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });
}

export function monthShortLabel(c: MonthCursor): string {
  return new Date(c.year, c.month - 1, 1)
    .toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
    .replace('.', '');
}

export function shiftMonth(c: MonthCursor, delta: number): MonthCursor {
  const d = new Date(c.year, c.month - 1 + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

/** Les `count` derniers mois, du plus ancien au plus récent. */
export function lastMonths(count: number, end: MonthCursor = currentMonthCursor()): MonthCursor[] {
  const out: MonthCursor[] = [];
  for (let i = count - 1; i >= 0; i--) out.push(shiftMonth(end, -i));
  return out;
}

export function buildMonthReport(data: AppData, cursor: MonthCursor): MonthReport {
  const key = monthKey(cursor);
  const incomeTotal = data.incomes
    .filter(i => i.active)
    .reduce((s, i) => s + i.amount, 0);

  const fixedTotal = data.fixedExpenses.reduce((s, e) => s + e.amount, 0);
  const paid = data.fixedExpenses.filter(e => e.paid);
  const fixedPaidTotal = paid.reduce((s, e) => s + e.amount, 0);

  const monthVariables = data.variableExpenses.filter(e => e.date.startsWith(key));
  const variableTotal = monthVariables.reduce((s, e) => s + e.amount, 0);

  const totalExpenses = fixedTotal + variableTotal;
  const leftover = incomeTotal - totalExpenses;

  const categories: CategoryLine[] = data.categories
    .map(c => {
      const amount = c.type === 'fixed'
        ? data.fixedExpenses.filter(e => e.categoryId === c.id).reduce((s, e) => s + e.amount, 0)
        : monthVariables.filter(e => e.categoryId === c.id).reduce((s, e) => s + e.amount, 0);
      return {
        id: c.id,
        name: c.name,
        icon: c.icon,
        color: c.color,
        type: c.type,
        amount,
        budget: c.monthlyBudget,
        share: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      };
    })
    .filter(c => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const topExpenses: TopExpense[] = [...monthVariables]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map(e => ({
      id: e.id,
      label: e.note || 'Dépense',
      category: data.categories.find(c => c.id === e.categoryId)?.name ?? 'Autre',
      amount: e.amount,
      date: e.date,
    }));

  return {
    year: cursor.year,
    month: cursor.month,
    key,
    label: monthLabel(cursor),
    shortLabel: monthShortLabel(cursor),
    incomeTotal,
    fixedTotal,
    variableTotal,
    totalExpenses,
    leftover,
    savingsRate: incomeTotal > 0 ? (leftover / incomeTotal) * 100 : 0,
    fixedRatio: incomeTotal > 0 ? (fixedTotal / incomeTotal) * 100 : 0,
    variableRatio: incomeTotal > 0 ? (variableTotal / incomeTotal) * 100 : 0,
    categories,
    transactionCount: monthVariables.length,
    fixedCount: data.fixedExpenses.length,
    fixedPaidCount: paid.length,
    fixedPaidTotal,
    fixedUnpaidTotal: fixedTotal - fixedPaidTotal,
    topExpenses,
  };
}

function delta(current: number, previous: number): ReportDelta {
  const diff = current - previous;
  return {
    current,
    previous,
    diff,
    pct: previous !== 0 ? (diff / Math.abs(previous)) * 100 : null,
  };
}

export function compareWithPreviousMonth(data: AppData, cursor: MonthCursor): MonthComparison {
  const current = buildMonthReport(data, cursor);
  const previous = buildMonthReport(data, shiftMonth(cursor, -1));
  return {
    current,
    previous,
    income: delta(current.incomeTotal, previous.incomeTotal),
    fixed: delta(current.fixedTotal, previous.fixedTotal),
    variable: delta(current.variableTotal, previous.variableTotal),
    totalExpenses: delta(current.totalExpenses, previous.totalExpenses),
    leftover: delta(current.leftover, previous.leftover),
    savingsRate: delta(current.savingsRate, previous.savingsRate),
  };
}

/* ============================================================
   Export CSV (séparateur ";" pour Excel FR + BOM UTF-8)
   ============================================================ */

export function reportToCSV(report: MonthReport, comparison?: MonthComparison): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines: string[] = [];

  lines.push(`"Bilan MesFins";${esc(report.label)}`);
  lines.push('');
  lines.push('Indicateur;Montant (FCFA);Mois précédent (FCFA);Écart (FCFA)');

  const rows: [string, number, number | undefined][] = [
    ['Revenus', report.incomeTotal, comparison?.income.previous],
    ['Charges fixes', report.fixedTotal, comparison?.fixed.previous],
    ['Dépenses variables', report.variableTotal, comparison?.variable.previous],
    ['Total dépenses', report.totalExpenses, comparison?.totalExpenses.previous],
    ['Reste à vivre', report.leftover, comparison?.leftover.previous],
  ];
  for (const [label, value, prev] of rows) {
    lines.push(`${esc(label)};${value};${prev ?? ''};${prev === undefined ? '' : value - prev}`);
  }
  lines.push(`${esc("Taux d'épargne (%)")};${report.savingsRate.toFixed(1)};${comparison ? comparison.savingsRate.previous.toFixed(1) : ''};${comparison ? (report.savingsRate - comparison.savingsRate.previous).toFixed(1) : ''}`);
  lines.push('');

  lines.push('Catégorie;Type;Dépensé (FCFA);Budget (FCFA);Part (%)');
  for (const c of report.categories) {
    lines.push([esc(c.name), c.type === 'fixed' ? 'Fixe' : 'Variable', c.amount, c.budget || '', c.share.toFixed(1)].join(';'));
  }
  lines.push('');

  lines.push('Dépense;Catégorie;Date;Montant (FCFA)');
  for (const t of report.topExpenses) {
    lines.push([esc(t.label), esc(t.category), t.date, t.amount].join(';'));
  }

  return lines.join('\r\n');
}

/* ============================================================
   Export PDF via impression navigateur (HTML autonome)
   ============================================================ */

export function escapeHTML(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmt(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n));
}

function signed(n: number): string {
  const rounded = Math.round(n);
  return `${rounded > 0 ? '+' : ''}${fmt(rounded)}`;
}

function comparisonRow(label: string, current: number, previous: number, diff: number, suffix = ' FCFA'): string {
  const tone = diff > 0 ? '#b42318' : diff < 0 ? '#067647' : '#475467';
  const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '=';
  return `<tr>
    <td>${escapeHTML(label)}</td>
    <td class="num">${fmt(current)}${suffix}</td>
    <td class="num">${fmt(previous)}${suffix}</td>
    <td class="num" style="color:${tone}">${arrow} ${signed(diff)}${suffix}</td>
  </tr>`;
}

export function reportToHTML(report: MonthReport, comparison?: MonthComparison, note?: string): string {
  const catRows = report.categories.length
    ? report.categories.map(c => `<tr>
        <td>${escapeHTML(c.icon)} ${escapeHTML(c.name)}${c.type === 'fixed' ? ' <span class="tag">fixe</span>' : ''}</td>
        <td class="num">${fmt(c.amount)} FCFA</td>
        <td class="num">${c.budget > 0 ? fmt(c.budget) + ' FCFA' : '—'}</td>
        <td class="num">${c.share.toFixed(0)} %</td>
      </tr>`).join('')
    : '<tr><td colspan="4" class="empty">Aucune dépense enregistrée pour ce mois.</td></tr>';

  const comparisonBlock = comparison
    ? `<h2>Comparaison avec ${escapeHTML(comparison.previous.label)}</h2>
       <table>
         <thead><tr><th>Indicateur</th><th class="num">${escapeHTML(report.label)}</th><th class="num">${escapeHTML(comparison.previous.label)}</th><th class="num">Écart</th></tr></thead>
         <tbody>
           ${comparisonRow('Revenus', report.incomeTotal, comparison.income.previous, comparison.income.diff)}
           ${comparisonRow('Charges fixes', report.fixedTotal, comparison.fixed.previous, comparison.fixed.diff)}
           ${comparisonRow('Dépenses variables', report.variableTotal, comparison.variable.previous, comparison.variable.diff)}
           ${comparisonRow('Total dépenses', report.totalExpenses, comparison.totalExpenses.previous, comparison.totalExpenses.diff)}
           ${comparisonRow('Reste à vivre', report.leftover, comparison.leftover.previous, comparison.leftover.diff)}
           ${comparisonRow("Taux d'épargne", report.savingsRate, comparison.savingsRate.previous, report.savingsRate - comparison.savingsRate.previous, ' %')}
         </tbody>
       </table>`
    : '';

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>Bilan MesFins — ${escapeHTML(report.label)}</title>
<style>
  @page { margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #101828; margin: 0; font-size: 12px; }
  header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #101828; padding-bottom: 10px; margin-bottom: 18px; }
  .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
  .brand span { color: #17a673; }
  h1 { font-size: 17px; margin: 0 0 2px; }
  .muted { color: #667085; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #475467; margin: 22px 0 8px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .kpi { border: 1px solid #e4e7ec; border-radius: 8px; padding: 10px; }
  .kpi .label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.08em; color: #667085; }
  .kpi .value { font-size: 15px; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #eaecf0; }
  th { font-size: 9px; text-transform: uppercase; letter-spacing: 0.06em; color: #667085; background: #f9fafb; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .tag { font-size: 8px; background: #f2f4f7; border-radius: 3px; padding: 1px 4px; color: #475467; }
  .empty { color: #667085; text-align: center; padding: 14px; }
  .note { border-left: 3px solid #17a673; background: #f6fef9; padding: 10px 12px; margin-top: 18px; }
  footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #eaecf0; font-size: 9px; color: #667085; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <header>
    <div>
      <div class="brand">Mes<span>Fins</span></div>
      <div class="muted">Bilan de fin de mois</div>
    </div>
    <div style="text-align:right">
      <h1>${escapeHTML(report.label)}</h1>
      <div class="muted">Généré le ${new Date().toLocaleDateString('fr-FR')}</div>
    </div>
  </header>

  <div class="kpis">
    <div class="kpi"><div class="label">Revenus</div><div class="value">${fmt(report.incomeTotal)} FCFA</div></div>
    <div class="kpi"><div class="label">Charges fixes</div><div class="value">${fmt(report.fixedTotal)} FCFA</div></div>
    <div class="kpi"><div class="label">Dépenses variables</div><div class="value">${fmt(report.variableTotal)} FCFA</div></div>
    <div class="kpi"><div class="label">Reste à vivre</div><div class="value" style="color:${report.leftover >= 0 ? '#067647' : '#b42318'}">${fmt(report.leftover)} FCFA</div></div>
  </div>
  <p class="muted" style="margin-top:8px">
    Taux d'épargne : <strong>${report.savingsRate.toFixed(1)} %</strong> ·
    ${report.transactionCount} dépense${report.transactionCount > 1 ? 's' : ''} variable${report.transactionCount > 1 ? 's' : ''} ·
    ${report.fixedPaidCount}/${report.fixedCount} charge${report.fixedCount > 1 ? 's' : ''} fixe${report.fixedCount > 1 ? 's' : ''} payée${report.fixedPaidCount > 1 ? 's' : ''}
  </p>

  <h2>Détail par catégorie</h2>
  <table>
    <thead><tr><th>Catégorie</th><th class="num">Dépensé</th><th class="num">Budget</th><th class="num">Part</th></tr></thead>
    <tbody>${catRows}</tbody>
  </table>

  ${comparisonBlock}

  ${note ? `<div class="note"><strong>Note de clôture</strong><br>${escapeHTML(note)}</div>` : ''}

  <footer>
    <span>MesFins · Tes données restent sur ton appareil</span>
    <span>${escapeHTML(report.label)}</span>
  </footer>
</body>
</html>`;
}

/* ============================================================
   Modèles de mois
   ============================================================ */

export function templateFromData(data: AppData, name: string): Omit<MonthTemplate, 'id' | 'createdAt'> {
  return {
    name: name.trim(),
    incomes: data.incomes.map(i => ({
      label: i.label,
      amount: i.amount,
      recurrence: i.recurrence,
      active: i.active,
    })),
    fixedExpenses: data.fixedExpenses.map(e => ({
      categoryId: e.categoryId,
      label: e.label,
      amount: e.amount,
      dayOfMonth: e.dayOfMonth,
      recurrence: e.recurrence,
    })),
    budgets: data.categories
      .filter(c => c.monthlyBudget > 0)
      .map(c => ({ categoryId: c.id, monthlyBudget: c.monthlyBudget })),
  };
}

export function isTemplateEmpty(t: Pick<MonthTemplate, 'incomes' | 'fixedExpenses' | 'budgets'>): boolean {
  return t.incomes.length === 0 && t.fixedExpenses.length === 0 && t.budgets.length === 0;
}

export function describeTemplate(t: MonthTemplate): string {
  const parts: string[] = [];
  if (t.incomes.length) parts.push(`${t.incomes.length} revenu${t.incomes.length > 1 ? 's' : ''}`);
  if (t.fixedExpenses.length) parts.push(`${t.fixedExpenses.length} charge${t.fixedExpenses.length > 1 ? 's' : ''} fixe${t.fixedExpenses.length > 1 ? 's' : ''}`);
  if (t.budgets.length) parts.push(`${t.budgets.length} budget${t.budgets.length > 1 ? 's' : ''}`);
  return parts.length ? parts.join(' · ') : 'Modèle vide';
}

/** Total mensuel du modèle, utile pour l'afficher dans la liste. */
export function templateTotal(t: MonthTemplate): number {
  return t.fixedExpenses.reduce((s, e) => s + e.amount, 0);
}

export function csvText(report: MonthReport, comparison?: MonthComparison): string {
  return '\uFEFF' + reportToCSV(report, comparison);
}

/** Libellé compact pour les écarts (ex. "↓ 12 %"). */
export function deltaLabel(d: ReportDelta): string {
  if (d.pct === null) return d.diff === 0 ? '—' : `${d.diff > 0 ? '+' : ''}${formatFCFA(d.diff)}`;
  const arrow = d.diff > 0 ? '↑' : d.diff < 0 ? '↓' : '→';
  return `${arrow} ${Math.abs(d.pct).toFixed(0)} %`;
}
