import { useMemo, useState } from 'react';
import { useStore } from '../../store';
import { formatFCFA } from '../../utils';
import { Reveal } from '../../lib/motion';
import { SectionCard } from '../ui/Primitives';
import { HistoryBars } from '../charts/Charts';
import {
  buildMonthReport,
  compareWithPreviousMonth,
  currentMonthCursor,
  csvText,
  deltaLabel,
  lastMonths,
  monthKey,
  monthOfKey,
  reportToHTML,
  shiftMonth,
  type MonthCursor,
  type MonthReport,
  type ReportDelta,
} from '../../lib/reports';

function DeltaBadge({ delta, invert = false }: { delta: ReportDelta; invert?: boolean }) {
  if (delta.diff === 0) {
    return <span className="text-[0.66rem]" style={{ color: 'var(--text-lo)' }}>stable</span>;
  }
  const good = invert ? delta.diff < 0 : delta.diff > 0;
  return (
    <span
      className="text-[0.66rem] font-semibold tabular-nums"
      style={{ color: good ? 'var(--mint-400)' : 'var(--coral-400)' }}
    >
      {deltaLabel(delta)}
    </span>
  );
}

function StatCard({
  label,
  value,
  delta,
  invert = false,
  tone,
}: {
  label: string;
  value: string;
  delta: ReportDelta;
  invert?: boolean;
  tone?: string;
}) {
  return (
    <div className="glass p-4">
      <p className="text-[0.6rem] uppercase tracking-[0.12em]" style={{ color: 'var(--text-lo)' }}>{label}</p>
      <p className="text-lg font-bold tabular-nums mt-1.5" style={{ color: tone, fontFamily: 'var(--font-display)' }}>
        {value}
      </p>
      <div className="flex items-center gap-1.5 mt-1">
        <DeltaBadge delta={delta} invert={invert} />
        <span className="text-[0.62rem]" style={{ color: 'var(--text-lo)' }}>vs mois dernier</span>
      </div>
    </div>
  );
}

function CompareRow({
  label,
  current,
  previous,
  diff,
  invert,
  suffix = ' FCFA',
}: {
  label: string;
  current: number;
  previous: number;
  diff: number;
  invert?: boolean;
  suffix?: string;
}) {
  const good = diff === 0 ? null : invert ? diff < 0 : diff > 0;
  const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(Math.round(n));
  return (
    <div className="grid grid-cols-[1.3fr_1fr_1fr_auto] items-center gap-2 py-2 border-b last:border-0" style={{ borderColor: 'var(--stroke)' }}>
      <span className="text-[0.74rem]" style={{ color: 'var(--text-mid)' }}>{label}</span>
      <span className="text-[0.76rem] font-semibold tabular-nums text-right">{fmt(current)}{suffix}</span>
      <span className="text-[0.72rem] tabular-nums text-right" style={{ color: 'var(--text-lo)' }}>
        {fmt(previous)}{suffix}
      </span>
      <span
        className="text-[0.7rem] font-semibold tabular-nums text-right min-w-[64px]"
        style={{ color: good === null ? 'var(--text-lo)' : good ? 'var(--mint-400)' : 'var(--coral-400)' }}
      >
        {diff > 0 ? '+' : ''}{fmt(diff)}{suffix}
      </span>
    </div>
  );
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function printReport(report: MonthReport, html: string) {
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  iframe.setAttribute('aria-hidden', 'true');
  iframe.setAttribute('title', `Bilan ${report.label}`);
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => iframe.remove(), 2000);
    }
  }, 350);
}

