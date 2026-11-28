import type { AppData } from '../types';
import { computeSummary, currentMonth, formatFCFA } from '../utils';

/* ============================================================
   Moteur de coach financier
   ------------------------------------------------------------
   Transforme les chiffres bruts en phrases actionnables.
   Aucun appel réseau : 100 % local, donc confidentiel.
   ============================================================ */

export type Tone = 'good' | 'warn' | 'bad' | 'info';

export interface Insight {
  id: string;
  tone: Tone;
  /** Titre court, lisible en un coup d'œil */
  title: string;
  /** Phrase de coach, en français parlé */
  body: string;
  /** Action concrète recommandée */
  action?: string;
  /** Chiffre clé à afficher */
  metric?: { value: string; label: string };
  /** Priorité : plus haut = affiché d'abord */
  priority: number;
}

export interface CoachVerdict {
  /** Score de santé financière 0-100 */
  score: number;
  /** Libellé du palier */
  band: string;
  bandTone: Tone;
  /** Phrase d'accroche du coach */
  headline: string;
  /** Le montant "safe to spend" pour les 7 prochains jours */
  safeToSpend: number;
  /** Projection de fin de mois */
  projectedVariable: number;
  insightCount: number;
  insights: Insight[];
  /** Plan d'action en 3 étapes */
  plan: { step: string; detail: string; done: boolean }[];
}

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));

/** Jours restants dans le mois courant (aujourd'hui inclus) */
function daysLeftInMonth(): number {
  const now = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Math.max(1, last - now.getDate() + 1);
}

function dayOfMonth(): number {
  return new Date().getDate();
}

/* ============================================================
   Formatage relatif — rend le chiffre parlant
   ============================================================ */

export function friendlyAmount(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `${(amount / 1_000_000).toFixed(1).replace('.', ',')} M`;
  if (abs >= 10_000) return `${Math.round(amount / 1000)} k`;
  return new Intl.NumberFormat('fr-FR').format(Math.round(amount));
}

/* ============================================================
   Score de santé financière
   ------------------------------------------------------------
   Pondération :
   - Taux d'épargne.............. 40 pts
   - Poids des charges fixes...... 25 pts
   - Maîtrise des variables....... 20 pts
   - Coussin de sécurité.......... 15 pts
   ============================================================ */

export function computeHealthScore(data: AppData): number {
  const s = computeSummary(data);
  const income = s.incomeTotal;
  if (income <= 0) return 0;

  // 1. Taux d'épargne (40 pts) — plein à 25 %, nul à -10 %
  const savingsPts = clamp(((s.savingsRate + 10) / 35) * 40, 0, 40);

  // 2. Charges fixes (25 pts) — plein si ≤ 40 %, nul à 80 %
  const fixedPts = clamp(((80 - s.fixedRatio) / 40) * 25, 0, 25);

  // 3. Variables (20 pts) — plein si ≤ 20 %, nul à 50 %
  const varPts = clamp(((50 - s.variableRatio) / 30) * 20, 0, 20);

  // 4. Coussin de sécurité (15 pts) — 3 mois de charges fixes
  const monthlyFixed = s.fixedTotal || 1;
  const bufferMonths = s.savingsTotal / monthlyFixed;
  const bufferPts = clamp((bufferMonths / 3) * 15, 0, 15);

  return Math.round(clamp(savingsPts + fixedPts + varPts + bufferPts));
}

export function scoreBand(score: number): { band: string; tone: Tone } {
  if (score >= 80) return { band: 'Excellent', tone: 'good' };
  if (score >= 65) return { band: 'Solide', tone: 'good' };
  if (score >= 45) return { band: 'Fragile', tone: 'warn' };
  if (score >= 25) return { band: 'Sous tension', tone: 'warn' };
  return { band: 'Critique', tone: 'bad' };
}

/* ============================================================
   Génération des insights
   ============================================================ */

