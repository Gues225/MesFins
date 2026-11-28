import { useState } from 'react';
import { useStore } from '../store';
import { formatFCFA } from '../utils';
import { Reveal } from '../lib/motion';
import { SectionCard } from './ui/Primitives';

const CAT_COLORS = ['#47e6a8', '#a78bfa', '#ffc961', '#5fb8ff', '#ff8a7a', '#7cf5c4', '#ff9f6e', '#9d8cff'];
const CAT_ICONS = ['🏠', '⚡', '📱', '🛡️', '💳', '📺', '📋', '🎓', '🛒', '🚗', '💊', '🧴', '👕', '🎉', '📚', '📦', '🍽️', '✈️', '🎁', '🏋️'];

export default function SettingsView({ onLoadDemo }: { onLoadDemo?: () => void }) {
  const { data, updateThreshold, resetData, updateCategory, addCategory, deleteCategory } = useStore();
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'fixed' | 'variable'>('variable');
  const [exported, setExported] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mesfins-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2600);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory({
      name: newCatName.trim(),
      type: newCatType,
      color: CAT_COLORS[data.categories.length % CAT_COLORS.length],
      icon: CAT_ICONS[data.categories.length % CAT_ICONS.length],
      monthlyBudget: 0,
      isDefault: false,
    });
    setNewCatName('');
  };

  const thresholds = [
    { type: 'min_balance' as const, label: 'Seuil minimum de compte', hint: 'Alerte sous ce montant', unit: 'FCFA' },
    { type: 'max_expense_pct' as const, label: 'Dépenses variables max', hint: 'Alerte au-delà', unit: '%' },
    { type: 'min_savings_rate' as const, label: 'Taux d\'épargne cible', hint: 'Alerte en dessous', unit: '%' },
  ];

  return (
    <div className="space-y-5">
      <Reveal>
        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>Réglages</p>
          <h1 className="text-2xl font-bold">Paramètres</h1>
        </div>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Seuils */}
        <Reveal delay={40}>
          <SectionCard title="Seuils et alertes" subtitle="Le coach s'appuie sur ces valeurs">
            <div className="space-y-3">
              {thresholds.map(t => {
                const th = data.thresholds.find(x => x.type === t.type);
                if (!th) return null;
                return (
                  <div key={t.type} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-[0.8rem] font-medium">{t.label}</p>
                      <p className="text-[0.64rem]" style={{ color: 'var(--text-lo)' }}>{t.hint}</p>
                    </div>
                    <div className="relative flex-shrink-0">
                      <input
                        type="number"
                        value={th.value}
                        onChange={e => updateThreshold(th.id, { value: parseInt(e.target.value, 10) || 0 })}
                        className="field"
                        style={{ width: 100, paddingRight: '2.4rem', fontSize: '0.82rem', padding: '0.45rem 2.4rem 0.45rem 0.7rem' }}
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[0.6rem]" style={{ color: 'var(--text-lo)' }}>
                        {t.unit}
                      </span>
                    </div>
                    <button
                      onClick={() => updateThreshold(th.id, { enabled: !th.enabled })}
                      className="relative flex-shrink-0 rounded-full transition-colors duration-300"
                      style={{ width: 38, height: 21, background: th.enabled ? 'var(--mint-400)' : 'rgba(255,255,255,0.12)' }}
                      aria-label={th.enabled ? 'Désactiver' : 'Activer'}
                    >
                      <span
                        className="absolute top-0.5 rounded-full transition-all duration-300"
                        style={{
                          width: 17,
                          height: 17,
                          background: th.enabled ? '#04140e' : 'var(--text-lo)',
                          left: th.enabled ? 19 : 2,
                        }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </Reveal>

        {/* Catégories */}
        <Reveal delay={80}>
          <SectionCard title="Catégories" subtitle="Budgets et personnalisation">
            <form onSubmit={handleAddCategory} className="flex gap-2 mb-3.5">
              <input
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                placeholder="Nouvelle catégorie"
                className="field flex-1"
                style={{ fontSize: '0.82rem' }}
              />
              <select
                value={newCatType}
                onChange={e => setNewCatType(e.target.value as 'fixed' | 'variable')}
                className="field"
                style={{ width: 100, fontSize: '0.78rem' }}
              >
                <option value="variable">Variable</option>
                <option value="fixed">Fixe</option>
              </select>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
                +
              </button>
            </form>

            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {data.categories.map(c => (
                <div key={c.id} className="flex items-center gap-2.5 p-2 rounded-lg group" style={{ background: 'rgba(255,255,255,0.025)' }}>
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
                    style={{ background: `${c.color}1f`, border: `1px solid ${c.color}38` }}
                  >
                    {c.icon}
                  </span>
                  <span className="text-[0.78rem] flex-1 truncate">{c.name}</span>
                  {c.type === 'variable' && (
                    <div className="relative flex-shrink-0">
                      <input
                        type="number"
                        value={c.monthlyBudget || ''}
                        onChange={e => updateCategory(c.id, { monthlyBudget: parseInt(e.target.value, 10) || 0 })}
                        placeholder="budget"
                        className="field"
                        style={{ width: 82, fontSize: '0.7rem', padding: '0.3rem 0.55rem' }}
                      />
                    </div>
                  )}
                  {!c.isDefault && (
                    <button
                      onClick={() => deleteCategory(c.id)}
                      className="opacity-0 group-hover:opacity-100 transition-all text-[0.66rem]"
                      style={{ color: 'var(--coral-400)' }}
                      aria-label="Supprimer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
        </Reveal>

        {/* Données */}
        <Reveal delay={120}>
          <SectionCard title="Mes données" subtitle="100 % sur cet appareil">
            <div className="space-y-2.5">
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-between p-3 rounded-xl transition-colors duration-300 hover:bg-white/[0.05]"
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                <div className="text-left">
                  <p className="text-[0.8rem] font-medium">Exporter en JSON</p>
                  <p className="text-[0.64rem]" style={{ color: 'var(--text-lo)' }}>Sauvegarde complète de tes données</p>
                </div>
                <span className="text-[0.72rem] font-semibold" style={{ color: exported ? 'var(--mint-300)' : 'var(--text-mid)' }}>
                  {exported ? '✓ Téléchargé' : 'Exporter'}
                </span>
              </button>

              {onLoadDemo && (
                <button
                  onClick={onLoadDemo}
                  className="w-full flex items-center justify-between p-3 rounded-xl transition-colors duration-300 hover:bg-white/[0.05]"
                  style={{ background: 'rgba(255,255,255,0.03)' }}
                >
                  <div className="text-left">
                    <p className="text-[0.8rem] font-medium">Charger la démo</p>
                    <p className="text-[0.64rem]" style={{ color: 'var(--text-lo)' }}>Remplace tes données par un exemple</p>
                  </div>
                  <span className="text-[0.72rem] font-semibold" style={{ color: 'var(--gold-400)' }}>Charger</span>
                </button>
              )}

              <div
                className="p-3 rounded-xl"
                style={{ background: 'rgba(244,82,61,0.07)', border: '1px solid rgba(244,82,61,0.2)' }}
              >
                <p className="text-[0.8rem] font-medium mb-1" style={{ color: 'var(--coral-400)' }}>Réinitialiser</p>
                <p className="text-[0.64rem] mb-2.5" style={{ color: 'var(--text-lo)' }}>
                  Efface définitivement toutes les données locales.
                </p>
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="text-[0.74rem] font-semibold px-3 py-1.5 rounded-lg"
                    style={{ background: 'rgba(244,82,61,0.16)', color: 'var(--coral-400)' }}
                  >
                    Réinitialiser
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => { resetData(); setConfirmReset(false); }}
                      className="text-[0.74rem] font-semibold px-3 py-1.5 rounded-lg"
                      style={{ background: 'var(--coral-400)', color: '#1a0500' }}
                    >
                      Confirmer
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="text-[0.74rem] px-3 py-1.5 rounded-lg"
                      style={{ color: 'var(--text-lo)' }}
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </div>
            </div>
          </SectionCard>
        </Reveal>

        {/* Confidentialité */}
        <Reveal delay={160}>
          <SectionCard title="Confidentialité" subtitle="Ce que nous ne faisons pas">
            <div className="space-y-2.5">
              {[
                ['Aucun serveur', 'Tes données ne quittent jamais ton appareil.'],
                ['Aucun compte', 'Pas d\'email, pas de mot de passe, pas de profil.'],
                ['Aucune publicité', 'Pas de tracker, pas de revente de données.'],
                ['Aucune connexion bancaire', 'Rien à autoriser, rien à exposer.'],
              ].map(([t, d]) => (
                <div key={t} className="flex items-start gap-2.5">
                  <span style={{ color: 'var(--mint-400)', fontSize: '0.72rem', marginTop: 2 }}>✓</span>
                  <div>
                    <p className="text-[0.78rem] font-medium">{t}</p>
                    <p className="text-[0.66rem]" style={{ color: 'var(--text-lo)' }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex items-center justify-between text-[0.66rem]" style={{ borderColor: 'var(--stroke)', color: 'var(--text-lo)' }}>
              <span>MesFins v1.0 · {formatFCFA(0).replace('0 FCFA', '').trim()}{data.currency}</span>
              <span>Créé le {new Date(data.createdAt).toLocaleDateString('fr-FR')}</span>
            </div>
          </SectionCard>
        </Reveal>
      </div>
    </div>
  );
}
