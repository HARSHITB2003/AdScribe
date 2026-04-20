import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';
import SectionHeader from './SectionHeader';

export default function PatternAnalysis({ data, summary }) {
  if (!data) {
    return (
      <section>
        <SectionHeader>what your conversions actually tell us</SectionHeader>
        <div className="text-pencil" style={{ fontSize: 14 }}>
          the pattern engine did not complete. the rest of the report continues below.
        </div>
      </section>
    );
  }

  const convCount = data.conversion_count_analysed ?? summary.total_conversions_90d ?? 0;

  return (
    <section>
      <SectionHeader>what your conversions actually tell us</SectionHeader>

      <p className="serif text-ink" style={{ fontSize: 20, lineHeight: 1.55, fontWeight: 400 }}>
        you have {convCount} conversions in 90 days. google's smart bidding needs 30 a month to work. the industry will
        tell you that's not enough data to optimise. the industry is wrong. here's what {convCount} conversions tell us
        that nobody else is reading.
      </p>

      <ol style={{ marginTop: 56, listStyle: 'none', padding: 0 }}>
        {(data.patterns_found || []).map((p, i) => (
          <li key={i} style={{ marginBottom: 44 }}>
            <h3
              className="serif text-ink"
              style={{ fontSize: 22, lineHeight: 1.3, fontWeight: 400 }}
            >
              <span className="mono text-pencil" style={{ fontSize: 14, marginRight: 10 }}>
                {String(i + 1).padStart(2, '0')}.
              </span>
              {p.pattern}
            </h3>
            <p className="text-graphite" style={{ fontSize: 16, lineHeight: 1.75, marginTop: 10 }}>
              {p.evidence} {p.implication}
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.75, marginTop: 10, color: 'var(--color-ink)' }}>
              <span className="mono" style={{ color: 'var(--color-pencil)', fontSize: 13, letterSpacing: 0.2 }}>
                action:&nbsp;
              </span>
              {p.action}
            </p>
          </li>
        ))}
      </ol>

      <MiniCharts summary={summary} />

      {data.non_patterns?.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <div className="meta-label" style={{ marginBottom: 12 }}>
            not supported by the data
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {data.non_patterns.map((np, i) => (
              <li key={i} className="text-graphite" style={{ fontSize: 15, lineHeight: 1.7, marginBottom: 6 }}>
                — {np}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function MiniCharts({ summary }) {
  const device = summary.device_breakdown || {};
  const hour = summary.hour_breakdown || {};
  const day = summary.day_of_week_breakdown || {};

  const dData = Object.entries(device)
    .map(([k, v]) => ({ name: k, value: v || 0 }))
    .filter((d) => d.value > 0);
  const hData = Object.entries(hour)
    .map(([k, v]) => ({ name: k, value: v || 0 }))
    .sort((a, b) => Number(a.name) - Number(b.name));
  const dowOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayData = dowOrder
    .map((k) => ({ name: k, value: day[k] || 0 }))
    .filter((d) => Object.keys(day).length);

  const charts = [
    { title: 'conversions by device', data: dData },
    { title: 'conversions by hour of day', data: hData },
    { title: 'conversions by day of week', data: dayData },
  ].filter((c) => c.data.length > 0);

  if (!charts.length) return null;

  return (
    <div
      style={{
        marginTop: 48,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 28,
      }}
    >
      {charts.map((c) => {
        const max = Math.max(...c.data.map((d) => d.value), 1);
        return (
          <div key={c.title}>
            <div className="meta-label" style={{ marginBottom: 10 }}>
              {c.title}
            </div>
            <div style={{ width: '100%', height: 120 }}>
              <ResponsiveContainer>
                <BarChart data={c.data} margin={{ top: 2, right: 2, left: 2, bottom: 4 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fill: '#6B665E' }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <Bar dataKey="value" radius={0}>
                    {c.data.map((d, idx) => (
                      <Cell key={idx} fill={d.value === max ? '#2D5A3A' : '#A89F8E'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}
    </div>
  );
}
