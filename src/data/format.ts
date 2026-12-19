export function formatMetric(value: number, digits = 4): string {
  return value.toFixed(digits);
}

export function formatPercent(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`;
}

export const chartColors = {
  primary: '#0ea5e9',
  secondary: '#14b8a6',
  accent: '#f59e0b',
  neutral: '#64748b',
  success: '#22c55e',
  grid: 'rgba(148, 163, 184, 0.15)',
  ticks: '#94a3b8',
};

export const baseChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: chartColors.ticks },
    },
  },
  scales: {
    x: {
      grid: { color: chartColors.grid },
      ticks: { color: chartColors.ticks },
    },
    y: {
      grid: { color: chartColors.grid },
      ticks: { color: chartColors.ticks },
      beginAtZero: true,
    },
  },
} as const;
