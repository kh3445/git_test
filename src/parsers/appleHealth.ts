import { HealthMetric, MetricTimeSeries, MetricCategory } from '../models/types';
import { v4 as uuidv4 } from 'uuid';

// Mapping of Apple Health XML record types to our metric names
const RECORD_TYPE_MAP: Record<string, { name: string; category: MetricCategory; unit: string }> = {
  'HKQuantityTypeIdentifierHeartRate': { name: 'Heart Rate', category: 'cardiovascular', unit: 'bpm' },
  'HKQuantityTypeIdentifierHeartRateVariabilitySDNN': { name: 'Heart Rate Variability', category: 'cardiovascular', unit: 'ms' },
  'HKQuantityTypeIdentifierRestingHeartRate': { name: 'Resting Heart Rate', category: 'cardiovascular', unit: 'bpm' },
  'HKQuantityTypeIdentifierStepCount': { name: 'Steps', category: 'activity', unit: 'steps' },
  'HKQuantityTypeIdentifierActiveEnergyBurned': { name: 'Active Energy', category: 'activity', unit: 'kcal' },
  'HKQuantityTypeIdentifierVO2Max': { name: 'VO2 Max', category: 'cardiovascular', unit: 'mL/kg/min' },
  'HKQuantityTypeIdentifierBodyMass': { name: 'Weight', category: 'body_composition', unit: 'kg' },
  'HKQuantityTypeIdentifierBodyFatPercentage': { name: 'Body Fat', category: 'body_composition', unit: '%' },
  'HKQuantityTypeIdentifierBloodPressureSystolic': { name: 'Blood Pressure (Systolic)', category: 'cardiovascular', unit: 'mmHg' },
  'HKQuantityTypeIdentifierBloodPressureDiastolic': { name: 'Blood Pressure (Diastolic)', category: 'cardiovascular', unit: 'mmHg' },
  'HKQuantityTypeIdentifierOxygenSaturation': { name: 'Blood Oxygen', category: 'cardiovascular', unit: '%' },
  'HKQuantityTypeIdentifierRespiratoryRate': { name: 'Respiratory Rate', category: 'cardiovascular', unit: 'breaths/min' },
  'HKQuantityTypeIdentifierBodyMassIndex': { name: 'BMI', category: 'body_composition', unit: 'kg/m²' },
};

interface ParsedRecord {
  type: string;
  value: number;
  date: string;
  unit: string;
}

/**
 * Parse Apple Health XML export data.
 * Apple Health exports are large XML files; we extract Record elements.
 */
