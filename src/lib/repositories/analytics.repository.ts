import { APP_CONFIG } from '@/config/app.config';
import { INITIAL_ANALYTICS } from '@/data/analytics';
import * as analyticsApi from '@/lib/api/analytics.api';
import { mapAnalyticsBundle } from '@/lib/mappers/analytics.mapper';
import type { AnalyticsSummary } from '@/types/analytics';

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export const analyticsRepository = {
  async getSummary(days = 30): Promise<AnalyticsSummary> {
    if (!APP_CONFIG.USE_API) {
      await delay(150);
      return { ...INITIAL_ANALYTICS };
    }

    const [overview, accuracyByField, accuracyByDay, volumeTrend] = await Promise.all([
      analyticsApi.getOverview(days),
      analyticsApi.getAccuracy({ days, group_by: 'field' }),
      analyticsApi.getAccuracy({ days, group_by: 'day' }),
      analyticsApi.getTrends({ days, metric: 'documents', group_by: 'day' }),
    ]);

    const accuracy = {
      ...accuracyByField,
      trend: accuracyByDay.trend.length ? accuracyByDay.trend : accuracyByField.trend,
    };

    return mapAnalyticsBundle(overview, accuracy, volumeTrend);
  },
};
