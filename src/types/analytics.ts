export interface DailyVolumeData {
  date: string;
  processed: number;
  approved: number;
  flagged: number;
}

export interface AccuracyTrendData {
  date: string;
  accuracy: number;
  confidence: number;
}

export interface FieldAccuracyStat {
  field: string;
  accuracy: number;
  reviewedCount: number;
}

export interface ConfidenceTier {
  name: string;
  percentage: number;
  count: number;
  color: string;
}

export interface AnalyticsSummary {
  documentsProcessed: number;
  processedChange: number;
  averageAccuracy: number;
  accuracyChange: number;
  averageProcessingTimeSec: number;
  processingTimeChange: number;
  estimatedCostUsd: number;
  costSavingsUsd: number;
  straightThroughRate: number;
  averageConfidence: number;
  averageReviewTimeSeconds: number;
  dailyTrends?: DailyVolumeData[];
  volumeHistory: DailyVolumeData[];
  accuracyTrends: AccuracyTrendData[];
  fieldAccuracies: FieldAccuracyStat[];
  confidenceTiers: ConfidenceTier[];
}
