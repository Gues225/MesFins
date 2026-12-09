import { useState, useEffect } from 'react';
import { useStore } from './store';
import { computeSummary, formatFCFA } from './utils';
import { buildVerdict } from './lib/coach';
import Dashboard from './components/Dashboard';
import IncomeView from './components/IncomeView';
import FixedExpensesView from './components/FixedExpensesView';
import VariableExpensesView from './components/VariableExpensesView';
import SavingsView from './components/SavingsView';
import SettingsView from './components/SettingsView';
import InsightsView from './components/coach/InsightsView';
import MonthlyReportView from './components/bilan/MonthlyReportView';
import Onboarding from './components/Onboarding';
import Landing from './components/landing/Landing';

export type Tab = 'dashboard' | 'bilan' | 'insights' | 'income' | 'fixed' | 'variable' | 'savings' | 'settings';

const NAV: { id: Tab; label: string; short: string; icon: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord', short: 'Accueil', icon: '◧' },
  { id: 'bilan', label: 'Bilan du mois', short: 'Bilan', icon: '▤' },
  { id: 'insights', label: 'Coach & conseils', short: 'Coach', icon: '✦' },
  { id: 'income', label: 'Revenus', short: 'Revenus', icon: '↙' },
  { id: 'fixed', label: 'Charges fixes', short: 'Fixes', icon: '◆' },
  { id: 'variable', label: 'Dépenses', short: 'Dépenses', icon: '◇' },
  { id: 'savings', label: 'Épargne', short: 'Épargne', icon: '◎' },
  { id: 'settings', label: 'Paramètres', short: 'Réglages', icon: '⚙' },
];

/* Barre mobile : 6 entrées principales */
const MOBILE_NAV = NAV.filter(n => ['dashboard', 'bilan', 'insights', 'variable', 'savings', 'settings'].includes(n.id));