export function buildInsights(data: AppData): Insight[] {
  const s = computeSummary(data);
  const income = s.incomeTotal;
  const out: Insight[] = [];
  const daysLeft = daysLeftInMonth();
  const day = dayOfMonth();

  if (income <= 0) {
    out.push({
      id: 'no-income',
      tone: 'info',
      title: 'On commence par tes revenus',
      body: 'Sans revenu renseigné, je ne peux pas calculer ton reste à vivre. Ajoute ton salaire net et tes revenus secondaires.',
      action: 'Renseigner mes revenus',
      priority: 100,
    });
    return out;
  }

  const remainingVariableBudget = Math.max(0, income - s.fixedTotal - s.variableTotal);
  const perDay = remainingVariableBudget / daysLeft;
  const safeToSpend = Math.round((perDay * 7) / 500) * 500;

  // --- Dérive de rythme ---
  const projection = (s.variableTotal / day) * 30;
  if (projection > remainingVariableBudget * 1.4 && day >= 5) {
    out.push({
      id: 'overspend-pace',
      tone: projection > remainingVariableBudget * 2.2 ? 'bad' : 'warn',
      title: 'Tu dépenses plus vite que ton mois',
      body: `À ce rythme, tu finiras le mois autour de ${formatFCFA(Math.round(projection))} de dépenses variables, alors qu'il ne te reste que ${formatFCFA(remainingVariableBudget)} de marge.`,
      action: `Bloque ton variable à ${formatFCFA(Math.round(perDay))} par jour pour les ${daysLeft} jours restants.`,
      metric: { value: formatFCFA(Math.round(perDay)), label: 'par jour restant' },
      priority: 92,
    });
  }

  // --- Reste à vivre négatif ---
  if (s.leftover < 0) {
    out.push({
      id: 'deficit',
      tone: 'bad',
      title: 'Ton mois est dans le rouge',
      body: `Il te manque ${formatFCFA(Math.abs(s.leftover))} pour boucler ce mois. Ce n'est pas une catastrophe : on va couper d'abord dans le variable, puis revoir les charges fixes qui se renouvellent.`,
      action: 'Voir les 3 dépenses variables les plus lourdes et en reporter une.',
      priority: 96,
    });
  }

  // --- Taux d'épargne ---
  if (s.savingsRate >= 20) {
    out.push({
      id: 'savings-good',
      tone: 'good',
      title: `${s.savingsRate.toFixed(0)} % mis de côté, c'est solide`,
      body: `Tu épargnes ${formatFCFA(Math.round(s.leftover))} ce mois. C'est au-dessus du seuil de 20 % qui sécurise un projet sur 12 mois.`,
      action: 'Transfère cette somme sur ton compte épargne avant qu\'elle ne se dilue.',
      priority: 60,
    });
  } else if (s.savingsRate >= 0) {
    out.push({
      id: 'savings-low',
      tone: 'warn',
      title: `Tu mets ${s.savingsRate.toFixed(0)} % de côté`,
      body: `L'objectif de 20 % te mettrait à ${formatFCFA(Math.round(income * 0.2))} d'épargne mensuelle. L'écart est de ${formatFCFA(Math.round(income * 0.2 - s.leftover))}.`,
      action: 'Automatise un virement de 10 % le lendemain de ton salaire.',
      priority: 70,
    });
  }

  // --- Charges fixes trop lourdes ---
  if (s.fixedRatio > 50) {
    out.push({
      id: 'fixed-heavy',
      tone: s.fixedRatio > 70 ? 'bad' : 'warn',
      title: `${s.fixedRatio.toFixed(0)} % de ton revenu part en charges fixes`,
      body: `Au-delà de 50 %, ton budget devient rigide : la moindre imprévue passe en dette. Repère les abonnements que tu n'utilises plus.`,
      action: 'Passe en revue tes abonnements : 1 désabonnement = plusieurs milliers de FCFA libre par mois.',
      priority: 84,
    });
  }

  // --- Fonds d'urgence ---
  const bufferMonths = s.fixedTotal > 0 ? s.savingsTotal / s.fixedTotal : 0;
  if (s.fixedTotal > 0 && bufferMonths < 3) {
    out.push({
      id: 'emergency',
      tone: bufferMonths < 1 ? 'bad' : 'warn',
      title: `Coussin d'urgence : ${bufferMonths.toFixed(1)} mois`,
      body: `L'idéal est 3 mois de charges fixes, soit ${formatFCFA(s.fixedTotal * 3)}. Tu en es à ${formatFCFA(s.savingsTotal)}.`,
      action: `Crée un projet « Sécurité » et alimente-le de ${formatFCFA(Math.round((s.fixedTotal * 3 - s.savingsTotal) / 12))} par mois.`,
      priority: 74,
    });
  }

  // --- Zone de confort : reste à vivre confortable ---
  if (s.leftover > 0 && s.savingsRate >= 15 && out.filter(i => i.tone === 'bad' || i.tone === 'warn').length === 0) {
    out.push({
      id: 'safe-spend',
      tone: 'info',
      title: `Tu peux dépenser ${formatFCFA(safeToSpend)} cette semaine`,
      body: `Sans toucher à ton loyer, tes charges fixes et ton objectif d'épargne. C'est calculé sur les ${daysLeft} jours restants.`,
      metric: { value: formatFCFA(safeToSpend), label: 'cette semaine, sans risque' },
      priority: 88,
    });
  }

  // --- Projection de fin de mois ---
  if (day >= 3 && s.variableTotal > 0) {
    out.push({
      id: 'projection',
      tone: 'info',
      title: `Fin de mois estimée : ${formatFCFA(Math.round(projection))} de variable`,
      body: `Tu es à ${formatFCFA(s.variableTotal)} au jour ${day} du mois. La projection suit ton rythme réel, pas une moyenne.`,
      priority: 50,
    });
  }

  // --- Catégorie qui dérape ---
  const { year, month } = currentMonth();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const byCat = data.categories
    .filter(c => c.type === 'variable')
    .map(c => ({
      name: c.name,
      budget: c.monthlyBudget,
      spent: data.variableExpenses
        .filter(e => e.categoryId === c.id && e.date.startsWith(prefix))
        .reduce((sum, e) => sum + e.amount, 0),
    }))
    .filter(c => c.budget > 0 && c.spent > c.budget * 0.85)
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget);

  if (byCat.length > 0) {
    const c = byCat[0];
    const over = c.spent - c.budget;
    out.push({
      id: 'category-drift',
      tone: over > 0 ? 'bad' : 'warn',
      title: over > 0 ? `${c.name} : budget dépassé` : `${c.name} : ${Math.round((c.spent / c.budget) * 100)} % du budget`,
      body: over > 0
        ? `Tu as dépassé de ${formatFCFA(over)}. Ce dépassement est absorbé sur la ligne « imprévus » ou sur ton épargne.`
        : `Il te reste ${formatFCFA(c.budget - c.spent)} sur cette enveloppe d'ici la fin du mois.`,
      priority: 80,
    });
  }

  // --- Succès : au moins un objectif proche ---
  for (const g of data.savingsGoals) {
    const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
    if (pct >= 80 && pct < 100) {
      out.push({
        id: `goal-${g.id}`,
        tone: 'good',
        title: `${g.name} : plus que ${formatFCFA(g.targetAmount - g.currentAmount)}`,
        body: `Tu es à ${pct.toFixed(0)} % de ton objectif. À raison de ${formatFCFA(Math.round((g.targetAmount - g.currentAmount) / 3))} par mois, tu y es dans 3 mois.`,
        priority: 66,
      });
    }
  }

  return out.sort((a, b) => b.priority - a.priority);
}

