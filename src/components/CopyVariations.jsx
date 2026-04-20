import { useState } from 'react';
import SectionHeader from './SectionHeader';

export default function CopyVariations({ data }) {
  if (!data) {
    return (
      <section>
        <SectionHeader>replacement ad copy</SectionHeader>
        <div className="text-pencil" style={{ fontSize: 14 }}>
          the copy writer did not complete. re-run the analysis to retry.
        </div>
      </section>
    );
  }

  return (
    <section>
      <SectionHeader>replacement ad copy</SectionHeader>
      <p className="serif text-ink" style={{ fontSize: 20, lineHeight: 1.55, fontWeight: 400 }}>
        five responsive search ads that use your customers' actual language. built from your best-performing headlines
        and search terms. ready to paste into google ads.
      </p>

      <div style={{ marginTop: 56 }} className="space-y-12">
        {(data.variations || []).map((v, i) => (
          <Variation key={i} index={i + 1} v={v} />
        ))}
      </div>
    </section>
  );
}

function Variation({ index, v }) {
  const [copied, setCopied] = useState(false);

  const copyAll = async () => {
    const block = [
      `variation ${index}: ${v.name}`,
      '',
      'HEADLINES',
      ...v.headlines.map((h, i) => `${String(i + 1).padStart(2, ' ')}. ${h}`),
      '',
      'DESCRIPTIONS',
      ...v.descriptions.map((d, i) => `${i + 1}. ${d}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(block);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {
      setCopied(false);
    }
  };

  return (
    <article style={{ backgroundColor: 'var(--color-cream)', padding: '32px 32px 28px' }}>
      <h3 className="serif text-ink" style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.3 }}>
        variation {index}: {v.name}
      </h3>
      <p className="text-graphite" style={{ fontSize: 15, lineHeight: 1.7, marginTop: 10, fontStyle: 'italic' }}>
        thesis: {v.thesis}
      </p>

      <div style={{ marginTop: 24 }}>
        <div className="meta-label" style={{ marginBottom: 10 }}>
          headlines
        </div>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {(v.headlines || []).map((h, i) => (
            <li
              key={i}
              className="mono text-ink"
              style={{ fontSize: 13.5, lineHeight: 1.9, display: 'flex', gap: 14 }}
            >
              <span style={{ color: 'var(--color-pencil)', minWidth: 22 }}>{String(i + 1).padStart(2, ' ')}</span>
              <span>{h}</span>
              <span style={{ color: 'var(--color-faded)', marginLeft: 'auto', fontSize: 11 }}>
                {h.length}/30
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div style={{ marginTop: 24 }}>
        <div className="meta-label" style={{ marginBottom: 10 }}>
          descriptions
        </div>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {(v.descriptions || []).map((d, i) => (
            <li
              key={i}
              className="mono text-ink"
              style={{ fontSize: 13.5, lineHeight: 1.7, display: 'flex', gap: 14, marginBottom: 6 }}
            >
              <span style={{ color: 'var(--color-pencil)', minWidth: 22 }}>{i + 1}</span>
              <span style={{ flex: 1 }}>{d}</span>
              <span style={{ color: 'var(--color-faded)', fontSize: 11 }}>{d.length}/90</span>
            </li>
          ))}
        </ol>
      </div>

      {v.expected_win_condition && (
        <p className="text-pencil" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20 }}>
          best for: {v.expected_win_condition}
        </p>
      )}

      <div style={{ marginTop: 24 }}>
        <button
          onClick={copyAll}
          className="mono"
          style={{
            fontSize: 13,
            letterSpacing: 0.3,
            textTransform: 'uppercase',
            color: copied ? 'var(--color-save)' : 'var(--color-pound)',
            borderBottom: `1px solid ${copied ? 'var(--color-save)' : 'var(--color-pound)'}`,
            paddingBottom: 2,
          }}
        >
          {copied ? 'copied' : 'copy all'}
        </button>
      </div>
    </article>
  );
}
