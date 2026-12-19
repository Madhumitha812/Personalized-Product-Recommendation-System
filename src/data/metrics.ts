export interface ModelMetric {
  model: string;
  mae: number;
  mse: number;
  rmse: number;
  coverage?: number;
}

export interface SvdValidation {
  model: string;
  mae: number;
  mse: number;
  rmse: number;
  accuracyWithin05: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseCsv(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(splitCsvLine);
}

function toNumber(value: string): number {
  return Number.parseFloat(value);
}

function hasHeader(rows: string[][], firstDataColumnName: string): boolean {
  return rows.length > 0 && rows[0][0].toLowerCase() !== firstDataColumnName.toLowerCase();
}

function parseModelComparison(text: string, hasCoverage: boolean): ModelMetric[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];

  // CSV layouts:
  //   final_model_comparison.csv -> Model,MAE,MSE,RMSE
  //   model_comparison.csv       -> Model,MAE,MSE,RMSE,Coverage
  const dataRows = hasHeader(rows, 'Global') ? rows.slice(1) : rows;
  return dataRows.map((cells) => ({
    model: cells[0],
    mae: toNumber(cells[1]),
    mse: toNumber(cells[2]),
    rmse: toNumber(cells[3]),
    coverage: hasCoverage && cells[4] !== undefined ? toNumber(cells[4]) : undefined,
  }));
}

export function parseFinalModelComparison(text: string): ModelMetric[] {
  return parseModelComparison(text, false);
}

export function parseModelComparisonWithCoverage(text: string): ModelMetric[] {
  return parseModelComparison(text, true);
}

export function parseUserCfExperiments(text: string): ModelMetric[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];
  const dataRows = hasHeader(rows, 'User-Based') ? rows.slice(1) : rows;
  return dataRows.map((cells) => ({
    model: cells[0],
    mae: toNumber(cells[1]),
    mse: toNumber(cells[2]),
    rmse: toNumber(cells[3]),
    coverage: cells[4] !== undefined ? toNumber(cells[4]) : undefined,
  }));
}

export function parseSvdValidation(text: string): SvdValidation[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];
  const dataRows = hasHeader(rows, 'SVD') ? rows.slice(1) : rows;
  return dataRows.map((cells) => ({
    model: cells[0],
    mae: toNumber(cells[1]),
    mse: toNumber(cells[2]),
    rmse: toNumber(cells[3]),
    accuracyWithin05: toNumber(cells[4]),
  }));
}

export function parseTopFeatures(text: string): FeatureImportance[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];
  const dataRows = hasHeader(rows, 'accessories') ? rows.slice(1) : rows;
  return dataRows.map((cells) => ({
    feature: cells[0],
    importance: toNumber(cells[1]),
  }));
}

const CSV_URLS = {
  finalModelComparison: '/final_model_comparison.csv',
  modelComparison: '/model_comparison.csv',
  userCfExperiments: '/user_cf_experiments.csv',
  svdValidation: '/svd_validation_results.csv',
  topFeatures: '/top_7_features.csv',
} as const;

export const csvSources = CSV_URLS;

export async function fetchCsv(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url} (status ${response.status})`);
  }
  return response.text();
}

export interface EvaluationData {
  finalModelComparison: ModelMetric[];
  modelComparison: ModelMetric[];
  userCfExperiments: ModelMetric[];
  svdValidation: SvdValidation[];
  topFeatures: FeatureImportance[];
  errors: string[];
}

export async function loadEvaluationData(): Promise<EvaluationData> {
  const results = await Promise.allSettled([
    fetchCsv(CSV_URLS.finalModelComparison),
    fetchCsv(CSV_URLS.modelComparison),
    fetchCsv(CSV_URLS.userCfExperiments),
    fetchCsv(CSV_URLS.svdValidation),
    fetchCsv(CSV_URLS.topFeatures),
  ]);

  const errors: string[] = [];
  const get = <T,>(index: number, parse: (text: string) => T): T | [] => {
    const result = results[index];
    if (result.status === 'fulfilled') {
      try {
        return parse(result.value);
      } catch {
        errors.push(`Could not parse one of the experiment CSV files.`);
        return [];
      }
    }
    errors.push(`Could not load one of the experiment CSV files.`);
    return [];
  };

  return {
    finalModelComparison: get(0, parseFinalModelComparison),
    modelComparison: get(1, parseModelComparisonWithCoverage),
    userCfExperiments: get(2, parseUserCfExperiments),
    svdValidation: get(3, parseSvdValidation),
    topFeatures: get(4, parseTopFeatures),
    errors,
  };
}