function AppShell({ onExit }: { onExit: () => void }) {
  const { data, isDemo, loadDemo, resetData } = useStore();
  const [tab, setTab] = useState<Tab>('dashboard');

  const summary = computeSummary(data);
  const verdict = buildVerdict(data);
  const urgentCount = verdict.insights.filter(i => i.tone === 'bad').length;

  // Scroll en haut à chaque changement d'onglet
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  return (
    <div className="min-h-screen relative z-10 flex flex-col">
      {/* En-tête */}
      <header
        className="sticky top-0 z-40 transition-all duration-400"
        style={{
          background: 'rgba(7, 11, 20, 0.78)',
          backdropFilter: 'blur(20px) saturate(1.3)',
          borderBottom: '1px solid var(--stroke)',
        }}
      >
        <div className="mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-4" style={{ maxWidth: 'var(--shell-max)' }}>
          {/* Logo */}
          <button onClick={() => setTab('dashboard')} className="flex items-center gap-2.5 group">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-500 group-hover:rotate-[10deg]"
              style={{ background: 'linear-gradient(135deg, var(--mint-300), var(--mint-600))' }}
            >
              <span style={{ color: '#04140e', fontWeight: 800, fontSize: '0.95rem' }}>M</span>
            </div>
            <span className="font-bold hidden sm:block" style={{ fontFamily: 'var(--font-display)' }}>MesFins</span>
            {isDemo && (
              <span className="pill pill-gold hidden sm:inline-flex" style={{ fontSize: '0.58rem', padding: '0.12rem 0.45rem' }}>
                démo
              </span>
            )}
          </button>

          {/* Nav desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV.map(n => {
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className="relative px-3 py-2 text-[0.82rem] font-medium rounded-lg transition-all duration-300"
                  style={{ color: active ? 'var(--text-hi)' : 'var(--text-lo)' }}
                >
                  {active && (
                    <span
                      className="absolute inset-0 rounded-lg anim-fade-in"
                      style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid var(--stroke)' }}
                    />
                  )}
                  <span className="relative flex items-center gap-1.5">
                    {n.label}
                    {n.id === 'insights' && urgentCount > 0 && (
                      <span
                        className="w-4 h-4 rounded-full flex items-center justify-center text-[0.55rem] font-bold"
                        style={{ background: 'var(--coral-400)', color: '#1a0500' }}
                      >
                        {urgentCount}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Reste à vivre */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[0.6rem] uppercase tracking-[0.1em]" style={{ color: 'var(--text-lo)' }}>Reste à vivre</p>
              <p
                className="text-[0.95rem] font-bold tabular-nums leading-tight"
                style={{ color: summary.leftover >= 0 ? 'var(--mint-300)' : 'var(--coral-400)' }}
              >
                {formatFCFA(summary.leftover)}
              </p>
            </div>
            <button
              onClick={onExit}
              className="text-[0.75rem] px-2.5 py-1.5 rounded-lg transition-colors duration-300"
              style={{ border: '1px solid var(--stroke)', color: 'var(--text-lo)' }}
              title="Retour à l'accueil"
            >
              ⌂
            </button>
          </div>
        </div>
      </header>

      {/* Bandeau démo */}
      {isDemo && (
        <div
          className="px-4 py-2 text-[0.72rem] flex items-center justify-center gap-2 flex-wrap"
          style={{ background: 'rgba(245,165,36,0.1)', borderBottom: '1px solid rgba(245,165,36,0.2)', color: 'var(--gold-400)' }}
        >
          <span>Tu explores une démo avec des données fictives.</span>
          <button
            onClick={() => { resetData(); setTab('income'); }}
            className="font-semibold underline underline-offset-2 hover:opacity-80"
          >
            Démarrer avec mes données
          </button>
        </div>
      )}

      {/* Contenu */}
      <main className="flex-1 mx-auto w-full px-4 sm:px-5 py-6 pb-28 lg:pb-10" style={{ maxWidth: 'var(--shell-max)' }}>
        <div key={tab} className="view-enter">
          {tab === 'dashboard' && <Dashboard data={data} onNavigate={t => setTab(t as Tab)} />}
          {tab === 'bilan' && <MonthlyReportView />}
          {tab === 'insights' && <InsightsView data={data} />}
          {tab === 'income' && <IncomeView />}
          {tab === 'fixed' && <FixedExpensesView />}
          {tab === 'variable' && <VariableExpensesView />}
          {tab === 'savings' && <SavingsView />}
          {tab === 'settings' && <SettingsView onLoadDemo={loadDemo} />}
        </div>
      </main>

      {/* Pied de page desktop */}
      <footer className="hidden lg:block text-center text-[0.68rem] py-5" style={{ color: 'var(--text-lo)' }}>
        MesFins · Tes données restent sur ton appareil · {isDemo ? 'Mode démo' : 'Stockage local'}
      </footer>

      {/* Barre de navigation mobile */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40"
        style={{
          background: 'rgba(7, 11, 20, 0.92)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid var(--stroke)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div className="flex items-stretch justify-around px-2 py-2">
          {MOBILE_NAV.map(n => {
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl relative flex-1 transition-all duration-300"
                style={{ color: active ? 'var(--mint-300)' : 'var(--text-lo)' }}
              >
                {active && (
                  <span
                    className="absolute inset-0 rounded-xl anim-fade-in"
                    style={{ background: 'rgba(23,209,138,0.1)' }}
                  />
                )}
                <span className="relative text-[0.95rem]">{n.icon}</span>
                <span className="relative text-[0.58rem] font-medium">{n.short}</span>
                {n.id === 'insights' && urgentCount > 0 && !active && (
                  <span
                    className="absolute top-1 right-3 w-1.5 h-1.5 rounded-full"
                    style={{ background: 'var(--coral-400)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bouton d'action flottant (saisie rapide) */}
      {tab !== 'variable' && (
        <button
          onClick={() => setTab('variable')}
          className="lg:hidden fixed z-40 rounded-full flex items-center justify-center transition-transform duration-300 active:scale-90"
          style={{
            right: 18,
            bottom: 84,
            width: 52,
            height: 52,
            background: 'linear-gradient(135deg, var(--mint-300), var(--mint-600))',
            color: '#04140e',
            boxShadow: '0 10px 30px -8px rgba(23,209,138,0.7)',
            fontSize: '1.3rem',
            fontWeight: 600,
          }}
          aria-label="Ajouter une dépense"
        >
          +
        </button>
      )}
    </div>
  );
}

/* ============================================================
   Racine : landing → app
   ============================================================ */

export default function App() {
  const { hasOnboarded } = useStore();
  const [view, setView] = useState<'landing' | 'app'>(hasOnboarded ? 'app' : 'landing');

  if (view === 'landing') {
    return (
      <>
        <div className="aurora" />
        <div className="grain" />
        <Landing onEnter={() => setView('app')} />
      </>
    );
  }

  if (!hasOnboarded) {
    return (
      <>
        <div className="aurora" />
        <div className="grain" />
        <Onboarding />
      </>
    );
  }

  return (
    <>
      <div className="aurora" />
      <div className="grain" />
      <AppShell onExit={() => setView('landing')} />
    </>
  );
}
