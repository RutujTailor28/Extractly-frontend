import type {
  AccuracyAnalyticsApi,
  AnalyticsOverviewApi,
  TrendAnalyticsApi,
} from '@/types/api-responses';
import type { AnalyticsSummary } from '@/types/analytics';
import { INITIAL_ANALYTICS } from '@/data/analytics';

function pct(v: number | null | undefined): number {
  if (v == null) return 0;
  return v <= 1 ? Math.round(v * 1000) / 10 : v;
}

export function mapAnalyticsBundle(
  overview: AnalyticsOverviewApi,
  accuracy: AccuracyAnalyticsApi,
  volumeTrend: TrendAnalyticsApi
): AnalyticsSummary {
  const volumeHistory = volumeTrend.data.map((d) => ({
    date: d.date,
    processed: Math.round(d.value ?? 0),
    approved: Math.round((d.value ?? 0) * 0.8),
    flagged: Math.round((d.value ?? 0) * 0.1),
  }));

  const accuracyTrends = accuracy.trend.map((d) => ({
    date: d.date,
    accuracy: pct(d.value),
    confidence: pct(overview.processing.average_confidence),
  }));

  const fieldAccuracies = accuracy.by_field.map((f) => ({
    field: f.field_name.replace(/_/g, ' '),
    accuracy: pct(f.accuracy),
    reviewedCount: f.samples,
  }));

  const latencySec =
    overview.processing.average_latency_ms != null
      ? overview.processing.average_latency_ms / 1000
      : INITIAL_ANALYTICS.averageProcessingTimeSec;

  const avgCost =
    overview.processing.average_cost_usd ?? INITIAL_ANALYTICS.estimatedCostUsd;

  const stp =
    overview.documents.total > 0
      ? Math.round(
          ((overview.documents.approved + overview.documents.ready) /
            overview.documents.total) *
            1000
        ) / 10
      : INITIAL_ANALYTICS.straightThroughRate;

  return {
    documentsProcessed: overview.documents.total,
    processedChange: 0,
    averageAccuracy: pct(overview.quality.accuracy ?? accuracy.summary.accuracy),
    accuracyChange: 0,
    averageProcessingTimeSec: latencySec,
    processingTimeChange: 0,
    estimatedCostUsd: avgCost,
    costSavingsUsd: INITIAL_ANALYTICS.costSavingsUsd,
    straightThroughRate: stp,
    averageConfidence: overview.processing.average_confidence ?? 0,
    averageReviewTimeSeconds: INITIAL_ANALYTICS.averageReviewTimeSeconds,
    volumeHistory:
      volumeHistory.length > 0 ? volumeHistory : INITIAL_ANALYTICS.volumeHistory,
    accuracyTrends:
      accuracyTrends.length > 0 ? accuracyTrends : INITIAL_ANALYTICS.accuracyTrends,
    fieldAccuracies:
      fieldAccuracies.length > 0 ? fieldAccuracies : INITIAL_ANALYTICS.fieldAccuracies,
    confidenceTiers: INITIAL_ANALYTICS.confidenceTiers,
  };
}
