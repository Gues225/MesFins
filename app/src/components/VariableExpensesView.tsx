import { useState } from 'react';
import { useStore } from '../store';
import { formatFCFA, categoryName, categoryIcon } from '../utils';
import { Reveal, burstConfetti } from '../lib/motion';
import { SectionCard, EmptyState } from './ui/Primitives';

export default function VariableExpensesView() {
  const { data, addVariableExpense, deleteVariableExpense } = useStore();
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const varCats = data.categories.filter(c => c.type === 'variable');
  const now = new Date();
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthExpenses = data.variableExpenses
    .filter(e => e.date.startsWith(prefix))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const spentByCat = (catId: string) =>
    monthExpenses.filter(e => e.categoryId === catId).reduce((s, e) => s + e.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !categoryId) return;
    addVariableExpense({ categoryId, amount: parseInt(amount, 10), date, note: note.trim() });
    setJustAdded(categoryId);
    setTimeout(() => setJustAdded(null), 600);
    setAmount('');
    setNote('');
    setCategoryId('');
  };

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>
              Dépenses variables
            </p>
            <h1 className="text-2xl font-bold">
              <span className="tabular-nums">{formatFCFA(total)}</span>
              <span className="text-sm font-normal ml-2" style={{ color: 'var(--text-lo)' }}>
                ce mois · {monthExpenses.length} opération{monthExpenses.length > 1 ? 's' : ''}
              </span>
            </h1>
          </div>
        </div>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Saisie rapide */}
        <Reveal delay={60}>
          <SectionCard title="Saisie rapide" subtitle="Montant → catégorie → valider">
            <form onSubmit={handleAdd} className="space-y-4">
              {/* Montant : le champ roi */}
              <div>
                <label className="label">Montant</label>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0"
                    className="field"
                    style={{ fontSize: '1.6rem', fontWeight: 700, padding: '0.9rem 4.2rem 0.9rem 1rem', letterSpacing: '-0.02em' }}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[0.78rem] font-medium" style={{ color: 'var(--text-lo)' }}>
                    FCFA
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[1000, 2500, 5000, 10000, 25000].map(v => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAmount(String((Number(amount) || 0) + v))}
                      className="text-[0.7rem] px-2.5 py-1 rounded-full transition-all duration-300 hover:scale-105"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--stroke)', color: 'var(--text-mid)' }}
                    >
                      +{new Intl.NumberFormat('fr-FR').format(v)}
                    </button>
                  ))}
                  {amount && (
                    <button
                      type="button"
                      onClick={() => setAmount('')}
                      className="text-[0.7rem] px-2.5 py-1 rounded-full"
                      style={{ color: 'var(--coral-400)' }}
                    >
                      effacer
                    </button>
                  )}
                </div>
              </div>

              {/* Catégories en grille tactile */}
              <div>
                <label className="label">Catégorie</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {varCats.map(c => {
                    const active = categoryId === c.id;
                    const budget = c.monthlyBudget;
                    const spent = spentByCat(c.id);
                    const over = budget > 0 && spent > budget;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategoryId(c.id)}
                        className="relative flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all duration-300 hover:-translate-y-0.5"
                        style={{
                          background: active ? `${c.color}22` : 'rgba(255,255,255,0.035)',
                          border: `1px solid ${active ? c.color : 'var(--stroke)'}`,
                          transform: active ? 'scale(1.03)' : undefined,
                        }}
                      >
                        <span className="text-base">{c.icon}</span>
                        <span className="text-[0.58rem] font-medium leading-tight text-center px-0.5" style={{ color: active ? 'var(--text-hi)' : 'var(--text-lo)' }}>
                          {c.name.split(' /')[0]}
                        </span>
                        {over && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ background: 'var(--coral-400)' }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="field" />
                </div>
                <div>
                  <label className="label">Note</label>
                  <input
                    type="text"
                    placeholder="optionnel"
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    className="field"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!amount || !categoryId}
                className="btn btn-primary w-full"
                style={{ opacity: !amount || !categoryId ? 0.4 : 1 }}
                onClick={ev => {
                  if (amount && categoryId) {
                    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
                    burstConfetti(r.left + r.width / 2, r.top + r.height / 2);
                  }
                }}
              >
                Enregistrer la dépense
              </button>
            </form>
          </SectionCard>
        </Reveal>

        {/* Liste */}
        <Reveal delay={120}>
          <SectionCard title="Ce mois-ci" subtitle="Du plus récent au plus ancien">
            {monthExpenses.length === 0 ? (
              <EmptyState
                icon="◇"
                title="Aucune dépense ce mois"
                body="Enregistre ta première dépense à gauche — ça prend 3 secondes et ça alimente ton coach."
              />
            ) : (
              <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                {monthExpenses.map((exp, i) => {
                  const cat = data.categories.find(c => c.id === exp.categoryId);
                  const highlight = justAdded === exp.categoryId && i === 0;
                  return (
                    <div
                      key={exp.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl group transition-all duration-300 hover:bg-white/[0.05] anim-fade-up"
                      style={{
                        background: highlight ? 'rgba(23,209,138,0.1)' : 'rgba(255,255,255,0.025)',
                        animationDelay: `${Math.min(i * 25, 300)}ms`,
                      }}
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                        style={{ background: `${cat?.color ?? '#666'}1f`, border: `1px solid ${cat?.color ?? '#666'}38` }}
                      >
                        {categoryIcon(data, exp.categoryId)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.82rem] font-medium truncate">{categoryName(data, exp.categoryId)}</p>
                        <p className="text-[0.66rem] truncate" style={{ color: 'var(--text-lo)' }}>
                          {new Date(exp.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          {exp.note && ` · ${exp.note}`}
                        </p>
                      </div>
                      <span className="text-[0.82rem] font-bold tabular-nums flex-shrink-0">{formatFCFA(exp.amount)}</span>
                      <button
                        onClick={() => deleteVariableExpense(exp.id)}
                        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-500/20"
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

      {/* Budgets par catégorie */}
      {varCats.some(c => c.monthlyBudget > 0) && (
        <Reveal delay={160}>
          <SectionCard title="Budgets par catégorie" subtitle="Alerte automatique à 80 % et 100 %">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {varCats.filter(c => c.monthlyBudget > 0).map(c => {
                const spent = spentByCat(c.id);
                const pct = (spent / c.monthlyBudget) * 100;
                const tone = pct > 100 ? 'var(--coral-400)' : pct > 80 ? 'var(--gold-400)' : c.color;
                return (
                  <div key={c.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[0.76rem] font-medium flex items-center gap-1.5">
                        <span>{c.icon}</span> {c.name}
                      </span>
                      <span className="text-[0.68rem] tabular-nums" style={{ color: tone }}>
                        {pct.toFixed(0)} %
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          background: tone,
                          transition: 'width 1s cubic-bezier(0.22,1,0.36,1)',
                        }}
                      />
                    </div>
                    <p className="text-[0.64rem] mt-1" style={{ color: 'var(--text-lo)' }}>
                      {formatFCFA(spent)} sur {formatFCFA(c.monthlyBudget)}
                    </p>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </Reveal>
      )}
    </div>
  );
}
