import Papa from 'papaparse';

const toNum = (v) => {
  if (v == null || v === '' || v === '--') return 0;
  const cleaned = String(v).replace(/[£$,%\s]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const pickField = (row, candidates) => {
  const keys = Object.keys(row);
  for (const c of candidates) {
    const found = keys.find((k) => k.trim().toLowerCase() === c.toLowerCase());
    if (found) return row[found];
  }
  return undefined;
};

const detectReportType = (rows) => {
  if (!rows.length) return 'unknown';
  const keys = Object.keys(rows[0]).map((k) => k.trim().toLowerCase());
  if (keys.some((k) => k.includes('search term'))) return 'search_terms';
  if (keys.some((k) => k === 'keyword' || k === 'keyword text')) return 'keywords';
  if (keys.some((k) => k.includes('campaign'))) return 'campaigns';
  return 'unknown';
};

export function parseCsv(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const cleanRows = results.data.filter((r) => {
          const vals = Object.values(r);
          return vals.some((v) => v !== '' && v != null);
        });
        resolve({ rows: cleanRows, type: detectReportType(cleanRows) });
      },
      error: (err) => reject(err),
    });
  });
}

export function buildAccountSummary(parsed) {
  const { rows, type } = parsed;

  let totalSpend = 0;
  let totalConversions = 0;
  let totalClicks = 0;
  let totalImpressions = 0;

  const campaigns = new Map();
  const keywords = [];
  const searchTerms = [];
  const deviceBreakdown = { desktop: 0, mobile: 0, tablet: 0 };
  const hourBreakdown = {};
  const dayBreakdown = {};

  const missingFields = new Set();

  for (const row of rows) {
    const campaign = pickField(row, ['Campaign', 'Campaign name']);
    const adGroup = pickField(row, ['Ad group', 'Ad group name']);
    const keyword = pickField(row, ['Keyword', 'Keyword text']);
    const matchType = pickField(row, ['Match type', 'Keyword match type']);
    const searchTerm = pickField(row, ['Search term', 'Query']);
    const device = pickField(row, ['Device']);
    const dayOfWeek = pickField(row, ['Day of week', 'Day']);
    const hourOfDay = pickField(row, ['Hour of day', 'Hour']);

    const impressions = toNum(pickField(row, ['Impressions', 'Impr.']));
    const clicks = toNum(pickField(row, ['Clicks']));
    const cost = toNum(pickField(row, ['Cost', 'Spend', 'Amount spent']));
    const conversions = toNum(pickField(row, ['Conversions', 'Conv.', 'Conversion count']));
    const ctr = toNum(pickField(row, ['CTR']));
    const avgCpc = toNum(pickField(row, ['Avg. CPC', 'Average CPC']));
    const costPerConv = toNum(pickField(row, ['Cost/conv.', 'Cost per conversion']));
    const convRate = toNum(pickField(row, ['Conv. rate', 'Conversion rate']));

    totalSpend += cost;
    totalConversions += conversions;
    totalClicks += clicks;
    totalImpressions += impressions;

    if (campaign) {
      const c = campaigns.get(campaign) || { name: campaign, spend: 0, clicks: 0, conversions: 0, impressions: 0 };
      c.spend += cost;
      c.clicks += clicks;
      c.conversions += conversions;
      c.impressions += impressions;
      campaigns.set(campaign, c);
    }

    if (keyword) {
      keywords.push({
        campaign: campaign || null,
        ad_group: adGroup || null,
        keyword,
        match_type: matchType || null,
        impressions,
        clicks,
        cost,
        conversions,
        ctr,
        avg_cpc: avgCpc,
        cost_per_conv: costPerConv,
        conv_rate: convRate,
      });
    } else if (type === 'keywords') {
      missingFields.add('keyword column');
    }

    if (searchTerm) {
      searchTerms.push({
        search_term: searchTerm,
        keyword: keyword || null,
        campaign: campaign || null,
        impressions,
        clicks,
        cost,
        conversions,
      });
    }

    if (device) {
      const d = String(device).toLowerCase();
      if (d.includes('mobile')) deviceBreakdown.mobile += conversions;
      else if (d.includes('tablet')) deviceBreakdown.tablet += conversions;
      else if (d.includes('computer') || d.includes('desktop')) deviceBreakdown.desktop += conversions;
    }

    if (hourOfDay != null && hourOfDay !== '') {
      const h = String(hourOfDay);
      hourBreakdown[h] = (hourBreakdown[h] || 0) + conversions;
    }
    if (dayOfWeek) {
      dayBreakdown[dayOfWeek] = (dayBreakdown[dayOfWeek] || 0) + conversions;
    }
  }

  if (!rows.some((r) => pickField(r, ['Search term', 'Query']))) {
    missingFields.add('search term');
  }
  if (!rows.some((r) => pickField(r, ['Device']))) {
    missingFields.add('device');
  }
  if (!rows.some((r) => pickField(r, ['Hour of day', 'Hour']))) {
    missingFields.add('hour of day');
  }

  const campaignList = Array.from(campaigns.values()).sort((a, b) => b.spend - a.spend);
  const topKeywords = keywords.slice().sort((a, b) => b.cost - a.cost).slice(0, 40);
  const topSearchTerms = searchTerms.slice().sort((a, b) => b.cost - a.cost).slice(0, 40);

  return {
    report_type: type,
    period_days: 90,
    total_spend_90d: Number(totalSpend.toFixed(2)),
    total_conversions_90d: Number(totalConversions.toFixed(2)),
    total_clicks_90d: totalClicks,
    total_impressions_90d: totalImpressions,
    campaigns: campaignList,
    keywords: topKeywords,
    search_terms: topSearchTerms,
    device_breakdown: deviceBreakdown,
    hour_breakdown: hourBreakdown,
    day_of_week_breakdown: dayBreakdown,
    missing_fields: Array.from(missingFields),
    advertiser_name: inferAdvertiserName(campaignList),
  };
}

function inferAdvertiserName(campaigns) {
  if (!campaigns.length) return 'this account';
  const first = campaigns[0].name;
  const parts = first.split(/[-–|:]/).map((s) => s.trim()).filter(Boolean);
  return parts[0] || first;
}
