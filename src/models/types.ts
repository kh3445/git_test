// ─── Data Source Types ───────────────────────────────────────────────────────

export type DataSource = 'apple_health' | 'oura' | 'function_health' | 'dexcom';

export interface DataSourceStatus {
  source: DataSource;
  label: string;
  connected: boolean;
  lastSync: string | null;
  recordCount: number;
  icon: string;
}

// ─── Unified Health Metrics ──────────────────────────────────────────────────

export type MetricCategory =
  | 'cardiovascular'
  | 'metabolic'
  | 'sleep'
  | 'activity'
  | 'body_composition'
  | 'inflammation'
  | 'hormones'
  | 'nutrients'
  | 'liver'
  | 'kidney'
  | 'thyroid'
  | 'blood';

export interface HealthMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  category: MetricCategory;
  source: DataSource;
  date: string;
  referenceRange?: { low: number; high: number };
  optimalRange?: { low: number; high: number };
  status: 'optimal' | 'normal' | 'borderline' | 'out_of_range';
}

export interface MetricTimeSeries {
  metricName: string;
  unit: string;
  category: MetricCategory;
  source: DataSource;
  dataPoints: { date: string; value: number }[];
}

// ─── Apple Health Types ──────────────────────────────────────────────────────

export interface AppleHealthRecord {
  type: string;
  sourceName: string;
  unit: string;
  creationDate: string;
  startDate: string;
  endDate: string;
  value: string;
}

export interface AppleHealthData {
  heartRate: MetricTimeSeries;
  heartRateVariability: MetricTimeSeries;
  restingHeartRate: MetricTimeSeries;
  steps: MetricTimeSeries;
  activeEnergy: MetricTimeSeries;
  vo2Max: MetricTimeSeries;
  weight: MetricTimeSeries;
  bodyFat: MetricTimeSeries;
  bloodPressureSystolic: MetricTimeSeries;
  bloodPressureDiastolic: MetricTimeSeries;
  bloodOxygen: MetricTimeSeries;
}

// ─── Oura Types ──────────────────────────────────────────────────────────────

export interface OuraSleepData {
  date: string;
  totalSleepDuration: number; // minutes
  remSleep: number;
  deepSleep: number;
  lightSleep: number;
  awake: number;
  sleepEfficiency: number; // percentage
  sleepScore: number;
  latency: number; // minutes to fall asleep
  restingHeartRate: number;
  hrv: number;
  respiratoryRate: number;
  bodyTemperatureDeviation: number;
}

export interface OuraReadinessData {
  date: string;
  score: number;
  temperatureDeviation: number;
  hrv: number;
  restingHeartRate: number;
  previousDayActivity: number;
}

export interface OuraActivityData {
  date: string;
  score: number;
  steps: number;
  activeCalories: number;
  totalCalories: number;
  sedentaryTime: number;
  restTime: number;
  lowActivityTime: number;
  medActivityTime: number;
  highActivityTime: number;
}

// ─── Function Health Lab Types ───────────────────────────────────────────────

export interface LabResult {
  testName: string;
  value: number;
  unit: string;
  referenceRange: { low: number; high: number };
  optimalRange?: { low: number; high: number };
  category: MetricCategory;
  date: string;
  status: 'optimal' | 'normal' | 'borderline' | 'out_of_range';
}

export interface FunctionHealthLabs {
  date: string;
  results: LabResult[];
}

// ─── Dexcom CGM Types ────────────────────────────────────────────────────────

export interface DexcomReading {
  timestamp: string;
  glucoseValue: number; // mg/dL
  trend: 'rising_fast' | 'rising' | 'stable' | 'falling' | 'falling_fast';
  rateOfChange: number;
}

export interface DexcomSummary {
  date: string;
  averageGlucose: number;
  standardDeviation: number;
  coefficientOfVariation: number;
  timeInRange: number; // percentage 70-180
  timeBelowRange: number;
  timeAboveRange: number;
  gmi: number; // glucose management indicator (estimated A1c)
  readings: DexcomReading[];
}

// ─── Blind Spots & Insights ─────────────────────────────────────────────────

export type BlindSpotSeverity = 'critical' | 'important' | 'informational';

export interface BlindSpot {
  id: string;
  title: string;
  description: string;
  severity: BlindSpotSeverity;
  category: MetricCategory;
  missingMetrics: string[];
  recommendation: string;
  learnMoreUrl?: string;
  whyItMatters: string;
}

export interface HealthInsight {
  id: string;
  title: string;
  description: string;
  category: MetricCategory;
  severity: 'positive' | 'neutral' | 'warning' | 'critical';
  relatedMetrics: string[];
  actionItems: string[];
  sources: DataSource[];
}

// ─── Dashboard State ─────────────────────────────────────────────────────────

export interface DashboardState {
  sources: DataSourceStatus[];
  metrics: HealthMetric[];
  timeSeries: MetricTimeSeries[];
  blindSpots: BlindSpot[];
  insights: HealthInsight[];
  labResults: LabResult[];
  glucoseSummaries: DexcomSummary[];
  sleepData: OuraSleepData[];
  readinessData: OuraReadinessData[];
}
