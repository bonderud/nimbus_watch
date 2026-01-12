// Chart color palette and utilities

export const COLORS = {
  primary: '#3b82f6',
  secondary: '#10b981',
  accent: '#f59e0b',
  danger: '#ef4444',
  neutral: '#6b7280',
  gradient: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'],
};

export const CHART_MARGINS = {
  top: 20,
  right: 30,
  left: 20,
  bottom: 5,
};

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
  return num.toFixed(0);
}

export function formatCurrency(num: number): string {
  return `$${formatNumber(num)}`;
}

export function formatPercent(num: number): string {
  return `${num.toFixed(1)}%`;
}

/**
 * Calculate linear trend line for data points
 */
export function calculateTrendLine(data: { date: string; value: number }[]) {
  if (data.length < 2) return null;

  const n = data.length;
  const xSum = (n * (n - 1)) / 2;
  const ySum = data.reduce((sum, d) => sum + d.value, 0);
  const xySum = data.reduce((sum, d, i) => sum + i * d.value, 0);
  const xxSum = data.reduce((sum, _, i) => sum + i * i, 0);

  const slope = (n * xySum - xSum * ySum) / (n * xxSum - xSum * xSum);
  const intercept = (ySum - slope * xSum) / n;

  const firstPoint = data[0];
  const lastPoint = data[n - 1];
  
  if (!firstPoint || !lastPoint) return null;

  return [
    { date: firstPoint.date, value: intercept },
    { date: lastPoint.date, value: intercept + slope * (n - 1) },
  ];
}

/**
 * Get intensity class for heatmap based on value ratio
 */
export function getHeatmapIntensity(value: number, maxValue: number): string {
  if (value === 0) return 'bg-gray-100';
  const ratio = value / maxValue;
  if (ratio < 0.25) return 'bg-blue-200';
  if (ratio < 0.5) return 'bg-blue-300';
  if (ratio < 0.75) return 'bg-blue-400';
  return 'bg-blue-500';
}