/* ============================================================
   Verdict complet + plan d'action
   ============================================================ */

export function buildVerdict(data: AppData): CoachVerdict {
  const s = computeSummary(data);
  const insights = buildInsights(data);
  const score = computeHealthScore(data);
  const { band, tone } = scoreBand(score);
  const daysLeft = daysLeftInMonth();
  const day = dayOfMonth();

  const remaining = Math.max(0, s.incomeTotal - s.fixedTotal - s.variableTotal);
  const safeToSpend = Math.round(((remaining / daysLeft) * 7) / 500) * 500;
  const projectedVariable = s.variableTotal > 0 ? Math.round((s.variableTotal / day) * 30) : 0;

  // Accroche personnalisée
  let headline: string;
  if (s.incomeTotal <= 0) {
    headline = 'Ajoute ton revenu et je te dis exactement ce que tu peux dépenser cette semaine.';
  } else if (s.leftover < 0) {
    headline = 'Ce mois-ci, tu dépenses plus que tu ne gagnes. On règle ça ensemble, étape par étape.';
  } else if (score >= 80) {
    headline = `Bravo : ${s.savingsRate.toFixed(0)} % de ton revenu reste dans ta poche. Tu peux avancer sur tes projets.`;
  } else if (score >= 65) {
    headline = `Tu tiens la barre. Il te reste ${formatFCFA(s.leftover)} — ne les laisse pas filer.`;
  } else if (score >= 45) {
    headline = `Ça passe, mais sans marge. ${formatFCFA(safeToSpend)} de dépenses par semaine, pas plus.`;
  } else {
    headline = `Attention : chaque semaine compte. On va chercher ${formatFCFA(Math.round(Math.abs(s.leftover) * 0.3))} d'économies d'abord.`;
  }

  // Plan d'action : 3 étapes concrètes
  const plan = [
    {
      step: 'Sécuriser le mois',
      detail: s.fixedTotal > 0
        ? `Tes ${formatFCFA(s.fixedTotal)} de charges fixes sont-elles toutes prélevées au bon jour ?`
        : 'Ajoute loyer, énergie et abonnements pour connaître ton plancher.',
      done: s.fixedTotal > 0,
    },
    {
      step: 'Tenir le variable',
      detail: `Objectif : ${formatFCFA(Math.round(remaining / daysLeft))} par jour sur les ${daysLeft} jours restants.`,
      done: s.variableTotal > 0 && s.variableTotal <= remaining,
    },
    {
      step: 'Mettre de côté',
      detail: data.savingsGoals.length > 0
        ? `Alimente « ${data.savingsGoals[0].name} » de ${formatFCFA(Math.round(Math.max(1000, s.leftover * 0.3)))}.`
        : 'Crée un premier projet d\'épargne, même à 25 000 FCFA.',
      done: data.savingsGoals.length > 0 && s.savingsTotal > 0,
    },
  ];

  return {
    score,
    band,
    bandTone: tone,
    headline,
    safeToSpend,
    projectedVariable,
    insightCount: insights.length,
    insights,
    plan,
  };
}

