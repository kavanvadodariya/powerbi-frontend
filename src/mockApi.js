// Simple mock API used for frontend testing while backend is not ready.
// Replace these functions with real axios calls to your backend when ready.

const sample = {
  title: 'Q3 Sales Dashboard',
  executive_summary: 'Overall revenue increased by 8% QoQ driven by higher product A sales while product B declined slightly.',
  key_insights: [
    'Revenue QoQ +8% led by product A (50% of total)',
    'Churn remains low at 2.1% — retention stable',
    'Customer Acquisition Cost (CAC) increased 12% month-over-month',
    'Conversion funnel shows drop at checkout step',
    'Regional sales: West region outperformed by 18%'
  ],
  trend_analysis: 'Monthly trend shows steady growth since July, with a clear spike in September after the promotion campaign.',
  recommendations: [
    'Investigate checkout friction — run quick UX test',
    'Optimize ad spend to improve CAC — reallocate budget from low-performing channels'
  ],
  two_min_speech: 'Hello team. The dashboard shows a healthy 8% quarter-on-quarter revenue increase driven primarily by Product A. Churn remains stable, but CAC has risen, indicating we should review channel efficiency. Recommendation: run a UX checkout experiment and reallocate ad budgets.'
};

export default {
  summarizeMock: async () => {
    return new Promise((res) => setTimeout(() => res(sample), 900));
  },
  sampleSummary: () => sample,
};
