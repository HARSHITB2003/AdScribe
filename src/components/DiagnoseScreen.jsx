import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { runAllAgents, hasApiKey } from '../lib/api';
import { sampleReport } from '../lib/sample';

const AGENTS = [
  { key: 'waste', label: 'waste analyst' },
  { key: 'patterns', label: 'pattern engine' },
  { key: 'copy', label: 'copy writer' },
];

export default function DiagnoseScreen({ summary, useSample, onComplete }) {
  const [status, setStatus] = useState({ waste: 'queued', patterns: 'queued', copy: 'queued' });
  const [errors, setErrors] = useState({});
  const [rowCount] = useState(() => {
    const kws = summary.keywords?.length || 0;
    const sts = summary.search_terms?.length || 0;
    return kws + sts || 120;
  });

  useEffect(() => {
    let cancelled = false;

    const stagger = async () => {
      // visible stagger timings
      setStatus((s) => ({ ...s, waste: 'running' }));
      await wait(400);
      setStatus((s) => ({ ...s, patterns: 'running' }));
      await wait(400);
      setStatus((s) => ({ ...s, copy: 'running' }));
    };

    const run = async () => {
      if (useSample) {
        // pre-computed sample path — simulate timing
        setStatus({ waste: 'running', patterns: 'queued', copy: 'queued' });
        await wait(1100);
        if (cancelled) return;
        setStatus({ waste: 'done', patterns: 'running', copy: 'queued' });
        await wait(1100);
        if (cancelled) return;
        setStatus({ waste: 'done', patterns: 'done', copy: 'running' });
        await wait(1200);
        if (cancelled) return;
        setStatus({ waste: 'done', patterns: 'done', copy: 'done' });
        await wait(700);
        if (cancelled) return;
        onComplete(sampleReport);
        return;
      }

      if (!hasApiKey()) {
        setErrors({
          global:
            'no api key is set. add VITE_GROQ_API_KEY or VITE_ANTHROPIC_API_KEY to an .env file, or run the sample account.',
        });
        return;
      }

      stagger();
      const result = await runAllAgents(summary, (name, phase, err) => {
        if (cancelled) return;
        setStatus((s) => ({ ...s, [name]: phase === 'failed' ? 'failed' : phase }));
        if (err) setErrors((e) => ({ ...e, [name]: err }));
      });
      if (cancelled) return;
      if (!result.waste && !result.patterns && !result.copy) {
        setErrors((e) => ({ ...e, global: 'all three agents failed. check api key and try again.' }));
        return;
      }
      await wait(500);
      onComplete(result);
    };

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="mx-auto w-full max-w-[720px] px-6 pt-[160px] pb-24"
    >
      <div className="text-graphite" style={{ fontSize: 15 }}>
        reading {rowCount} rows across {summary.campaigns?.length || 0} campaigns...
      </div>

      <div className="mt-14 space-y-6">
        {AGENTS.map((a) => (
          <AgentRow key={a.key} label={a.label} state={status[a.key]} error={errors[a.key]} />
        ))}
      </div>

      {errors.global && (
        <div className="mt-14 pt-6 border-t border-linen text-loss" style={{ fontSize: 14 }}>
          {errors.global}
        </div>
      )}
    </motion.div>
  );
}

function AgentRow({ label, state, error }) {
  const color =
    state === 'done'
      ? 'var(--color-save)'
      : state === 'failed'
        ? 'var(--color-loss)'
        : state === 'running'
          ? 'var(--color-pound)'
          : 'var(--color-faded)';

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <span
          className={state === 'running' ? 'pulse-dot' : ''}
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            backgroundColor: color,
            display: 'inline-block',
          }}
        />
        <span className="mono text-ink" style={{ fontSize: 14, letterSpacing: 0.3 }}>
          {label}
        </span>
      </div>
      <span className="mono" style={{ fontSize: 12, color, letterSpacing: 0.2 }}>
        {state}
        {error ? ` — ${truncate(error, 40)}` : ''}
      </span>
    </div>
  );
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const truncate = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1)}…`);
