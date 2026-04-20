export const RUNGS = [
  {
    level: 1,
    monthly_spend_label: '£200/month',
    title: 'one keyword, exact match',
    description:
      'one keyword only, exact match, manual cpc. no display, no smart bidding, no performance max. your job at this rung is to prove the offer converts at all.',
    next_criteria: '5 conversions in 30 days, two months running. then climb.',
  },
  {
    level: 2,
    monthly_spend_label: '£400/month',
    title: '2 keywords, phrase match',
    description:
      'two keywords in phrase match. manual cpc still. one ad group. start collecting negative keywords. desktop-weighted if data permits.',
    next_criteria: '10 conversions in 30 days.',
  },
  {
    level: 3,
    monthly_spend_label: '£700/month',
    title: '3 keywords, manual cpc, desktop-weighted, weekday-only',
    description:
      'at £700/month you should run no more than 3 keywords, all phrase match, desktop-weighted with a mobile bid adjustment of -40%, scheduled to weekday mornings only. do not turn on smart bidding yet — you need 30 conversions a month for that to work, and you are not there. focus on the fixes in the report. when you hit 18 conversions in a 30-day period, you are ready to climb to rung 4.',
    next_criteria: '18 conversions in a 30-day window.',
  },
  {
    level: 4,
    monthly_spend_label: '£1,200/month',
    title: 'smart bidding eligible',
    description:
      'you will shift from manual cpc to target cpa bidding and introduce a second ad group for related services. 8–10 keywords allowed. performance max still too early. required to graduate: 30 conversions in a 30-day window, consistently for 2 months.',
    next_criteria: '30 conversions/month for 2 consecutive months.',
  },
  {
    level: 5,
    monthly_spend_label: '£2,000+/month',
    title: 'performance max eligible',
    description:
      "at this rung google's automated products finally have enough signal to help you. performance max, broad match with smart bidding, in-market audiences. the techniques you used on the way up now become dangerous: automated bidding will spend your budget in places you would not have chosen manually. audit monthly.",
    next_criteria: 'keep the conversion rate up; watch pmax for drift.',
  },
];

export function calculateLadderPosition(summary) {
  const monthlySpend = summary.total_spend_90d / 3;
  const monthlyConversions = summary.total_conversions_90d / 3;

  if (monthlySpend < 250) return 1;
  if (monthlySpend < 500) return 2;
  if (monthlySpend < 1000 && monthlyConversions < 20) return 3;
  if (monthlySpend < 1500 && monthlyConversions < 30) return 4;
  return 5;
}
