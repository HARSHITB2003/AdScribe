import { jsPDF } from 'jspdf';
import { RUNGS } from './ladder';

const wrap = (doc, text, x, y, maxWidth, lineHeight = 6) => {
  const lines = doc.splitTextToSize(text, maxWidth);
  lines.forEach((line) => {
    doc.text(line, x, y);
    y += lineHeight;
  });
  return y;
};

export function downloadReportPdf({ advertiserName, summary, report, ladderLevel }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 54;
  const maxW = pageW - margin * 2;
  let y = margin;

  const checkPage = (needed = 24) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFont('times', 'normal');
  doc.setFontSize(24);
  doc.text('adscribe', margin, y);
  y += 24;

  doc.setFontSize(18);
  doc.text(`${advertiserName.toLowerCase()} — 90-day diagnosis`, margin, y);
  y += 14;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date().toDateString(), margin, y);
  y += 20;

  doc.setDrawColor(200);
  doc.line(margin, y, pageW - margin, y);
  y += 18;

  // verdict
  doc.setFont('times', 'normal');
  doc.setFontSize(13);
  const verdict = `you spent £${Number(summary.total_spend_90d).toFixed(2)} in the last 90 days and generated ${summary.total_conversions_90d} conversions. of that, an estimated £${report.waste?.total_waste_estimate ?? 0} produced no measurable return.`;
  y = wrap(doc, verdict, margin, y, maxW, 16);
  y += 12;

  // waste
  checkPage(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('WASTE AUDIT', margin, y);
  y += 14;

  doc.setFont('times', 'normal');
  doc.setFontSize(28);
  doc.text(`£${report.waste?.total_waste_estimate ?? 0}`, margin, y);
  y += 14;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('wasted in the last 90 days', margin, y);
  y += 20;

  for (const ev of report.waste?.top_waste_events || []) {
    checkPage(80);
    doc.setFont('times', 'normal');
    doc.setFontSize(20);
    doc.text(`£${ev.amount_wasted}`, margin, y);
    y += 14;
    doc.setFontSize(12);
    y = wrap(doc, ev.title, margin, y, maxW, 14);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    y = wrap(doc, ev.explanation, margin, y, maxW, 13);
    doc.setFont('helvetica', 'bold');
    y = wrap(doc, `fix: ${ev.fix}`, margin, y + 4, maxW, 13);
    y += 12;
  }

  // patterns
  checkPage(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('WHAT YOUR CONVERSIONS TELL US', margin, y);
  y += 14;

  (report.patterns?.patterns_found || []).forEach((p, i) => {
    checkPage(70);
    doc.setFont('times', 'normal');
    doc.setFontSize(13);
    y = wrap(doc, `${i + 1}. ${p.pattern}`, margin, y, maxW, 14);
    y += 2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    y = wrap(doc, `evidence: ${p.evidence}`, margin, y, maxW, 13);
    y = wrap(doc, `action: ${p.action}`, margin, y, maxW, 13);
    y += 10;
  });

  // copy
  (report.copy?.variations || []).forEach((v) => {
    doc.addPage();
    y = margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('REPLACEMENT AD COPY', margin, y);
    y += 14;

    doc.setFont('times', 'normal');
    doc.setFontSize(16);
    y = wrap(doc, `variation: ${v.name}`, margin, y, maxW, 18);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    y = wrap(doc, `thesis: ${v.thesis}`, margin, y + 2, maxW, 13);
    y += 8;

    doc.setFont('helvetica', 'bold');
    doc.text('HEADLINES', margin, y);
    y += 12;
    doc.setFont('helvetica', 'normal');
    (v.headlines || []).forEach((h, idx) => {
      checkPage(14);
      doc.text(`${String(idx + 1).padStart(2, ' ')}. ${h}`, margin, y);
      y += 12;
    });
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.text('DESCRIPTIONS', margin, y);
    y += 12;
    doc.setFont('helvetica', 'normal');
    (v.descriptions || []).forEach((d, idx) => {
      checkPage(28);
      y = wrap(doc, `${idx + 1}. ${d}`, margin, y, maxW, 13);
      y += 4;
    });
  });

  // ladder
  doc.addPage();
  y = margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('YOUR GROWTH LADDER', margin, y);
  y += 18;
  RUNGS.slice()
    .reverse()
    .forEach((r) => {
      checkPage(60);
      const here = r.level === ladderLevel ? ' ← YOU ARE HERE' : '';
      doc.setFont('times', 'normal');
      doc.setFontSize(14);
      doc.text(`rung ${r.level} — ${r.monthly_spend_label}${here}`, margin, y);
      y += 16;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      y = wrap(doc, r.title, margin, y, maxW, 13);
      y = wrap(doc, r.description, margin, y + 2, maxW, 13);
      y += 10;
    });

  doc.save(`adscribe-${(advertiserName || 'account').replace(/\s+/g, '-').toLowerCase()}.pdf`);
}