export function parseAppleHealthXML(xmlContent: string): ParsedRecord[] {
  const records: ParsedRecord[] = [];

  // Use regex to extract Record elements (faster than full XML parse for large files)
  const recordRegex = /<Record\s+[^>]*?type="([^"]+)"[^>]*?value="([^"]+)"[^>]*?startDate="([^"]+)"[^>]*?unit="([^"]*)"[^>]*?\/?>/g;
  // Also match records where attributes are in different order
  const altRegex = /<Record\s+[^>]*?type="([^"]+)"[^>]*?startDate="([^"]+)"[^>]*?value="([^"]+)"[^>]*?unit="([^"]*)"[^>]*?\/?>/g;

  let match;
  while ((match = recordRegex.exec(xmlContent)) !== null) {
    const [, type, value, startDate, unit] = match;
    if (RECORD_TYPE_MAP[type]) {
      records.push({
        type,
        value: parseFloat(value),
        date: startDate.split(' ')[0], // extract date portion
        unit,
      });
    }
  }

  while ((match = altRegex.exec(xmlContent)) !== null) {
    const [, type, startDate, value, unit] = match;
    if (RECORD_TYPE_MAP[type] && !records.find(r => r.type === type && r.date === startDate.split(' ')[0])) {
      records.push({
        type,
        value: parseFloat(value),
        date: startDate.split(' ')[0],
        unit,
      });
    }
  }

  return records;
}

/**
 * Convert parsed records into time series grouped by metric type
 */
export function buildAppleHealthTimeSeries(records: ParsedRecord[]): MetricTimeSeries[] {
  const grouped: Record<string, ParsedRecord[]> = {};

  for (const record of records) {
    const key = record.type;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(record);
  }

  return Object.entries(grouped)
    .filter(([type]) => RECORD_TYPE_MAP[type])
    .map(([type, recs]) => {
      const meta = RECORD_TYPE_MAP[type];
      // For metrics like steps, aggregate by day
      const dailyAggregated = aggregateDaily(recs, type);
      return {
        metricName: meta.name,
        unit: meta.unit,
        category: meta.category,
        source: 'apple_health' as const,
        dataPoints: dailyAggregated.map(r => ({ date: r.date, value: r.value })),
      };
    });
}

function aggregateDaily(records: ParsedRecord[], type: string): ParsedRecord[] {
  const byDate: Record<string, number[]> = {};
  for (const r of records) {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r.value);
  }

  const sumTypes = ['HKQuantityTypeIdentifierStepCount', 'HKQuantityTypeIdentifierActiveEnergyBurned'];
  const useSum = sumTypes.includes(type);

  return Object.entries(byDate)
    .map(([date, values]) => ({
      type,
      date,
      value: useSum ? values.reduce((a, b) => a + b, 0) : values.reduce((a, b) => a + b, 0) / values.length,
      unit: records[0].unit,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get the latest metric values from Apple Health data
 */
export function getLatestAppleHealthMetrics(timeSeries: MetricTimeSeries[]): HealthMetric[] {
  return timeSeries
    .filter(ts => ts.dataPoints.length > 0)
    .map(ts => {
      const latest = ts.dataPoints[ts.dataPoints.length - 1];
      return {
        id: uuidv4(),
        name: ts.metricName,
        value: Math.round(latest.value * 10) / 10,
        unit: ts.unit,
        category: ts.category,
        source: 'apple_health' as const,
        date: latest.date,
        status: 'normal' as const,
      };
    });
}

/**
 * Generate demo Apple Health data for showcase purposes
 */
export function generateDemoAppleHealthData(): MetricTimeSeries[] {
  const days = 90;
  const now = new Date();

  function dateStr(daysAgo: number): string {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  }

  function jitter(base: number, range: number): number {
    return Math.round((base + (Math.random() - 0.5) * range) * 10) / 10;
  }

  const dates = Array.from({ length: days }, (_, i) => dateStr(days - 1 - i));

  return [
    {
      metricName: 'Resting Heart Rate',
      unit: 'bpm',
      category: 'cardiovascular',
      source: 'apple_health',
      dataPoints: dates.map(d => ({ date: d, value: jitter(58, 10) })),
    },
    {
      metricName: 'Heart Rate Variability',
      unit: 'ms',
      category: 'cardiovascular',
      source: 'apple_health',
      dataPoints: dates.map(d => ({ date: d, value: jitter(45, 20) })),
    },
    {
      metricName: 'Steps',
      unit: 'steps',
      category: 'activity',
      source: 'apple_health',
      dataPoints: dates.map(d => ({ date: d, value: Math.round(jitter(8500, 5000)) })),
    },
    {
      metricName: 'Active Energy',
      unit: 'kcal',
      category: 'activity',
      source: 'apple_health',
      dataPoints: dates.map(d => ({ date: d, value: Math.round(jitter(450, 200)) })),
    },
    {
      metricName: 'VO2 Max',
      unit: 'mL/kg/min',
      category: 'cardiovascular',
      source: 'apple_health',
      dataPoints: dates.filter((_, i) => i % 7 === 0).map(d => ({ date: d, value: jitter(42, 4) })),
    },
    {
      metricName: 'Blood Oxygen',
      unit: '%',
      category: 'cardiovascular',
      source: 'apple_health',
      dataPoints: dates.map(d => ({ date: d, value: jitter(97.5, 3) })),
    },
    {
      metricName: 'Weight',
      unit: 'kg',
      category: 'body_composition',
      source: 'apple_health',
      dataPoints: dates.filter((_, i) => i % 3 === 0).map(d => ({ date: d, value: jitter(75, 2) })),
    },
  ];
}
