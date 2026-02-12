import { OuraSleepData, OuraReadinessData, OuraActivityData, MetricTimeSeries } from '../models/types';

/**
 * Parse Oura Ring JSON export.
 * Oura provides data via their API or as JSON exports.
 */
export function parseOuraSleepJSON(jsonContent: string): OuraSleepData[] {
  const raw = JSON.parse(jsonContent);
  const sleepData: OuraSleepData[] = [];

  // Handle both Oura API format and export format
  const records = raw.sleep || raw.data || raw;
  if (!Array.isArray(records)) return [];

  for (const record of records) {
    sleepData.push({
      date: record.day || record.summary_date || record.date,
      totalSleepDuration: record.total_sleep_duration
        ? Math.round(record.total_sleep_duration / 60)
        : record.total || 0,
      remSleep: record.rem_sleep_duration
        ? Math.round(record.rem_sleep_duration / 60)
        : record.rem || 0,
      deepSleep: record.deep_sleep_duration
        ? Math.round(record.deep_sleep_duration / 60)
        : record.deep || 0,
      lightSleep: record.light_sleep_duration
        ? Math.round(record.light_sleep_duration / 60)
        : record.light || 0,
      awake: record.awake_time
        ? Math.round(record.awake_time / 60)
        : record.awake || 0,
      sleepEfficiency: record.efficiency || 0,
      sleepScore: record.score || 0,
      latency: record.latency
        ? Math.round(record.latency / 60)
        : record.onset_latency || 0,
      restingHeartRate: record.lowest_heart_rate || record.hr_lowest || 0,
      hrv: record.average_hrv || record.rmssd || 0,
      respiratoryRate: record.average_breath || record.breath_average || 0,
      bodyTemperatureDeviation: record.temperature_deviation || record.temperature_delta || 0,
    });
  }

  return sleepData.sort((a, b) => a.date.localeCompare(b.date));
}

export function parseOuraReadinessJSON(jsonContent: string): OuraReadinessData[] {
  const raw = JSON.parse(jsonContent);
  const records = raw.readiness || raw.data || raw;
  if (!Array.isArray(records)) return [];

  return records.map((record: any) => ({
    date: record.day || record.summary_date || record.date,
    score: record.score || 0,
    temperatureDeviation: record.temperature_deviation || record.temperature_delta || 0,
    hrv: record.average_hrv || record.rmssd || 0,
    restingHeartRate: record.lowest_heart_rate || record.hr_lowest || 0,
    previousDayActivity: record.score_previous_day || record.activity_balance || 0,
  })).sort((a: OuraReadinessData, b: OuraReadinessData) => a.date.localeCompare(b.date));
}

/**
 * Convert Oura sleep data to time series for charting
 */
export function buildOuraTimeSeries(
  sleepData: OuraSleepData[],
  readinessData: OuraReadinessData[]
): MetricTimeSeries[] {
  const series: MetricTimeSeries[] = [];

  if (sleepData.length > 0) {
    series.push(
      {
        metricName: 'Sleep Score',
        unit: 'score',
        category: 'sleep',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: d.sleepScore })),
      },
      {
        metricName: 'Total Sleep',
        unit: 'hours',
        category: 'sleep',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: Math.round((d.totalSleepDuration / 60) * 10) / 10 })),
      },
      {
        metricName: 'Deep Sleep',
        unit: 'hours',
        category: 'sleep',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: Math.round((d.deepSleep / 60) * 10) / 10 })),
      },
      {
        metricName: 'REM Sleep',
        unit: 'hours',
        category: 'sleep',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: Math.round((d.remSleep / 60) * 10) / 10 })),
      },
      {
        metricName: 'Sleep Efficiency',
        unit: '%',
        category: 'sleep',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: d.sleepEfficiency })),
      },
      {
        metricName: 'HRV (Oura)',
        unit: 'ms',
        category: 'cardiovascular',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: d.hrv })),
      },
      {
        metricName: 'Resting HR (Oura)',
        unit: 'bpm',
        category: 'cardiovascular',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: d.restingHeartRate })),
      },
      {
        metricName: 'Body Temperature Deviation',
        unit: '°C',
        category: 'body_composition',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: d.bodyTemperatureDeviation })),
      },
      {
        metricName: 'Respiratory Rate',
        unit: 'breaths/min',
        category: 'cardiovascular',
        source: 'oura',
        dataPoints: sleepData.map(d => ({ date: d.date, value: d.respiratoryRate })),
      }
    );
  }

  if (readinessData.length > 0) {
    series.push({
      metricName: 'Readiness Score',
      unit: 'score',
      category: 'sleep',
      source: 'oura',
      dataPoints: readinessData.map(d => ({ date: d.date, value: d.score })),
    });
  }

  return series;
}

/**
 * Generate demo Oura data
 */
export function generateDemoOuraData(): { sleep: OuraSleepData[]; readiness: OuraReadinessData[] } {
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

  const sleep: OuraSleepData[] = [];
  const readiness: OuraReadinessData[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = dateStr(i);
    const sleepScore = Math.round(jitter(78, 30));

    sleep.push({
      date,
      totalSleepDuration: Math.round(jitter(420, 120)),
      remSleep: Math.round(jitter(90, 40)),
      deepSleep: Math.round(jitter(80, 40)),
      lightSleep: Math.round(jitter(240, 60)),
      awake: Math.round(jitter(30, 20)),
      sleepEfficiency: Math.round(jitter(88, 12)),
      sleepScore,
      latency: Math.round(jitter(12, 10)),
      restingHeartRate: Math.round(jitter(55, 10)),
      hrv: Math.round(jitter(42, 20)),
      respiratoryRate: jitter(15.5, 2),
      bodyTemperatureDeviation: jitter(0, 0.8),
    });

    readiness.push({
      date,
      score: Math.round(jitter(75, 30)),
      temperatureDeviation: jitter(0, 0.8),
      hrv: Math.round(jitter(42, 20)),
      restingHeartRate: Math.round(jitter(55, 10)),
      previousDayActivity: Math.round(jitter(70, 30)),
    });
  }

  return { sleep, readiness };
}
