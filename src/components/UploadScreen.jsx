import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { parseCsv, buildAccountSummary } from '../lib/parser';

export default function UploadScreen({ onStart }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      setError(null);
      try {
        const parsed = await parseCsv(file);
        const summary = buildAccountSummary(parsed);
        if (!summary.total_spend_90d && !summary.total_impressions_90d) {
          setError(
            "couldn't read any spend or impression data from that file. export a google ads report with cost and clicks columns.",
          );
          return;
        }
        onStart({ summary, useSample: false });
      } catch (e) {
        setError(e.message || 'could not parse that file.');
      }
    },
    [onStart],
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-[720px] px-6 pt-[180px] pb-24"
    >
      <h1 className="serif text-ink" style={{ fontSize: 'clamp(40px, 6vw, 64px)', lineHeight: 1.05, fontWeight: 400 }}>
        adscribe.
      </h1>

      <div className="mt-10 serif text-graphite" style={{ fontSize: 20, lineHeight: 1.55, fontWeight: 400 }}>
        google ads intelligence for accounts that spend under £1,000 a month.
      </div>
      <div className="mt-2 serif text-pencil" style={{ fontSize: 20, lineHeight: 1.55, fontWeight: 400 }}>
        the kind google ignores.
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="mt-14 transition-colors duration-200"
        style={{
          border: `1px dashed ${dragging ? 'var(--color-pound)' : 'var(--color-linen)'}`,
          backgroundColor: dragging ? 'var(--color-cream)' : 'transparent',
          padding: '72px 32px',
          cursor: 'pointer',
          textAlign: 'center',
        }}
      >
        <div
          className="serif"
          style={{ fontSize: 22, color: dragging ? 'var(--color-pound)' : 'var(--color-ink)', fontWeight: 400 }}
        >
          drop your google ads report here
        </div>
        <div className="mt-3 text-graphite" style={{ fontSize: 15 }}>
          or <span style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}>click to browse</span>
        </div>
        <div className="mt-6 text-pencil" style={{ fontSize: 13, lineHeight: 1.6 }}>
          google ads → reports → download as csv.
          <br />
          everything stays in your browser.
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => handleFile(e.target.files?.[0])}
          style={{ display: 'none' }}
        />
      </div>

      {error && (
        <div className="mt-6 text-loss" style={{ fontSize: 14 }}>
          {error}
        </div>
      )}

      <div className="mt-16 flex flex-col items-start">
        <button
          onClick={() => onStart({ useSample: true })}
          className="serif hand-underline text-ink"
          style={{ fontSize: 18, fontWeight: 400 }}
        >
          or try it with my sample account
        </button>
        <div className="mt-3 text-pencil" style={{ fontSize: 13 }}>
          pete's plumbing, leeds — £320/month, 9 conversions in 90 days. a real mess.
        </div>
      </div>

      <div className="mt-24 text-pencil" style={{ fontSize: 12, lineHeight: 1.7, maxWidth: 520 }}>
        adscribe reads your google ads export and produces a one-time diagnostic. it does not connect to your account,
        change your campaigns, or store your data anywhere. nothing leaves your browser except the anonymised summary
        sent to the ai for analysis.
      </div>
    </motion.div>
  );
}
