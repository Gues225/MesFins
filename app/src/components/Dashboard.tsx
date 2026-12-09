import type { AppData } from '../types';
import { computeSummary, expensesByCategory, formatFCFA } from '../utils';
import { buildVerdict } from '../lib/coach';
import { Donut, ProgressBar, Reveal, AnimatedNumber, Sparkline } from '../lib/motion';
import { ScoreRing, KpiTile, SectionCard, HealthMeter } from './ui/Primitives';
import { FlowBar, MonthlyBars, RadialGauge } from './charts/Charts';
import CoachPanel from './coach/CoachPanel';

/* Historique des 6 derniers mois */
function monthlySeries(data: AppData) {
  const out: { label: string; fixed: number; variable: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const variable = data.variableExpenses
      .filter(e => e.date.startsWith(prefix))
      .reduce((s, e) => s + e.amount, 0);
    out.push({
      label: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
      fixed: data.fixedExpenses.reduce((s, e) => s + e.amount, 0),
      variable,
    });
  }
  return out;
}

export default function Dashboard({ data, onNavigate }: { data: AppData; onNavigate: (t: string) => void }) {
  const summary = computeSummary(data);
  const verdict = buildVerdict(data);
  const byCat = expensesByCategory(data, 'variable');
  const series = monthlySeries(data);
  const last = series[series.length - 1];
  const prev = series[series.length - 2];
  const trend = prev && prev.variable > 0 ? ((last.variable - prev.variable) / prev.variable) * 100 : 0;

  const monthLabel = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const isEmpty = data.incomes.length === 0;

  const upcomingFixed = [...data.fixedExpenses]
    .filter(f => !f.paid)
    .sort((a, b) => a.dayOfMonth - b.dayOfMonth)
    .slice(0, 4);

  const donutSegments = byCat.slice(0, 5).map(c => ({ value: c.amount, color: c.color, label: c.name }));
  const otherAmount = byCat.slice(5).reduce((s, c) => s + c.amount, 0);
  if (otherAmount > 0) donutSegments.push({ value: otherAmount, color: '#48546e', label: 'Autres' });

  if (isEmpty) {
    return (
      <div className="glass p-12 text-center anim-scale-in max-w-lg mx-auto mt-10">
        <div className="text-4xl mb-4 anim-float">✦</div>
        <h2 className="text-xl font-semibold mb-2">Ton tableau de bord est prêt</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--text-mid)' }}>
          Ajoute ton revenu net et je te dirai immédiatement combien tu peux dépenser cette semaine.
        </p>
        <button onClick={() => onNavigate('income')} className="btn btn-primary">Ajouter mon revenu</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Bandeau du mois */}
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>
              {monthLabel}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Il te reste{' '}
              <span className="text-gradient-mint tabular-nums">
                <AnimatedNumber value={summary.leftover} format={n => formatFCFA(Math.round(n))} />
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className={`pill ${verdict.bandTone === 'good' ? 'pill-mint' : verdict.bandTone === 'warn' ? 'pill-gold' : 'pill-coral'}`}>
              <span className={`dot ${verdict.bandTone === 'good' ? 'dot-mint' : verdict.bandTone === 'warn' ? 'dot-gold' : 'dot-coral'}`} />
              Santé {verdict.band}
            </span>
          </div>
        </div>
      </Reveal>

      {/* Grille principale */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Colonne gauche : flux + KPI */}
        <div className="lg:col-span-2 space-y-4">
          {/* Carte flux du mois */}
          <Reveal>
            <div className="glass-strong p-6 relative overflow-hidden">
              <div
                className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, var(--mint-500), transparent 70%)', opacity: 0.1 }}
              />
              <div className="relative">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.14em] mb-1.5" style={{ color: 'var(--text-lo)' }}>
                      Flux du mois
                    </p>
                    <p className="text-3xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                      <AnimatedNumber value={summary.incomeTotal} format={n => new Intl.NumberFormat('fr-FR').format(Math.round(n))} />
                      <span className="text-sm font-medium ml-1.5" style={{ color: 'var(--text-lo)' }}>FCFA</span>
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-lo)' }}>
                      {data.incomes.filter(i => i.active).length} source{data.incomes.filter(i => i.active).length > 1 ? 's' : ''} de revenu
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1.5 justify-end mb-1">
                      <span
                        className="text-xs font-bold"
                        style={{ color: trend <= 0 ? 'var(--mint-400)' : 'var(--coral-400)' }}
                      >
                        {trend <= 0 ? '↓' : '↑'} {Math.abs(trend).toFixed(0)} %
                      </span>
                      <span className="text-[0.66rem]" style={{ color: 'var(--text-lo)' }}>vs mois dernier</span>
                    </div>
                    <Sparkline
                      data={series.map(s => s.variable)}
                      width={130}
                      height={44}
                      color="var(--violet-400)"
                    />
                  </div>
                </div>

                <FlowBar income={summary.incomeTotal} fixed={summary.fixedTotal} variable={summary.variableTotal} />
              </div>
            </div>
          </Reveal>

          {/* KPI tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KpiTile label="Revenu" value={summary.incomeTotal} accent="sky" icon="↙" delay={40} />
            <KpiTile
              label="Charges fixes"
              value={summary.fixedTotal}
              accent="gold"
              icon="◆"
              sub={`${summary.fixedRatio.toFixed(0)} % du revenu`}
              delay={100}
            />
            <KpiTile
              label="Variables"
              value={summary.variableTotal}
              accent="violet"
              icon="◇"
              sub={`${summary.variableRatio.toFixed(0)} % du revenu`}
              delay={160}
            />
            <KpiTile
              label="Épargne"
              value={summary.savingsTotal}
              accent="mint"
              icon="✦"
              sub={`${data.savingsGoals.length} projet${data.savingsGoals.length > 1 ? 's' : ''}`}
              delay={220}
            />
          </div>

          {/* Répartition + tendance */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Reveal delay={80}>
              <SectionCard title="Où part le variable" subtitle="Ce mois-ci, par catégorie">
                {donutSegments.length > 0 ? (
                  <div className="flex items-center gap-5">
                    <Donut
                      segments={donutSegments}
                      size={140}
                      thickness={18}
                      centerValue={formatFCFA(summary.variableTotal).replace(' FCFA', '')}
                      centerLabel="FCFA"
                    />
                    <div className="flex-1 space-y-1.5 min-w-0">
                      {donutSegments.map(s => (
                        <div key={s.label} className="flex items-center gap-2 min-w-0">
                          <span className="rounded-full flex-shrink-0" style={{ width: 7, height: 7, background: s.color }} />
                          <span className="text-[0.72rem] truncate flex-1" style={{ color: 'var(--text-mid)' }}>{s.label}</span>
                          <span className="text-[0.7rem] font-semibold tabular-nums flex-shrink-0" style={{ color: 'var(--text-lo)' }}>
                            {((s.value / (summary.variableTotal || 1)) * 100).toFixed(0)} %
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs py-6 text-center" style={{ color: 'var(--text-lo)' }}>Aucune dépense ce mois</p>
                )}
              </SectionCard>
            </Reveal>

            <Reveal delay={140}>
              <SectionCard
                title="6 derniers mois"
                subtitle="Fixes vs variables"
                action={
                  <button onClick={() => onNavigate('bilan')} className="text-[0.72rem] font-semibold transition-colors" style={{ color: 'var(--mint-300)' }}>
                    Bilan 12 mois →
                  </button>
                }
              >
                <MonthlyBars series={series} />
                <div className="flex gap-4 mt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full" style={{ width: 7, height: 7, background: 'var(--gold-400)' }} />
                    <span className="text-[0.66rem]" style={{ color: 'var(--text-lo)' }}>Fixes</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full" style={{ width: 7, height: 7, background: 'var(--violet-400)' }} />
                    <span className="text-[0.66rem]" style={{ color: 'var(--text-lo)' }}>Variables</span>
                  </div>
                </div>
              </SectionCard>
            </Reveal>
          </div>

          {/* Objectifs */}
          {data.savingsGoals.length > 0 && (
            <Reveal delay={100}>
              <SectionCard
                title="Tes projets"
                subtitle="Chaque franc compte"
                action={
                  <button onClick={() => onNavigate('savings')} className="text-[0.72rem] font-semibold transition-colors" style={{ color: 'var(--mint-300)' }}>
                    Tout voir →
                  </button>
                }
              >
                <div className="space-y-4">
                  {data.savingsGoals.map((g, i) => {
                    const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
                    return (
                      <div key={g.id} className="group">
                        <div className="flex items-baseline justify-between mb-1.5">
                          <span className="text-[0.82rem] font-medium flex items-center gap-2">
                            <span className="rounded-full" style={{ width: 8, height: 8, background: g.color }} />
                            {g.name}
                          </span>
                          <span className="text-[0.72rem] tabular-nums" style={{ color: 'var(--text-lo)' }}>
                            {formatFCFA(g.currentAmount)} / {formatFCFA(g.targetAmount)}
                          </span>
                        </div>
                        <ProgressBar value={pct} color={g.color} height={7} delay={i * 120} />
                        <p className="text-[0.66rem] mt-1" style={{ color: 'var(--text-lo)' }}>
                          {pct.toFixed(0)} % — reste {formatFCFA(Math.max(0, g.targetAmount - g.currentAmount))}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            </Reveal>
          )}
        </div>

        {/* Colonne droite : coach + score */}
        <div className="space-y-4">
          <Reveal delay={60}>
            <CoachPanel data={data} />
          </Reveal>

          <Reveal delay={120}>
            <SectionCard title="Score de santé" subtitle="Calculé sur 4 piliers">
              <div className="flex items-center gap-5">
                <ScoreRing score={verdict.score} tone={verdict.bandTone} size={132} stroke={11} label="/100" />
                <div className="flex-1 space-y-3">
                  <HealthMeter
                    label="Épargne"
                    value={Math.max(0, summary.savingsRate)}
                    target="Objectif 20 %"
                    tone={summary.savingsRate >= 20 ? 'good' : summary.savingsRate >= 10 ? 'warn' : 'bad'}
                  />
                  <HealthMeter
                    label="Charges fixes"
                    value={summary.fixedRatio}
                    target="Max 50 %"
                    tone={summary.fixedRatio <= 50 ? 'good' : summary.fixedRatio <= 70 ? 'warn' : 'bad'}
                  />
                  <HealthMeter
                    label="Variables"
                    value={summary.variableRatio}
                    target="Max 30 %"
                    tone={summary.variableRatio <= 30 ? 'good' : summary.variableRatio <= 40 ? 'warn' : 'bad'}
                  />
                </div>
              </div>
            </SectionCard>
          </Reveal>

          <Reveal delay={180}>
            <SectionCard title="Cap sur la fin du mois" subtitle={`Verre rempli à ${Math.min(100, Math.round((summary.variableTotal / (summary.variableTotal + Math.max(0, summary.leftover) || 1)) * 100))} %`}>
              <div className="flex flex-col items-center">
                <RadialGauge value={summary.leftover} max={summary.incomeTotal - summary.fixedTotal || 1} size={200} />
                <div className="grid grid-cols-2 gap-2 w-full mt-2">
                  <div className="rounded-lg p-2.5 text-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <p className="text-[0.6rem] uppercase tracking-wider mb-0.5" style={{ color: 'var(--text-lo)' }}>Dépensé</p>
                    <p className="text-[0.82rem] font-bold tabular-nums">{formatFCFA(summary.variableTotal)}</p>
                  </div>
                  <div className="rounded-lg p-2.5 text-center" style={{ background: 'rgba(23,209,138,0.08)' }}>
                    <p className="text-[0.6rem] uppercase tracking-wider mb-0.5" style={{ color: 'var(--mint-300)' }}>Disponible</p>
                    <p className="text-[0.82rem] font-bold tabular-nums" style={{ color: 'var(--mint-300)' }}>
                      {formatFCFA(Math.max(0, summary.leftover))}
                    </p>
                  </div>
                </div>
              </div>
            </SectionCard>
          </Reveal>

          {/* Prélèvements à venir */}
          {upcomingFixed.length > 0 && (
            <Reveal delay={220}>
              <SectionCard title="À venir" subtitle="Prochains prélèvements">
                <div className="space-y-2">
                  {upcomingFixed.map(f => (
                    <div
                      key={f.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg transition-colors duration-300"
                      style={{ background: 'rgba(255,255,255,0.03)' }}
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex flex-col items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(255,201,97,0.12)', border: '1px solid rgba(255,201,97,0.22)' }}
                      >
                        <span className="text-[0.68rem] font-bold leading-none" style={{ color: 'var(--gold-400)' }}>{f.dayOfMonth}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.78rem] font-medium truncate">{f.label}</p>
                        <p className="text-[0.64rem]" style={{ color: 'var(--text-lo)' }}>dans {Math.max(0, f.dayOfMonth - new Date().getDate())} j</p>
                      </div>
                      <span className="text-[0.76rem] font-semibold tabular-nums flex-shrink-0">{formatFCFA(f.amount)}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </Reveal>
          )}
        </div>
      </div>
    </div>
  );
}
