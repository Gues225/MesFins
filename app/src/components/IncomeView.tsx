import { useState } from 'react';
import { useStore } from '../store';
import { formatFCFA, computeSummary } from '../utils';
import { Reveal } from '../lib/motion';
import { SectionCard, EmptyState, KpiTile } from './ui/Primitives';

export default function IncomeView() {
  const { data, addIncome, deleteIncome, updateIncome } = useStore();
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [recurrence, setRecurrence] = useState<'monthly' | 'one-off'>('monthly');

  const summary = computeSummary(data);
  const total = data.incomes.filter(i => i.active).reduce((s, i) => s + i.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !amount) return;
    addIncome({ label: label.trim(), amount: parseInt(amount, 10), recurrence, active: true });
    setLabel('');
    setAmount('');
  };

  return (
    <div className="space-y-5">
      <Reveal>
        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>
            Ce qui entre
          </p>
          <h1 className="text-2xl font-bold">
            <span className="tabular-nums text-gradient-mint">{formatFCFA(total)}</span>
            <span className="text-sm font-normal ml-2" style={{ color: 'var(--text-lo)' }}>de revenu net mensuel</span>
          </h1>
        </div>
      </Reveal>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiTile label="Revenus actifs" value={total} accent="mint" icon="↙" delay={40} />
        <KpiTile label="Charges fixes" value={summary.fixedTotal} accent="gold" icon="◆" delay={80} />
        <KpiTile
          label="Après charges fixes"
          value={summary.incomeTotal - summary.fixedTotal}
          accent="sky"
          icon="→"
          delay={120}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal delay={60}>
          <SectionCard title="Ajouter un revenu" subtitle="Salaire, freelance, rente, aide familiale">
            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="label">Libellé</label>
                <input
                  value={label}
                  onChange={e => setLabel(e.target.value)}
                  placeholder="Salaire net, Freelance…"
                  className="field"
                />
              </div>
              <div>
                <label className="label">Montant mensuel</label>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0"
                    className="field"
                    style={{ fontSize: '1.1rem', fontWeight: 700, paddingRight: '4rem' }}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[0.76rem]" style={{ color: 'var(--text-lo)' }}>
                    FCFA
                  </span>
                </div>
              </div>
              <div>
                <label className="label">Nature</label>
                <div className="flex gap-2">
                  {([
                    ['monthly', 'Récurrent'],
                    ['one-off', 'Ponctuel'],
                  ] as const).map(([v, l]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setRecurrence(v)}
                      className="flex-1 py-2 rounded-lg text-[0.78rem] font-medium transition-all duration-300"
                      style={{
                        background: recurrence === v ? 'rgba(23,209,138,0.14)' : 'rgba(255,255,255,0.035)',
                        border: `1px solid ${recurrence === v ? 'rgba(71,230,168,0.45)' : 'var(--stroke)'}`,
                        color: recurrence === v ? 'var(--mint-300)' : 'var(--text-lo)',
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={!label.trim() || !amount}
                className="btn btn-primary w-full"
                style={{ opacity: !label.trim() || !amount ? 0.4 : 1 }}
              >
                Ajouter
              </button>
            </form>
          </SectionCard>
        </Reveal>

        <Reveal delay={120}>
          <SectionCard title="Tes sources de revenu" subtitle="Désactive une source sans la supprimer">
            {data.incomes.length === 0 ? (
              <EmptyState
                icon="↙"
                title="Aucun revenu renseigné"
                body="Commence par ton salaire net. C'est la seule donnée indispensable pour calculer ton safe to spend."
              />
            ) : (
              <div className="space-y-2">
                {data.incomes.map((inc, i) => (
                  <div
                    key={inc.id}
                    className="flex items-center gap-3 p-3 rounded-xl group transition-colors duration-300 anim-fade-up"
                    style={{ background: 'rgba(255,255,255,0.03)', animationDelay: `${i * 40}ms` }}
                  >
                    <button
                      onClick={() => updateIncome(inc.id, { active: !inc.active })}
                      className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-300"
                      style={{
                        background: inc.active ? 'var(--mint-400)' : 'transparent',
                        border: inc.active ? '1px solid transparent' : '1.5px solid var(--stroke-strong)',
                        color: '#04140e',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                      }}
                      aria-label={inc.active ? 'Désactiver' : 'Activer'}
                    >
                      {inc.active ? '✓' : ''}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-[0.84rem] font-medium truncate transition-opacity"
                        style={{ opacity: inc.active ? 1 : 0.45, textDecoration: inc.active ? 'none' : 'line-through' }}
                      >
                        {inc.label}
                      </p>
                      <p className="text-[0.66rem]" style={{ color: 'var(--text-lo)' }}>
                        {inc.recurrence === 'monthly' ? 'Récurrent' : 'Ponctuel'}
                        {!inc.active && ' · désactivé'}
                      </p>
                    </div>
                    <span
                      className="text-[0.84rem] font-bold tabular-nums flex-shrink-0"
                      style={{ opacity: inc.active ? 1 : 0.4 }}
                    >
                      {formatFCFA(inc.amount)}
                    </span>
                    <button
                      onClick={() => deleteIncome(inc.id)}
                      className="w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      style={{ color: 'var(--coral-400)', fontSize: '0.7rem' }}
                      aria-label="Supprimer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </Reveal>
      </div>
    </div>
  );
}