/* ============================================================
   Message de coach "à la demande" (sans réseau)
   ============================================================ */

export function answerCoachQuestion(data: AppData, question: string): string {
  const q = question.toLowerCase();
  const s = computeSummary(data);
  const v = buildVerdict(data);
  const daysLeft = daysLeftInMonth();

  if (q.includes('week-end') || q.includes('weekend') || q.includes('sortir')) {
    return `Pour ce week-end, tu peux monter à ${formatFCFA(Math.round(v.safeToSpend / 3))} sans compromettre ton loyer ni ton épargne. Si tu dépasses, il faudra couper en début de semaine prochaine.`;
  }
  if (q.includes('épargne') || q.includes('epargne') || q.includes('économiser')) {
    return s.incomeTotal > 0
      ? `Ton taux d'épargne est de ${s.savingsRate.toFixed(0)} %. Pour atteindre 20 %, il faudrait mettre ${formatFCFA(Math.round(s.incomeTotal * 0.2))} de côté. La façon la plus simple : un virement automatique de ${formatFCFA(Math.round(s.incomeTotal * 0.1))} juste après ton salaire.`
      : 'Renseigne d\'abord ton revenu, je calculerai exactement combien tu peux mettre de côté.';
  }
  if (q.includes('dette') || q.includes('crédit') || q.includes('credit') || q.includes('emprunt')) {
    return s.fixedTotal > s.incomeTotal * 0.35
      ? `Tes charges fixes pèsent ${s.fixedRatio.toFixed(0)} % de ton revenu. Avant de rembourser par anticipation, garde au moins ${formatFCFA(s.fixedTotal)} d'avance pour ne pas re-basculer sur le crédit.`
      : `Ta capacité de remboursement mensuelle confortable est d'environ ${formatFCFA(Math.round(s.incomeTotal * 0.15))}. Au-delà, tu rognes sur ton épargne.`;
  }
  if (q.includes('objectif') || q.includes('projet') || q.includes('vacances')) {
    if (data.savingsGoals.length === 0) {
      return 'Tu n\'as pas encore de projet. Le plus efficace : un fonds de sécurité de 3 mois de charges fixes, puis un projet plaisir. Je peux calculer les deux.';
    }
    const g = data.savingsGoals[0];
    const rest = g.targetAmount - g.currentAmount;
    return `Pour « ${g.name} », il te reste ${formatFCFA(rest)}. Tu as ${daysLeft} jours ce mois : vire ${formatFCFA(Math.round(rest / 6))} maintenant et tu restes dans les temps.`;
  }
  if (q.includes('dépense') || q.includes('depense') || q.includes('trop')) {
    if (s.variableTotal === 0) return 'Aucune dépense variable enregistrée ce mois. Commence par les 3 plus grosses pour obtenir un vrai diagnostic.';
    return `Tu as dépensé ${formatFCFA(s.variableTotal)} en variable, soit ${s.variableRatio.toFixed(0)} % de ton revenu. La cible est 30 %. Il te reste ${formatFCFA(Math.round(v.safeToSpend / 7))} par jour pour tenir.`;
  }
  if (q.includes('salaire') || q.includes('revenu') || q.includes('gagne')) {
    return `Ton revenu net est de ${formatFCFA(s.incomeTotal)}. Sur cette somme, ${formatFCFA(s.fixedTotal)} sont déjà engagés, ${formatFCFA(s.variableTotal)} ont été dépensés, et ${formatFCFA(s.leftover)} restent libres.`;
  }

  return `Voilà où tu en es : ${formatFCFA(s.leftover)} de reste à vivre, un score de ${v.score}/100 (${v.band}). Ce que je te conseille d'abord : ${v.plan.find(p => !p.done)?.detail ?? 'continue comme ça, tu es sur la bonne trajectoire.'}`;
}

/* ============================================================
   Prévisions 3 mois (projection simple)
   ============================================================ */

export function forecast(data: AppData, months = 6): { label: string; value: number }[] {
  const s = computeSummary(data);
  const out: { label: string; value: number }[] = [];
  const now = new Date();
  let cumulative = s.savingsTotal;
  const monthlyNet = Math.max(0, s.leftover);

  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    out.push({
      label: d.toLocaleDateString('fr-FR', { month: 'short' }),
      value: Math.round(cumulative + monthlyNet * i),
    });
  }
  return out;
}

export function daysLeft(): number {
  return daysLeftInMonth();
}
