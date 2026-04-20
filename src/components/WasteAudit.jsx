import SectionHeader from './SectionHeader';

export default function WasteAudit({ data }) {
  if (!data) {
    return (
      <section>
        <SectionHeader>waste audit</SectionHeader>
        <div className="text-pencil" style={{ fontSize: 14 }}>
          the waste analyst did not complete. the rest of the report continues below.
        </div>
      </section>
    );
  }

  return (
    <section>
      <SectionHeader>waste audit</SectionHeader>

      <div>
        <div className="serif" style={{ fontSize: 72, lineHeight: 1, color: 'var(--color-loss)', fontWeight: 400 }}>
          £{Math.round(data.total_waste_estimate)}
        </div>
        <div className="text-graphite" style={{ fontSize: 14, marginTop: 10 }}>
          wasted in the last 90 days
        </div>
      </div>

      <div style={{ marginTop: 56 }} className="space-y-14">
        {(data.top_waste_events || []).map((ev, i) => (
          <article key={i}>
            <div
              className="serif"
              style={{ fontSize: 48, lineHeight: 1, color: 'var(--color-loss)', fontWeight: 400 }}
            >
              £{Math.round(ev.amount_wasted)}
            </div>
            <h3
              className="serif text-ink"
              style={{ fontSize: 22, lineHeight: 1.3, marginTop: 14, fontWeight: 400 }}
            >
              {ev.title}
            </h3>
            <p className="text-graphite" style={{ fontSize: 16, lineHeight: 1.75, marginTop: 14 }}>
              {ev.explanation}
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.75, marginTop: 14, color: 'var(--color-ink)' }}>
              <span className="mono" style={{ color: 'var(--color-pencil)', fontSize: 13, letterSpacing: 0.2 }}>
                fix:&nbsp;
              </span>
              {ev.fix}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
