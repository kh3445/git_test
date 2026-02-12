import { DexcomReading, DexcomSummary, MetricTimeSeries } from '../models/types';

/**
 * Parse Dexcom Clarity CSV export.
 * Dexcom exports have columns: Timestamp, Glucose Value (mg/dL), etc.
 */
export function parseDexcomCSV(csvContent: string): DexcomReading[] {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const tsIdx = headers.findIndex(h => h.includes('timestamp') || h.includes('time') || h.includes('date'));
  const glucoseIdx = headers.findIndex(h => h.includes('glucose') || h.includes('value') || h.includes('reading'));
  const trendIdx = headers.findIndex(h => h.includes('trend'));

  const readings: DexcomReading[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    const glucoseValue = parseFloat(cols[glucoseIdx >= 0 ? glucoseIdx : 1]);
    if (isNaN(glucoseValue)) continue;

    const trendStr = cols[trendIdx >= 0 ? trendIdx : -1] || '';
    readings.push({
      timestamp: cols[tsIdx >= 0 ? tsIdx : 0],
      glucoseValue,
      trend: parseTrend(trendStr),
      rateOfChange: 0,
    });
  }

  // Calculate rate of change between consecutive readings
  for (let i = 1; i < readings.length; i++) {
    const timeDiff = (new Date(readings[i].timestamp).getTime() - new Date(readings[i - 1].timestamp).getTime()) / 60000;
    if (timeDiff > 0) {
      readings[i].rateOfChange = Math.round(((readings[i].glucoseValue - readings[i - 1].glucoseValue) / timeDiff) * 10) / 10;
    }
  }

  return readings;
}

function parseTrend(trend: string): DexcomReading['trend'] {
  const t = trend.toLowerCase();
  if (t.includes('rising') && t.includes('fast')) return 'rising_fast';
  if (t.includes('rising')) return 'rising';
  if (t.includes('falling') && t.includes('fast')) return 'falling_fast';
  if (t.includes('falling')) return 'falling';
  return 'stable';
}

/**
 * Summarize Dexcom readings by day
 */
export function summarizeDexcomByDay(readings: DexcomReading[]): DexcomSummary[] {
  const byDay: Record<string, DexcomReading[]> = {};

  for (const reading of readings) {
    const date = reading.timestamp.split('T')[0] || reading.timestamp.split(' ')[0];
    if (!byDay[date]) byDay[date] = [];
    byDay[date].push(reading);
  }

  return Object.entries(byDay)
    .map(([date, dayReadings]) => {
      const values = dayReadings.map(r => r.glucoseValue);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      const sd = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length);
      const cv = (sd / avg) * 100;
      const inRange = values.filter(v => v >= 70 && v <= 180).length / values.length * 100;
      const belowRange = values.filter(v => v < 70).length / values.length * 100;
      const aboveRange = values.filter(v => v > 180).length / values.length * 100;

      return {
        date,
        averageGlucose: Math.round(avg),
        standardDeviation: Math.round(sd * 10) / 10,
        coefficientOfVariation: Math.round(cv * 10) / 10,
        timeInRange: Math.round(inRange),
        timeBelowRange: Math.round(belowRange),
        timeAboveRange: Math.round(aboveRange),
        gmi: Math.round((3.31 + 0.02392 * avg) * 10) / 10, // GMI formula
        readings: dayReadings,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Build time series from Dexcom summaries for charting
 */
export function buildDexcomTimeSeries(summaries: DexcomSummary[]): MetricTimeSeries[] {
  return [
    {
      metricName: 'Average Glucose',
      unit: 'mg/dL',
      category: 'metabolic',
      source: 'dexcom',
      dataPoints: summaries.map(s => ({ date: s.date, value: s.averageGlucose })),
    },
    {
      metricName: 'Time in Range',
      unit: '%',
      category: 'metabolic',
      source: 'dexcom',
      dataPoints: summaries.map(s => ({ date: s.date, value: s.timeInRange })),
    },
    {
      metricName: 'Glucose Variability (CV)',
      unit: '%',
      category: 'metabolic',
      source: 'dexcom',
      dataPoints: summaries.map(s => ({ date: s.date, value: s.coefficientOfVariation })),
    },
    {
      metricName: 'GMI (Est. A1c)',
      unit: '%',
      category: 'metabolic',
      source: 'dexcom',
      dataPoints: summaries.map(s => ({ date: s.date, value: s.gmi })),
    },
  ];
}

/**
 * Generate demo Dexcom data — simulates 14 days of CGM readings (every 5 minutes)
 */
export function generateDemoDexcomData(): DexcomSummary[] {
  const days = 14;
  const readingsPerDay = 288; // 24h * 12 (every 5 min)
  const now = new Date();

  const summaries: DexcomSummary[] = [];

  for (let d = days - 1; d >= 0; d--) {
    const dayDate = new Date(now);
    dayDate.setDate(dayDate.getDate() - d);
    const dateStr = dayDate.toISOString().split('T')[0];

    const readings: DexcomReading[] = [];
    let glucose = 95 + Math.random() * 15; // starting glucose

    for (let r = 0; r < readingsPerDay; r++) {
      const hour = r / 12;
      // Simulate meal spikes around 8am, 12pm, 7pm
      let mealEffect = 0;
      if (hour >= 8 && hour < 10) mealEffect = 25 * Math.sin(((hour - 8) / 2) * Math.PI);
      if (hour >= 12 && hour < 14) mealEffect = 35 * Math.sin(((hour - 12) / 2) * Math.PI);
      if (hour >= 19 && hour < 21) mealEffect = 30 * Math.sin(((hour - 19) / 2) * Math.PI);
      // Dawn phenomenon
      if (hour >= 4 && hour < 7) mealEffect = 10 * Math.sin(((hour - 4) / 3) * Math.PI);

      glucose += (Math.random() - 0.5) * 4 + mealEffect * 0.05;
      glucose = Math.max(65, Math.min(220, glucose));

      const timestamp = new Date(dayDate);
      timestamp.setHours(0, r * 5, 0, 0);

      readings.push({
        timestamp: timestamp.toISOString(),
        glucoseValue: Math.round(glucose),
        trend: 'stable',
        rateOfChange: 0,
      });
    }

    // Recalculate trends
    for (let i = 1; i < readings.length; i++) {
      const diff = readings[i].glucoseValue - readings[i - 1].glucoseValue;
      readings[i].rateOfChange = Math.round(diff * 10) / 10;
      if (diff > 3) readings[i].trend = diff > 6 ? 'rising_fast' : 'rising';
      else if (diff < -3) readings[i].trend = diff < -6 ? 'falling_fast' : 'falling';
      else readings[i].trend = 'stable';
    }

    const values = readings.map(r => r.glucoseValue);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length);

    summaries.push({
      date: dateStr,
      averageGlucose: Math.round(avg),
      standardDeviation: Math.round(sd * 10) / 10,
      coefficientOfVariation: Math.round((sd / avg * 100) * 10) / 10,
      timeInRange: Math.round(values.filter(v => v >= 70 && v <= 180).length / values.length * 100),
      timeBelowRange: Math.round(values.filter(v => v < 70).length / values.length * 100),
      timeAboveRange: Math.round(values.filter(v => v > 180).length / values.length * 100),
      gmi: Math.round((3.31 + 0.02392 * avg) * 10) / 10,
      readings,
    });
  }

  return summaries;
}
