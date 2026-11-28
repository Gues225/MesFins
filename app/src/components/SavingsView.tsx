import { useState } from 'react';
import { useStore } from '../store';
import { formatFCFA } from '../utils';
import { Reveal, ProgressBar, burstConfetti } from '../lib/motion';
import { SectionCard, EmptyState } from './ui/Primitives';

export default function SavingsView() {
  const { data, addSavingsGoal, deleteSavingsGoal, addSavingsAmount } = useStore();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [date, setDate] = useState('');
  const [color, setColor] = useState('#47e6a8');
  const [addAmount, setAddAmount] = useState<Record<string, string>>({});

  const totalSaved = data.savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = data.savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
  const monthlyFixed = data.fixedExpenses.reduce((s, e) => s + e.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !target || !date) return;
    addSavingsGoal({
      name: name.trim(),
      targetAmount: parseInt(target, 10),
      targetDate: date,
      currentAmount: 0,
      color,
    });
    setName('');
    setTarget('');
    setDate('');
  };

  const handleAddAmount = (id: string, ev: React.MouseEvent) => {
    const amt = parseInt(addAmount[id] || '0', 10);
    if (amt > 0) {
      addSavingsAmount(id, amt);
      setAddAmount(prev => ({ ...prev, [id]: '' }));
      const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
      burstConfetti(r.left + r.width / 2, r.top + r.height / 2);
    }
  };

  const colors = ['#47e6a8', '#a78bfa', '#ffc961', '#5fb8ff', '#ff8a7a'];

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>
              Ce qui se construit
            </p>
            <h1 className="text-2xl font-bold">
              <span className="tabular-nums text-gradient">{formatFCFA(totalSaved)}</span>
              <span className="text-sm font-normal ml-2" style={{ color: 'var(--text-lo)' }}>
                épargnés sur {formatFCFA(totalTarget)}
              </span>
            </h1>
          </div>
        </div>
      </Reveal>

      {/* Fonds d'urgence */}
      {monthlyFixed > 0 && (
        <Reveal delay={40}>
          <div
            className="p-5 relative overflow-hidden"
            style={{
              borderRadius: 'var(--r-lg)',
              background: 'linear-gradient(135deg, rgba(95,184,255,0.1), rgba(23,209,138,0.08))',
              border: '1px solid rgba(95,184,255,0.22)',
            }}
          >
            <div className="flex flex-wrap items-center gap-5">
              <div className="text-2xl">🛡️</div>
              <div className="flex-1 min-w-[200px]">
                <p className="text-[0.82rem] font-semibold mb-1">Fonds de sécurité</p>
                <p className="text-[0.74rem]" style={{ color: 'var(--text-mid)' }}>
                  Cible : 3 mois de charges fixes, soit <strong style={{ color: 'var(--text-hi)' }}>{formatFCFA(monthlyFixed * 3)}</strong>
                </p>
              </div>
              <div className="flex gap-4">
                {[3, 6].map(m => (
                  <div key={m} className="text-center">
                    <p className="text-[0.6rem] uppercase tracking-wider" style={{ color: 'var(--text-lo)' }}>{m} mois</p>
                    <p className="text-[0.82rem] font-bold tabular-nums">{formatFCFA(monthlyFixed * m)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      )}

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal delay={80}>
          <SectionCard title="Nouveau projet" subtitle="Vacances, achat, formation, tontine">
            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="label">Nom du projet</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Voyage Dakar" className="field" />
              </div>
              <div>
                <label className="label">Montant cible</label>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={target}
                    onChange={e => setTarget(e.target.value)}
                    placeholder="0"
                    className="field"
                    style={{ paddingRight: '4rem' }}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[0.76rem]" style={{ color: 'var(--text-lo)' }}>
                    FCFA
                  </span>
                </div>
              </div>
              <div>
                <label className="label">Échéance</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="field" />
              </div>
              <div>
                <label className="label">Couleur</label>
                <div className="flex gap-2">
                  {colors.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className="rounded-full transition-transform duration-300"
                      style={{
                        width: 28,
                        height: 28,
                        background: c,
                        transform: color === c ? 'scale(1.18)' : 'scale(1)',
                        boxShadow: color === c ? `0 0 0 2px var(--ink-900), 0 0 0 4px ${c}` : 'none',
                      }}
                      aria-label={`Couleur ${c}`}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={!name.trim() || !target || !date}
                className="btn btn-primary w-full"
                style={{ opacity: !name.trim() || !target || !date ? 0.4 : 1 }}
              >
                Créer le projet
              </button>
            </form>
          </SectionCard>
        </Reveal>

        <Reveal delay={140}>
          <SectionCard title="Mes projets" subtitle="Alimente-les en un geste">
            {data.savingsGoals.length === 0 ? (
              <EmptyState
                icon="◎"
                title="Aucun projet pour l'instant"
                body="Un projet nommé change tout : on épargne mieux pour quelque chose que pour un chiffre abstrait."
              />
            ) : (
              <div className="space-y-3.5">
                {data.savingsGoals.map((g, i) => {
                  const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
                  const remaining = Math.max(0, g.targetAmount - g.currentAmount);
                  const monthsLeft = Math.max(1, Math.ceil((new Date(g.targetDate).getTime() - Date.now()) / (30 * 24 * 60 * 60 * 1000)));
                  const monthlyNeeded = Math.ceil(remaining / monthsLeft);
                  const done = pct >= 100;
                  return (
                    <div
                      key={g.id}
                      className="p-4 rounded-xl group transition-all duration-400 hover:translate-y-[-2px] anim-fade-up"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: `1px solid ${done ? 'rgba(71,230,168,0.3)' : 'var(--stroke)'}`,
                        animationDelay: `${i * 60}ms`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="min-w-0">
                          <p className="text-[0.88rem] font-semibold flex items-center gap-2">
                            <span className="rounded-full flex-shrink-0" style={{ width: 8, height: 8, background: g.color }} />
                            {g.name}
                            {done && <span className="pill pill-mint" style={{ fontSize: '0.55rem', padding: '0.08rem 0.4rem' }}>atteint</span>}
                          </p>
                          <p className="text-[0.66rem] mt-0.5" style={{ color: 'var(--text-lo)' }}>
                            {done ? 'Objectif accompli' : `${monthsLeft} mois restants · ${formatFCFA(monthlyNeeded)}/mois`}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteSavingsGoal(g.id)}
                          className="w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                          style={{ color: 'var(--coral-400)', fontSize: '0.7rem' }}
                          aria-label="Supprimer"
                        >
                          ✕
                        </button>
                      </div>

                      <ProgressBar value={pct} color={g.color} height={8} delay={i * 120} />

                      <div className="flex items-baseline justify-between mt-2 mb-3">
                        <span className="text-[0.7rem] tabular-nums" style={{ color: 'var(--text-mid)' }}>
                          {formatFCFA(g.currentAmount)} <span style={{ color: 'var(--text-lo)' }}>/ {formatFCFA(g.targetAmount)}</span>
                        </span>
                        <span className="text-[0.72rem] font-bold tabular-nums" style={{ color: g.color }}>{pct.toFixed(0)} %</span>
                      </div>

                      {!done && (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            inputMode="numeric"
                            placeholder="Montant"
                            value={addAmount[g.id] || ''}
                            onChange={e => setAddAmount(prev => ({ ...prev, [g.id]: e.target.value }))}
                            className="field flex-1"
                            style={{ fontSize: '0.8rem', padding: '0.45rem 0.7rem' }}
                          />
                          <button
                            onClick={ev => handleAddAmount(g.id, ev)}
                            className="btn btn-primary"
                            style={{ padding: '0.45rem 0.95rem', fontSize: '0.78rem' }}
                          >
                            + Épargner
                          </button>
                        </div>
                      )}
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
