import SectionHeader from './SectionHeader';
import { RUNGS } from '../lib/ladder';
import { downloadReportPdf } from '../lib/pdf';

export default function GrowthLadder({ currentLevel, summary, report, advertiser }) {
  const rungs = RUNGS.slice().reverse(); // top to bottom (rung 5 → 1)

  const onDownload = () => {
    downloadReportPdf({
      advertiserName: advertiser,
      summary,
      report,
      ladderLevel: currentLevel,
    });
  };

  return (
    <section>
      <SectionHeader>your growth ladder</SectionHeader>

      <p className="serif text-ink" style={{ fontSize: 20, lineHeight: 1.55, fontWeight: 400 }}>
        every tool on the market assumes you should upgrade. spend more. switch to smart bidding. turn on performance
        max. you can't. not yet. here's what to do at the budget you actually have, and what to do when you graduate.
      </p>

      <div style={{ marginTop: 56, display: 'grid', gridTemplateColumns: '72px 1fr', gap: 0 }}>
        <LadderRail count={rungs.length} currentIndex={rungs.findIndex((r) => r.level === currentLevel)} />
        <div>
          {rungs.map((rung) => (
            <RungBlock key={rung.level} rung={rung} currentLevel={currentLevel} />
          ))}
        </div>
      </div>

      <div style={{ marginTop: 80, textAlign: 'left' }}>
        <button
          onClick={onDownload}
          className="mono"
          style={{
            fontSize: 13,
            letterSpacing: 0.4,
            textTransform: 'uppercase',
            color: 'var(--color-paper)',
            backgroundColor: 'var(--color-pound)',
            padding: '16px 24px',
          }}
        >
          download the full report as pdf
        </button>
      </div>
    </section>
  );
}

function LadderRail({ count, currentIndex }) {
  const rowHeight = 188;
  const height = count * rowHeight;
  return (
    <svg
      width="60"
      height={height}
      viewBox={`0 0 60 ${height}`}
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      <line x1="20" y1="0" x2="20" y2={height} stroke="#A89F8E" strokeWidth="1" />
      <line x1="52" y1="0" x2="52" y2={height} stroke="#A89F8E" strokeWidth="1" />
      {Array.from({ length: count }).map((_, i) => {
        const cy = i * rowHeight + 24;
        const isCurrent = i === currentIndex;
        const isFuture = i < currentIndex;
        const isPast = i > currentIndex;
        const color = isFuture ? '#6B665E' : isPast ? '#A89F8E' : '#B8531A';
        return (
          <g key={i}>
            <line x1="20" y1={cy} x2="52" y2={cy} stroke={color} strokeWidth="1.2" />
            {isCurrent && <circle cx="36" cy={cy} r="5" fill="#B8531A" />}
          </g>
        );
      })}
    </svg>
  );
}

function RungBlock({ rung, currentLevel }) {
  const state =
    rung.level === currentLevel ? 'current' : rung.level > currentLevel ? 'future' : 'past';

  const rowHeight = 188;

  const levelColor =
    state === 'current' ? 'var(--color-pound)' : state === 'future' ? 'var(--color-pencil)' : 'var(--color-faded)';
  const bodyColor = state === 'past' ? 'var(--color-faded)' : 'var(--color-graphite)';

  return (
    <div style={{ height: rowHeight, paddingLeft: 12, position: 'relative' }}>
      <div className="mono" style={{ fontSize: 12, color: 'var(--color-pencil)', letterSpacing: 0.3 }}>
        rung {rung.level}
      </div>
      <div
        className="serif"
        style={{ fontSize: 22, color: levelColor, marginTop: 4, fontWeight: 400, lineHeight: 1.2 }}
      >
        {rung.monthly_spend_label}
        {state === 'current' && (
          <span className="mono" style={{ fontSize: 12, color: 'var(--color-pound)', marginLeft: 10, letterSpacing: 0.3 }}>
            ← you are here
          </span>
        )}
      </div>
      <div style={{ color: bodyColor, fontSize: 14, lineHeight: 1.6, marginTop: 6 }}>{rung.title}</div>

      {state === 'current' && (
        <p
          className="serif"
          style={{ fontSize: 18, lineHeight: 1.6, marginTop: 14, color: 'var(--color-ink)', fontWeight: 400 }}
        >
          {rung.description}
        </p>
      )}
      {rung.level === currentLevel + 1 && (
        <p className="text-graphite" style={{ fontSize: 15, lineHeight: 1.7, marginTop: 10 }}>
          {rung.description}
        </p>
      )}
    </div>
  );
}
