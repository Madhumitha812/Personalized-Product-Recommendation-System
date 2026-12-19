import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Card, MetricCard, UnavailableNotice, SourceTag } from '@/components/ui';
import { loadEvaluationData, type EvaluationData, type ModelMetric } from '@/data/metrics';
import { formatMetric, formatPercent, chartColors, baseChartOptions } from '@/data/format';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

const SOURCE_TAG = <SourceTag>Source: uploaded experiment CSVs</SourceTag>;

function shortModelName(name: string): string {
  return name.replace(' Collaborative Filtering', ' CF');
}

function metricsToDataset(metrics: ModelMetric[], key: 'mae' | 'rmse' | 'mse') {
  return metrics.map((m) => ({ label: shortModelName(m.model), value: m[key] }));
}

function MetricBarChart({ data, label, color }: { data: { label: string; value: number }[]; label: string; color: string }) {
  return (
    <div className="h-72">
      <Bar
        data={{
          labels: data.map((d) => d.label),
          datasets: [
            {
              label,
              data: data.map((d) => d.value),
              backgroundColor: color,
              borderRadius: 6,
            },
          ],
        }}
        options={{
          ...baseChartOptions,
          plugins: { ...baseChartOptions.plugins, legend: { display: false } },
        }}
      />
    </div>
  );
}

