import { useState } from 'react';
import { useStore } from '../store';
import { formatFCFA, categoryName, categoryIcon, computeSummary } from '../utils';
import { Reveal } from '../lib/motion';
import { SectionCard, EmptyState, KpiTile } from './ui/Primitives';

export default function FixedExpensesView() {
  const { data, addFixedExpense, deleteFixedExpense, toggleFixedPaid } = useStore();
  const [categoryId, setCategoryId] = useState('');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [dayOfMonth, setDayOfMonth] = useState('1');

  const fixedCats = data.categories.filter(c => c.type === 'fixed');
  const summary = computeSummary(data);
  const total = data.fixedExpenses.reduce((s, e) => s + e.amount, 0);
  const paid = data.fixedExpenses.filter(f => f.paid).reduce((s, f) => s + f.amount, 0);

  const sorted = [...data.fixedExpenses].sort((a, b) => a.dayOfMonth - b.dayOfMonth);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !label.trim() || !amount) return;
    addFixedExpense({
      categoryId,
      label: label.trim(),
      amount: parseInt(amount, 10),
      dayOfMonth: Math.min(31, Math.max(1, parseInt(dayOfMonth, 10) || 1)),
      recurrence: 'monthly',
      paid: false,
    });
    setLabel('');
    setAmount('');
  };

  return (
    <div className="space-y-5">
      <Reveal>
        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>
            Ce qui sort obligatoirement
          </p>
          <h1 className="text-2xl font-bold">
            <span className="tabular-nums text-gradient">{formatFCFA(total)}</span>
            <span className="text-sm font-normal ml-2" style={{ color: 'var(--text-lo)' }}>
              par mois · {summary.fixedRatio.toFixed(0)} % du revenu
            </span>
          </h1>
        </div>
      </Reveal>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiTile label="Total charges fixes" value={total} accent="gold" icon="◆" delay={40} />
        <KpiTile label="Déjà prélevé" value={paid} accent="mint" icon="✓" sub={`${data.fixedExpenses.length} charges`} delay={80} />
        <KpiTile label="Reste à prélever" value={total - paid} accent="coral" icon="◷" delay={120} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal delay={60}>
          <SectionCard title="Ajouter une charge fixe" subtitle="Loyer, énergie, abonnements, crédit">
            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="label">Catégorie</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="field">
                  <option value="">Choisir…</option>
                  {fixedCats.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Libellé</label>
                <input
                  value={label}
                  onChange={e => setLabel(e.target.value)}
                  placeholder="Loyer appartement…"
                  className="field"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Montant</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0"
                    className="field"
                  />
                </div>
                <div>
                  <label className="label">Jour de prélèvement</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={dayOfMonth}
                    onChange={e => setDayOfMonth(e.target.value)}
                    className="field"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={!categoryId || !label.trim() || !amount}
                className="btn btn-primary w-full"
                style={{ opacity: !categoryId || !label.trim() || !amount ? 0.4 : 1 }}
              >
                Ajouter la charge
              </button>
            </form>
          </SectionCard>
        </Reveal>

        <Reveal delay={120}>
          <SectionCard title="Calendrier des prélèvements" subtitle="Coche ce qui est déjà payé">
            {sorted.length === 0 ? (
              <EmptyState
                icon="◆"
                title="Aucune charge fixe"
                body="Ajoute ton loyer et tes factures : c'est ce qui définit ton plancher mensuel et rend le safe to spend fiable."
              />
            ) : (
              <div className="space-y-2">
                {sorted.map((f, i) => {
                  const overdue = !f.paid && f.dayOfMonth < new Date().getDate();
                  return (
                    <div
                      key={f.id}
                      className="flex items-center gap-3 p-3 rounded-xl group transition-all duration-300 anim-fade-up"
                      style={{
                        background: f.paid ? 'rgba(23,209,138,0.05)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${overdue ? 'rgba(255,138,122,0.28)' : 'transparent'}`,
                        animationDelay: `${i * 40}ms`,
                      }}
                    >
                      <button
                        onClick={() => toggleFixedPaid(f.id)}
                        className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-300"
                        style={{
                          background: f.paid ? 'var(--mint-400)' : 'transparent',
                          border: f.paid ? '1px solid transparent' : '1.5px solid var(--stroke-strong)',
                          color: '#04140e',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                        }}
                        aria-label={f.paid ? 'Marquer non payé' : 'Marquer payé'}
                      >
                        {f.paid ? '✓' : ''}
                      </button>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
                        style={{ background: 'rgba(255,201,97,0.12)', border: '1px solid rgba(255,201,97,0.2)' }}
                      >
                        {categoryIcon(data, f.categoryId)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.82rem] font-medium truncate">{f.label}</p>
                        <p className="text-[0.64rem]" style={{ color: overdue ? 'var(--coral-400)' : 'var(--text-lo)' }}>
                          {categoryName(data, f.categoryId)} · le {f.dayOfMonth}
                          {overdue && ' · en retard'}
                        </p>
                      </div>
                      <span
                        className="text-[0.82rem] font-bold tabular-nums flex-shrink-0"
                        style={{ opacity: f.paid ? 0.55 : 1 }}
                      >
                        {formatFCFA(f.amount)}
                      </span>
                      <button
                        onClick={() => deleteFixedExpense(f.id)}
                        className="w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                        style={{ color: 'var(--coral-400)', fontSize: '0.7rem' }}
                        aria-label="Supprimer"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </Reveal>
      </div>
    </div>
  );
}
