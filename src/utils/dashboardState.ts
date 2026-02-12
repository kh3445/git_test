import { DashboardState, DataSourceStatus } from '../models/types';
import { generateDemoAppleHealthData, getLatestAppleHealthMetrics } from '../parsers/appleHealth';
import { generateDemoOuraData, buildOuraTimeSeries } from '../parsers/oura';
import { generateDemoLabData } from '../parsers/functionHealth';
import { generateDemoDexcomData, buildDexcomTimeSeries } from '../parsers/dexcom';
import { detectBlindSpots } from '../engine/blindSpots';
import { generateInsights } from '../engine/insights';

const STORAGE_KEY = 'health_dashboard_state';

export function getDefaultSources(): DataSourceStatus[] {
  return [
    {
      source: 'apple_health',
      label: 'Apple Health',
      connected: false,
      lastSync: null,
      recordCount: 0,
      icon: '🍎',
    },
    {
      source: 'oura',
      label: 'Oura Ring',
      connected: false,
      lastSync: null,
      recordCount: 0,
      icon: '💍',
    },
    {
      source: 'function_health',
      label: 'Function Health',
      connected: false,
      lastSync: null,
      recordCount: 0,
      icon: '🧪',
    },
    {
      source: 'dexcom',
      label: 'Dexcom CGM',
      connected: false,
      lastSync: null,
      recordCount: 0,
      icon: '📊',
    },
  ];
}

/**
 * Generate a complete dashboard state with demo data from all sources.
 */
export function generateDemoDashboard(): DashboardState {
  const now = new Date().toISOString();

  // Generate demo data from each source
  const appleHealthTS = generateDemoAppleHealthData();
  const appleMetrics = getLatestAppleHealthMetrics(appleHealthTS);

  const ouraDemo = generateDemoOuraData();
  const ouraTS = buildOuraTimeSeries(ouraDemo.sleep, ouraDemo.readiness);

  const labData = generateDemoLabData();

  const dexcomSummaries = generateDemoDexcomData();
  const dexcomTS = buildDexcomTimeSeries(dexcomSummaries);

  const allTimeSeries = [...appleHealthTS, ...ouraTS, ...dexcomTS];

  const sources: DataSourceStatus[] = [
    { source: 'apple_health', label: 'Apple Health', connected: true, lastSync: now, recordCount: appleHealthTS.reduce((s, ts) => s + ts.dataPoints.length, 0), icon: '🍎' },
    { source: 'oura', label: 'Oura Ring', connected: true, lastSync: now, recordCount: ouraDemo.sleep.length + ouraDemo.readiness.length, icon: '💍' },
    { source: 'function_health', label: 'Function Health', connected: true, lastSync: now, recordCount: labData.results.length, icon: '🧪' },
    { source: 'dexcom', label: 'Dexcom CGM', connected: true, lastSync: now, recordCount: dexcomSummaries.reduce((s, d) => s + d.readings.length, 0), icon: '📊' },
  ];

  const blindSpots = detectBlindSpots(labData.results, allTimeSeries, sources);
  const insights = generateInsights(labData.results, allTimeSeries, dexcomSummaries, ouraDemo.sleep);

  return {
    sources,
    metrics: appleMetrics,
    timeSeries: allTimeSeries,
    blindSpots,
    insights,
    labResults: labData.results,
    glucoseSummaries: dexcomSummaries,
    sleepData: ouraDemo.sleep,
    readinessData: ouraDemo.readiness,
  };
}

/**
 * Generate an empty dashboard (no data connected) to show all blind spots
 */
export function generateEmptyDashboard(): DashboardState {
  const sources = getDefaultSources();
  const blindSpots = detectBlindSpots([], [], sources);

  return {
    sources,
    metrics: [],
    timeSeries: [],
    blindSpots,
    insights: [],
    labResults: [],
    glucoseSummaries: [],
    sleepData: [],
    readinessData: [],
  };
}