export default function ModelEvaluationPage() {
  const [data, setData] = useState<EvaluationData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadEvaluationData().then(
      (result) => setData(result),
      () => setLoadError('Failed to load the experiment CSV files.'),
    );
  }, []);

  if (loadError) {
    return <UnavailableNotice message={loadError} />;
  }
  if (!data) {
    return <p className="text-sm text-slate-400">Loading experiment results…</p>;
  }

  const svd = data.svdValidation[0];
  const best = data.finalModelComparison.reduce<ModelMetric | null>(
    (bestRow, row) => (bestRow === null || row.mae < bestRow.mae ? row : bestRow),
    null,
  );

  const comparisonRows = [...data.finalModelComparison].sort((a, b) => a.mae - b.mae);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-50">Model Evaluation</h1>
          {SOURCE_TAG}
        </div>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-400">
          Every number on this page comes directly from the experiment result files exported during
          model development. Nothing here is estimated or simulated.
        </p>
      </div>

      {svd && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="SVD MAE" value={formatMetric(svd.mae)} detail={`${svd.model} — validation run`} />
          <MetricCard label="SVD RMSE" value={formatMetric(svd.rmse)} detail="Lower is better" />
          <MetricCard label="SVD MSE" value={formatMetric(svd.mse)} detail="Lower is better" />
          <MetricCard
            label="Accuracy within ±0.5"
            value={formatPercent(svd.accuracyWithin05)}
            detail="Predictions within half a star of the true rating"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Final model comparison — MAE" subtitle="final_model_comparison.csv · lower is better">
          {data.finalModelComparison.length > 0 ? (
            <MetricBarChart data={metricsToDataset(data.finalModelComparison, 'mae')} label="MAE" color={chartColors.primary} />
          ) : (
            <UnavailableNotice message="final_model_comparison.csv could not be loaded." />
          )}
        </Card>

        <Card title="Final model comparison — RMSE" subtitle="final_model_comparison.csv · lower is better">
          {data.finalModelComparison.length > 0 ? (
            <MetricBarChart data={metricsToDataset(data.finalModelComparison, 'rmse')} label="RMSE" color={chartColors.secondary} />
          ) : (
            <UnavailableNotice message="final_model_comparison.csv could not be loaded." />
          )}
        </Card>
      </div>

      <Card title="Comparison table" subtitle="Sorted by MAE (lower is better)">
        {comparisonRows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-4">Model</th>
                  <th className="py-2 pr-4 text-right">MAE</th>
                  <th className="py-2 pr-4 text-right">MSE</th>
                  <th className="py-2 pr-4 text-right">RMSE</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, index) => (
                  <tr key={row.model} className="border-b border-slate-800/50 last:border-0">
                    <td className="py-2.5 pr-4">
                      <span className="inline-flex items-center gap-2">
                        {index === 0 && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-400">
                            Best
                          </span>
                        )}
                        {row.model}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono text-slate-200">{formatMetric(row.mae)}</td>
                    <td className="py-2.5 pr-4 text-right font-mono text-slate-200">{formatMetric(row.mse)}</td>
                    <td className="py-2.5 pr-4 text-right font-mono text-slate-200">{formatMetric(row.rmse)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <UnavailableNotice message="final_model_comparison.csv could not be loaded." />
        )}
      </Card>

      <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-5">
        <h3 className="text-sm font-semibold text-sky-200">Two separate SVD results — kept distinct on purpose</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Result 1 · CSV validation run</p>
            <p className="mt-2 text-2xl font-semibold text-slate-100">
              MAE {svd ? formatMetric(svd.mae) : '—'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              From <span className="font-mono text-slate-300">svd_validation_results.csv</span>
              {svd ? ` · RMSE ${formatMetric(svd.rmse)} · Accuracy within ±0.5: ${formatPercent(svd.accuracyWithin05)}` : ''}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Result 2 · Notebook README run</p>
            <p className="mt-2 text-2xl font-semibold text-slate-100">MAE 0.7166</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Recorded in the project notebook write-up (RMSE 1.0596, accuracy within ±0.5: 49.92%). A separate run
              from the CSV validation above.
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          These are two distinct experiments on the same SVD (50-factor) model and are intentionally not merged.
          Both are shown exactly as recorded; no averaging or reconciliation is applied.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="User-based CF tuning study" subtitle="user_cf_experiments.csv · MAE by neighbour configuration">
          {data.userCfExperiments.length > 0 ? (
            <MetricBarChart
              data={metricsToDataset(data.userCfExperiments, 'mae')}
              label="MAE"
              color={chartColors.accent}
            />
          ) : (
            <UnavailableNotice message="user_cf_experiments.csv could not be loaded." />
          )}
        </Card>

        <Card title="Prediction coverage" subtitle="model_comparison.csv · share of predictions each model could make">
          {data.modelComparison.some((m) => m.coverage !== undefined) ? (
            <div className="h-72">
              <Bar
                data={{
                  labels: data.modelComparison.map((m) => shortModelName(m.model)),
                  datasets: [
                    {
                      label: 'Coverage (%)',
                      data: data.modelComparison.map((m) => m.coverage ?? 0),
                      backgroundColor: chartColors.neutral,
                      borderRadius: 6,
                    },
                  ],
                }}
                options={{
                  ...baseChartOptions,
                  plugins: { ...baseChartOptions.plugins, legend: { display: false } },
                }}
              />
            </div>
          ) : (
            <UnavailableNotice message="Coverage data (model_comparison.csv) could not be loaded." />
          )}
        </Card>
      </div>

      <Card title="Top product features" subtitle="top_7_features.csv · most influential category features in the trained feature space">
        {data.topFeatures.length > 0 ? (
          <div className="h-72">
            <Bar
              data={{
                labels: data.topFeatures.map((f) => f.feature),
                datasets: [
                  {
                    label: 'Importance',
                    data: data.topFeatures.map((f) => f.importance),
                    backgroundColor: chartColors.primary,
                    borderRadius: 6,
                  },
                ],
              }}
              options={{
                ...baseChartOptions,
                indexAxis: 'y' as const,
                plugins: { ...baseChartOptions.plugins, legend: { display: false } },
              }}
            />
          </div>
        ) : (
          <UnavailableNotice message="top_7_features.csv could not be loaded." />
        )}
      </Card>

      {best && (
        <p className="text-xs text-slate-500">
          Best-performing model in the CSV comparison: {best.model} (MAE {formatMetric(best.mae)}).
          {data.errors.length > 0 && ' Some experiment files could not be loaded and are shown as unavailable.'}
        </p>
      )}
    </div>
  );
}