export default function MonthlyReportView() {
  const { data, closeMonth, reopenMonth } = useStore();
  const [selected, setSelected] = useState<MonthCursor>(() => currentMonthCursor());
  const [showClose, setShowClose] = useState(false);
  const [note, setNote] = useState('');
  const [exported, setExported] = useState<null | 'csv' | 'pdf'>(null);

  const current = currentMonthCursor();
  const comparison = useMemo(() => compareWithPreviousMonth(data, selected), [data, selected]);
  const report = comparison.current;
  const closure = data.monthClosures.find(c => c.key === report.key);
  const months = useMemo(() => lastMonths(12), []);
  const history = months.map(m => buildMonthReport(data, m));

  const isCurrent = monthKey(selected) >= monthKey(current);
  const prev = shiftMonth(selected, -1);
  const next = shiftMonth(selected, 1);

  const flash = (kind: 'csv' | 'pdf') => {
    setExported(kind);
    window.setTimeout(() => setExported(null), 2600);
  };

  const handleCSV = () => {
    downloadFile(csvText(report, comparison), `mesfins-bilan-${report.key}.csv`, 'text/csv;charset=utf-8');
    flash('csv');
  };

  const handlePDF = () => {
    printReport(report, reportToHTML(report, comparison, closure?.note));
    flash('pdf');
  };

  const handleClose = () => {
    closeMonth({
      key: report.key,
      label: report.label,
      note: note.trim(),
      incomeTotal: report.incomeTotal,
      fixedTotal: report.fixedTotal,
      variableTotal: report.variableTotal,
      leftover: report.leftover,
      savingsRate: report.savingsRate,
    });
    setNote('');
    setShowClose(false);
  };

  const selectMonth = (key: string) => setSelected(monthOfKey(key));

  return (
    <div className="space-y-5">
      {/* En-tête + sélection du mois */}
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.16em] mb-1" style={{ color: 'var(--text-lo)' }}>
              Bilan de fin de mois
            </p>
            <h1 className="text-2xl font-bold capitalize flex items-center gap-2 flex-wrap">
              {report.label}
              {closure && <span className="pill pill-mint" style={{ fontSize: '0.62rem' }}>clôturé</span>}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelected(prev)}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/[0.06]"
              style={{ border: '1px solid var(--stroke)', color: 'var(--text-mid)' }}
              aria-label="Mois précédent"
            >
              ‹
            </button>
            <select
              value={report.key}
              onChange={e => selectMonth(e.target.value)}
              className="field capitalize"
              style={{ fontSize: '0.78rem', padding: '0.45rem 0.7rem', width: 'auto' }}
              aria-label="Choisir le mois"
            >
              {[...months].reverse().map(m => {
                const k = monthKey(m);
                return <option key={k} value={k}>{new Date(m.year, m.month - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</option>;
              })}
            </select>
            <button
              onClick={() => setSelected(next)}
              disabled={isCurrent}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ border: '1px solid var(--stroke)', color: 'var(--text-mid)' }}
              aria-label="Mois suivant"
            >
              ›
            </button>
          </div>
        </div>
      </Reveal>

      {/* KPI du mois */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Reveal delay={40}>
          <StatCard label="Revenus" value={formatFCFA(report.incomeTotal)} delta={comparison.income} tone="var(--mint-300)" />
        </Reveal>
        <Reveal delay={80}>
          <StatCard label="Charges fixes" value={formatFCFA(report.fixedTotal)} delta={comparison.fixed} invert />
        </Reveal>
        <Reveal delay={120}>
          <StatCard label="Dépenses variables" value={formatFCFA(report.variableTotal)} delta={comparison.variable} invert />
        </Reveal>
        <Reveal delay={160}>
          <StatCard
            label="Reste à vivre"
            value={formatFCFA(report.leftover)}
            delta={comparison.leftover}
            tone={report.leftover >= 0 ? 'var(--mint-300)' : 'var(--coral-400)'}
          />
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Comparaison */}
        <Reveal delay={60}>
          <SectionCard
            title="Comparaison au mois précédent"
            subtitle={`${report.label} vs ${comparison.previous.label}`}
          >
            <div className="overflow-x-auto -mx-1 px-1">
              <div className="min-w-[430px]">
                <div className="text-[0.6rem] uppercase tracking-[0.1em] grid grid-cols-[1.3fr_1fr_1fr_auto] gap-2 pb-2" style={{ color: 'var(--text-lo)' }}>
                  <span>Indicateur</span>
                  <span className="text-right">Ce mois</span>
                  <span className="text-right">Précédent</span>
                  <span className="text-right min-w-[64px]">Écart</span>
                </div>
                <CompareRow label="Revenus" current={report.incomeTotal} previous={comparison.income.previous} diff={comparison.income.diff} />
                <CompareRow label="Charges fixes" current={report.fixedTotal} previous={comparison.fixed.previous} diff={comparison.fixed.diff} invert />
                <CompareRow label="Variables" current={report.variableTotal} previous={comparison.variable.previous} diff={comparison.variable.diff} invert />
                <CompareRow label="Reste à vivre" current={report.leftover} previous={comparison.leftover.previous} diff={comparison.leftover.diff} />
                <CompareRow label="Taux d'épargne" current={report.savingsRate} previous={comparison.savingsRate.previous} diff={comparison.savingsRate.diff} suffix=" %" />
              </div>
            </div>
            <p className="text-[0.64rem] mt-3" style={{ color: 'var(--text-lo)' }}>
              {report.leftover >= 0
                ? `Il te reste ${formatFCFA(report.leftover)} disponibles sur ${formatFCFA(report.incomeTotal)} de revenus.`
                : `Dépassement de ${formatFCFA(Math.abs(report.leftover))} : les sorties dépassent les revenus ce mois-ci.`}
            </p>
          </SectionCard>
        </Reveal>

        {/* Catégories */}
        <Reveal delay={100}>
          <SectionCard
            title="Détail par catégorie"
            subtitle={`${report.categories.length} catégorie${report.categories.length > 1 ? 's' : ''} active${report.categories.length > 1 ? 's' : ''} · ${report.transactionCount} saisie${report.transactionCount > 1 ? 's' : ''}`}
          >
            {report.categories.length === 0 ? (
              <p className="text-sm py-6 text-center" style={{ color: 'var(--text-lo)' }}>
                Aucune dépense enregistrée pour {report.label}.
              </p>
            ) : (
              <div className="space-y-3">
                {report.categories.slice(0, 8).map(c => (
                  <div key={c.id}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[0.75rem] flex items-center gap-1.5 min-w-0 truncate">
                        <span>{c.icon}</span>
                        <span className="truncate">{c.name}</span>
                        {c.type === 'fixed' && (
                          <span className="text-[0.55rem] px-1 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-lo)' }}>fixe</span>
                        )}
                      </span>
                      <span className="text-[0.72rem] font-semibold tabular-nums flex-shrink-0">{formatFCFA(c.amount)}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, Math.min(100, c.budget > 0 ? (c.amount / c.budget) * 100 : c.share))}%`,
                          background: c.budget > 0 && c.amount > c.budget ? 'var(--coral-400)' : c.color,
                          transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[0.6rem] mt-0.5" style={{ color: 'var(--text-lo)' }}>
                      <span>{c.share.toFixed(0)} % des dépenses</span>
                      {c.budget > 0 && <span>budget {formatFCFA(c.budget)}</span>}
                    </div>
                  </div>
                ))}
                {report.categories.length > 8 && (
                  <p className="text-[0.64rem]" style={{ color: 'var(--text-lo)' }}>
                    + {report.categories.length - 8} autre{report.categories.length - 8 > 1 ? 's' : ''} catégorie{report.categories.length - 8 > 1 ? 's' : ''} (voir l'export CSV)
                  </p>
                )}
              </div>
            )}
          </SectionCard>
        </Reveal>
      </div>

      {/* Actions : export + clôture */}
      <Reveal delay={80}>
        <SectionCard title="Clôturer le mois" subtitle="Archive un instantané et exporte ton bilan">
          {closure ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[0.72rem]" style={{ color: 'var(--text-mid)' }}>
                <span className="pill pill-mint" style={{ fontSize: '0.6rem' }}>clôturé le {new Date(closure.closedAt).toLocaleDateString('fr-FR')}</span>
                <span>Reste à vivre figé : <strong>{formatFCFA(closure.leftover)}</strong></span>
              </div>
              {closure.note && (
                <p className="text-[0.74rem] p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--text-mid)' }}>
                  {closure.note}
                </p>
              )}
              <button
                onClick={() => reopenMonth(closure.key)}
                className="text-[0.72rem] px-3 py-1.5 rounded-lg"
                style={{ border: '1px solid var(--stroke)', color: 'var(--text-mid)' }}
              >
                Rouvrir le mois
              </button>
            </div>
          ) : showClose ? (
            <div className="space-y-2.5">
              <label className="label" htmlFor="close-note">Note de clôture (optionnelle)</label>
              <textarea
                id="close-note"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
                placeholder="Ex. mois serré à cause du loyer + scolarité, objectif atteint malgré tout…"
                className="field w-full resize-none"
              />
              <div className="flex gap-2">
                <button onClick={handleClose} className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '0.5rem 1rem' }}>
                  Confirmer la clôture
                </button>
                <button
                  onClick={() => { setShowClose(false); setNote(''); }}
                  className="text-[0.76rem] px-3 py-1.5 rounded-lg"
                  style={{ color: 'var(--text-lo)' }}
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button onClick={handleCSV} className="btn btn-ghost" style={{ fontSize: '0.78rem' }}>
                {exported === 'csv' ? '✓ CSV téléchargé' : '↓ Exporter en CSV'}
              </button>
              <button onClick={handlePDF} className="btn btn-ghost" style={{ fontSize: '0.78rem' }}>
                {exported === 'pdf' ? '✓ PDF prêt' : '↓ Exporter en PDF'}
              </button>
              <button onClick={() => setShowClose(true)} className="btn btn-primary" style={{ fontSize: '0.78rem' }}>
                Clôturer {report.label}
              </button>
            </div>
          )}
          <p className="text-[0.62rem] mt-3" style={{ color: 'var(--text-lo)' }}>
            Le PDF utilise l'impression du navigateur : choisis « Enregistrer au format PDF » dans la fenêtre d'impression.
          </p>
        </SectionCard>
      </Reveal>

      {/* Historique 12 mois */}
      <Reveal delay={120}>
        <SectionCard
          title="Historique 12 mois"
          subtitle="Clique sur un mois pour ouvrir son bilan"
        >
          <HistoryBars
            series={history.map(r => ({ key: r.key, label: r.shortLabel, total: r.totalExpenses, leftover: r.leftover }))}
            selectedKey={report.key}
            onSelect={selectMonth}
          />

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-[0.72rem]" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ color: 'var(--text-lo)' }}>
                  <th className="text-left py-2 pr-2 font-medium">Mois</th>
                  <th className="text-right py-2 px-2 font-medium">Revenus</th>
                  <th className="text-right py-2 px-2 font-medium">Fixes</th>
                  <th className="text-right py-2 px-2 font-medium">Variables</th>
                  <th className="text-right py-2 px-2 font-medium">Reste</th>
                  <th className="text-right py-2 pl-2 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody>
                {[...history].reverse().map(r => {
                  const active = r.key === report.key;
                  const archived = data.monthClosures.some(c => c.key === r.key);
                  return (
                    <tr
                      key={r.key}
                      onClick={() => selectMonth(r.key)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.04]"
                      style={{ background: active ? 'rgba(23,209,138,0.07)' : undefined }}
                    >
                      <td className="py-2 pr-2 capitalize" style={{ fontWeight: active ? 700 : 400 }}>
                        {new Date(r.year, r.month - 1, 1).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }).replace('.', '')}
                      </td>
                      <td className="text-right py-2 px-2 tabular-nums">{new Intl.NumberFormat('fr-FR').format(r.incomeTotal)}</td>
                      <td className="text-right py-2 px-2 tabular-nums">{new Intl.NumberFormat('fr-FR').format(r.fixedTotal)}</td>
                      <td className="text-right py-2 px-2 tabular-nums">{new Intl.NumberFormat('fr-FR').format(r.variableTotal)}</td>
                      <td
                        className="text-right py-2 px-2 tabular-nums font-semibold"
                        style={{ color: r.leftover >= 0 ? 'var(--mint-400)' : 'var(--coral-400)' }}
                      >
                        {new Intl.NumberFormat('fr-FR').format(r.leftover)}
                      </td>
                      <td className="text-right py-2 pl-2 text-[0.6rem]" style={{ color: archived ? 'var(--mint-400)' : 'var(--text-lo)' }}>
                        {archived ? '◆ clôturé' : active ? 'ouvert' : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[0.62rem] mt-3" style={{ color: 'var(--text-lo)' }}>
            Montants en FCFA. Revenus et charges fixes sont les montants récurrents actuels ; seules les dépenses variables sont historisées par date.
          </p>
        </SectionCard>
      </Reveal>
    </div>
  );
}
