import { motion } from 'framer-motion';
import WasteAudit from './WasteAudit';
import PatternAnalysis from './PatternAnalysis';
import CopyVariations from './CopyVariations';
import GrowthLadder from './GrowthLadder';
import { calculateLadderPosition } from '../lib/ladder';

export default function ReportScreen({ summary, report, onRestart }) {
  const waste = report.waste;
  const patterns = report.patterns;
  const copy = report.copy;

  const wasteTotal = waste?.total_waste_estimate || 0;
  const recoverable = Math.round(wasteTotal / 3); // roughly monthly recoverable
  const advertiser = summary.advertiser_name || 'this account';
  const ladderLevel = calculateLadderPosition(summary);

  const missing = summary.missing_fields || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="mx-auto w-full max-w-[720px] px-6 pt-[60px] pb-24"
    >
      <HorizontalLine />

      <header style={{ marginTop: 56 }}>
        <h1 className="serif text-ink" style={{ fontSize: 40, lineHeight: 1.15, fontWeight: 400 }}>
          {advertiser}.
          <br />
          90-day diagnosis.
        </h1>
      </header>

      <div style={{ margin: '48px 0' }}>
        <hr className="divider" />
      </div>

      <Verdict summary={summary} waste={waste} />

      {missing.length > 0 && (
        <div
          style={{
            marginTop: 36,
            borderLeft: '2px solid var(--color-linen)',
            paddingLeft: 16,
            color: 'var(--color-pencil)',
            fontSize: 14,
            lineHeight: 1.7,
          }}
        >
          the {missing.join(', ')} column{missing.length > 1 ? 's were' : ' was'} missing, so the analysis worked with
          what was available. export the matching report from google ads for deeper results.
        </div>
      )}

      <SectionGap />

      <WasteAudit data={waste} />
      <SectionGap />

      <PatternAnalysis data={patterns} summary={summary} />
      <SectionGap />

      <CopyVariations data={copy} />
      <SectionGap />

      <FinalSentence amount={recoverable} />

      <SectionGap />

      <GrowthLadder currentLevel={ladderLevel} summary={summary} report={report} advertiser={advertiser} />

      <div style={{ marginTop: 96, textAlign: 'center' }}>
        <button
          onClick={onRestart}
          className="mono text-pencil"
          style={{ fontSize: 12, letterSpacing: 0.3, textTransform: 'uppercase' }}
        >
          start over
        </button>
      </div>

      <div className="text-pencil" style={{ fontSize: 12, lineHeight: 1.7, marginTop: 56, maxWidth: 520 }}>
        adscribe reads your google ads export and produces a one-time diagnostic. it does not connect to your account,
        change your campaigns, or store your data anywhere. nothing leaves your browser except the anonymised summary
        sent to the ai for analysis.
      </div>
    </motion.div>
  );
}

function HorizontalLine() {
  return (
    <motion.svg
      width="100%"
      height="2"
      viewBox="0 0 600 2"
      preserveAspectRatio="none"
      style={{ display: 'block' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.line
        x1="0"
        y1="1"
        x2="600"
        y2="1"
        stroke="#14120F"
        strokeWidth="1"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </motion.svg>
  );
}

function Verdict({ summary, waste }) {
  const totalSpend = Number(summary.total_spend_90d || 0).toFixed(2);
  const conversions = summary.total_conversions_90d || 0;
  const wasteAmount = Math.round(waste?.total_waste_estimate || 0);

  const wasteConfidence = waste?.waste_confidence;
  const confidenceNote =
    wasteConfidence === 'low'
      ? ' the estimate below is a lower bound — your data is sparse.'
      : '';

  return (
    <div className="serif text-ink" style={{ fontSize: 20, lineHeight: 1.65, fontWeight: 400 }}>
      you spent <span className="mono" style={{ fontSize: 18 }}>£{totalSpend}</span> in the last 90 days and generated{' '}
      <span className="mono" style={{ fontSize: 18 }}>{conversions}</span>{' '}
      conversions. of that, an estimated{' '}
      <span style={{ color: 'var(--color-loss)' }}>£{wasteAmount}</span> produced no measurable return.
      {waste?.one_sentence_verdict ? (
        <>
          {' '}
          {waste.one_sentence_verdict}
        </>
      ) : null}
      {confidenceNote}
      <div style={{ marginTop: 28 }} className="text-graphite serif">
        here's the breakdown.
      </div>
    </div>
  );
}

function FinalSentence({ amount }) {
  return (
    <div>
      <hr className="divider" style={{ marginBottom: 48 }} />
      <p className="serif text-ink" style={{ fontSize: 32, lineHeight: 1.3, fontWeight: 400 }}>
        you could recover roughly{' '}
        <span style={{ color: 'var(--color-save)' }}>£{amount}/month</span> without spending an extra pound.
      </p>
    </div>
  );
}

function SectionGap() {
  return <div style={{ height: 96 }} />;
}
