import { AnalyticsSummary } from '../types/analytics';

export const INITIAL_ANALYTICS: AnalyticsSummary = {
  documentsProcessed: 1248,
  processedChange: 18.4,
  averageAccuracy: 94.2,
  accuracyChange: 2.1,
  averageProcessingTimeSec: 2.8,
  processingTimeChange: -0.4,
  estimatedCostUsd: 24.8,
  costSavingsUsd: 3410.0,
  straightThroughRate: 84.6,
  averageConfidence: 0.942,
  averageReviewTimeSeconds: 28,
  dailyTrends: [
    { date: 'Aug 27', processed: 132, approved: 118, flagged: 14 },
    { date: 'Aug 28', processed: 145, approved: 132, flagged: 13 },
    { date: 'Aug 29', processed: 168, approved: 154, flagged: 14 },
    { date: 'Aug 30', processed: 189, approved: 172, flagged: 17 },
    { date: 'Aug 31', processed: 140, approved: 129, flagged: 11 },
    { date: 'Sep 01', processed: 214, approved: 196, flagged: 18 },
    { date: 'Sep 02', processed: 260, approved: 238, flagged: 22 }
  ],
  volumeHistory: [
    { date: 'Aug 27', processed: 132, approved: 118, flagged: 14 },
    { date: 'Aug 28', processed: 145, approved: 132, flagged: 13 },
    { date: 'Aug 29', processed: 168, approved: 154, flagged: 14 },
    { date: 'Aug 30', processed: 189, approved: 172, flagged: 17 },
    { date: 'Aug 31', processed: 140, approved: 129, flagged: 11 },
    { date: 'Sep 01', processed: 214, approved: 196, flagged: 18 },
    { date: 'Sep 02', processed: 260, approved: 238, flagged: 22 }
  ],
  accuracyTrends: [
    { date: 'Aug 27', accuracy: 92.4, confidence: 91.0 },
    { date: 'Aug 28', accuracy: 93.1, confidence: 91.8 },
    { date: 'Aug 29', accuracy: 93.8, confidence: 92.5 },
    { date: 'Aug 30', accuracy: 94.0, confidence: 93.1 },
    { date: 'Aug 31', accuracy: 93.9, confidence: 93.4 },
    { date: 'Sep 01', accuracy: 94.5, confidence: 94.0 },
    { date: 'Sep 02', accuracy: 94.8, confidence: 94.2 }
  ],
  fieldAccuracies: [
    { field: 'Vendor Name', accuracy: 98.4, reviewedCount: 1248 },
    { field: 'Invoice Number', accuracy: 94.6, reviewedCount: 1248 },
    { field: 'Invoice Date', accuracy: 96.2, reviewedCount: 1248 },
    { field: 'Grand Total', accuracy: 95.8, reviewedCount: 1248 },
    { field: 'Tax Amount', accuracy: 91.4, reviewedCount: 1248 },
    { field: 'Subtotal', accuracy: 89.2, reviewedCount: 1248 },
    { field: 'Line Items', accuracy: 86.5, reviewedCount: 4320 }
  ],
  confidenceTiers: [
    { name: 'High (≥90%)', percentage: 76.5, count: 955, color: '#10b981' },
    { name: 'Medium (75–89%)', percentage: 17.2, count: 215, color: '#f59e0b' },
    { name: 'Low (<75%)', percentage: 6.3, count: 78, color: '#ef4444' }
  ]
};
