import { useState, useRef, useEffect } from 'react';
import type { AppData } from '../../types';
import { answerCoachQuestion, buildVerdict } from '../../lib/coach';
import { AnimatedNumber } from '../../lib/motion';

interface Message {
  id: number;
  role: 'coach' | 'user';
  text: string;
}

const SUGGESTIONS = [
  'Je peux sortir ce week-end ?',
  'Combien je peux épargner ?',
  'Où je dépense trop ?',
  'Je peux rembourser un crédit ?',
];

export default function CoachPanel({ data, compact = false }: { data: AppData; compact?: boolean }) {
  const verdict = buildVerdict(data);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const counter = useRef(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || thinking) return;
    counter.current += 1;
    const userMsg: Message = { id: counter.current, role: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    // Petit délai pour donner l'impression d'une analyse
    setTimeout(() => {
      counter.current += 1;
      const reply = answerCoachQuestion(data, q);
      setMessages(prev => [...prev, { id: counter.current, role: 'coach', text: reply }]);
      setThinking(false);
    }, 620);
  };

  const toneColor =
    verdict.bandTone === 'good' ? 'var(--mint-400)' :
    verdict.bandTone === 'warn' ? 'var(--gold-400)' : 'var(--coral-400)';

  return (
    <div className="glass-strong relative overflow-hidden">
      {/* Halo */}
      <div
        className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none anim-pulse-soft"
        style={{ background: 'radial-gradient(circle, var(--violet-500), transparent 68%)', opacity: 0.16 }}
      />

      {/* En-tête */}
      <div className="relative p-5 border-b" style={{ borderColor: 'var(--stroke)' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg anim-glow"
            style={{ background: 'linear-gradient(135deg, var(--violet-400), var(--mint-400))' }}
          >
            <span style={{ filter: 'saturate(0) brightness(2)' }}>✦</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold">Coach MesFins</h3>
              <span className="pill pill-mint" style={{ padding: '0.12rem 0.5rem', fontSize: '0.6rem' }}>
                <span className="dot dot-mint" style={{ width: 5, height: 5 }} /> en ligne
              </span>
            </div>
            <p className="text-[0.7rem] mt-0.5" style={{ color: 'var(--text-lo)' }}>
              Analyse locale · aucune donnée envoyée
            </p>
          </div>
        </div>
      </div>

      {/* Message principal du coach */}
      <div className="relative px-5 pt-5">
        <div className="flex items-start gap-2.5 mb-1">
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.12em]" style={{ color: toneColor }}>
            {verdict.band} · {verdict.score}/100
          </span>
        </div>
        <p className="text-[0.95rem] leading-relaxed mb-4" style={{ color: 'var(--text-hi)' }}>
          {verdict.headline}
        </p>

        {!compact && (
          <div
            className="rounded-xl p-3.5 mb-4 flex items-center justify-between gap-3"
            style={{ background: 'rgba(23, 209, 138, 0.08)', border: '1px solid rgba(23, 209, 138, 0.22)' }}
          >
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.1em] mb-0.5" style={{ color: 'var(--mint-300)' }}>
                Safe to spend
              </p>
              <p className="text-[0.7rem]" style={{ color: 'var(--text-mid)' }}>cette semaine, sans risque</p>
            </div>
            <div className="text-right">
              <AnimatedNumber
                value={verdict.safeToSpend}
                className="text-xl font-bold tabular-nums"
                format={n => new Intl.NumberFormat('fr-FR').format(Math.round(n))}
              />
              <span className="text-[0.7rem] ml-1" style={{ color: 'var(--text-lo)' }}>FCFA</span>
            </div>
          </div>
        )}
      </div>

      {/* Fil de conversation */}
      {messages.length > 0 && (
        <div
          ref={scrollRef}
          className="px-5 pb-2 space-y-2.5 max-h-56 overflow-y-auto"
          style={{ scrollBehavior: 'smooth' }}
        >
          {messages.map(m => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} anim-fade-up`}>
              <div
                className="px-3.5 py-2.5 text-[0.82rem] leading-relaxed max-w-[85%]"
                style={
                  m.role === 'user'
                    ? { background: 'linear-gradient(135deg, var(--mint-400), var(--mint-600))', color: '#04140e', borderRadius: '14px 14px 4px 14px', fontWeight: 500 }
                    : { background: 'rgba(255,255,255,0.06)', border: '1px solid var(--stroke)', borderRadius: '14px 14px 14px 4px', color: 'var(--text-mid)' }
                }
              >
                {m.text}
              </div>
            </div>
          ))}
          {thinking && (
            <div className="flex justify-start">
              <div
                className="px-3.5 py-3 flex gap-1"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--stroke)', borderRadius: '14px 14px 14px 4px' }}
              >
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="rounded-full"
                    style={{
                      width: 6,
                      height: 6,
                      background: 'var(--mint-400)',
                      animation: `pulseSoft 1.1s ${i * 0.16}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Suggestions + saisie */}
      <div className="relative p-5 pt-3">
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="text-[0.7rem] px-2.5 py-1.5 rounded-full transition-all duration-300 hover:scale-[1.03]"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--stroke)',
                  color: 'var(--text-mid)',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(71,230,168,0.45)'; e.currentTarget.style.color = 'var(--mint-300)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--stroke)'; e.currentTarget.style.color = 'var(--text-mid)'; }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={e => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Pose ta question à ton coach…"
            className="field flex-1"
            style={{ fontSize: '0.82rem', padding: '0.58rem 0.85rem' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            className="btn btn-primary"
            style={{ padding: '0.58rem 1rem', opacity: !input.trim() || thinking ? 0.45 : 1 }}
          >
            ↑
          </button>
        </form>
      </div>
    </div>
  );
}
