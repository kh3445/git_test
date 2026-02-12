import React from 'react';
import { DashboardState } from '../models/types';
import SimpleChart from '../components/SimpleChart';

interface OverviewPageProps {
  state: DashboardState;
  onNavigate: (page: any) => void;
}

export default function OverviewPage({ state, onNavigate }: OverviewPageProps) {
  const { sources, metrics, timeSeries, blindSpots, insights, glucoseSummaries, sleepData } = state;
  const connectedCount = sources.filter(s => s.connected).length;
  const criticalBlindSpots = blindSpots.filter(b => b.severity === 'critical');
  const warningInsights = insights.filter(i => i.severity === 'warning' || i.severity === 'critical');
  const positiveInsights = insights.filter(i => i.severity === 'positive');

  // Key metrics for the overview
  const latestSleep = sleepData.length > 0 ? sleepData[sleepData.length - 1] : null;
  const latestGlucose = glucoseSummaries.length > 0 ? glucoseSummaries[glucoseSummaries.length - 1] : null;
  const rhrSeries = timeSeries.find(ts => ts.metricName === 'Resting Heart Rate' || ts.metricName === 'Resting HR (Oura)');
  const stepsSeries = timeSeries.find(ts => ts.metricName === 'Steps');
  const sleepScoreSeries = timeSeries.find(ts => ts.metricName === 'Sleep Score');
  const glucoseSeries = timeSeries.find(ts => ts.metricName === 'Average Glucose');

  if (connectedCount === 0) {
    return (
      <div>
        <div className="page-header">
          <h2 className="page-title">Health Dashboard</h2>
          <p className="page-subtitle">Connect your health data sources to get started</p>
        </div>

        <div className="section">
          <h3 className="section-title">Your Health Blind Spots</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 16, fontSize: 14 }}>
            Without any data connected, here are the health metrics most people are missing:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {blindSpots.slice(0, 5).map(spot => (
              <div key={spot.id} className={`blind-spot-card ${spot.severity}`}>
                <span className={`blind-spot-severity severity-${spot.severity}`}>{spot.severity}</span>
                <h4 className="blind-spot-title">{spot.title}</h4>
                <p className="blind-spot-description">{spot.description}</p>
              </div>
            ))}
          </div>
          {blindSpots.length > 5 && (
            <button
              onClick={() => onNavigate('blind_spots')}
              style={{
                marginTop: 16,
                padding: '10px 24px',
                background: 'var(--color-primary)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              View all {blindSpots.length} blind spots
            </button>
          )}
        </div>

        <div className="section">
          <h3 className="section-title">Connect Data Sources</h3>
          <div className="grid-2">
            {sources.map(src => (
              <div key={src.source} className="source-card" onClick={() => onNavigate('sources')} style={{ cursor: 'pointer' }}>
                <div className="source-icon">{src.icon}</div>
                <div className="source-info">
                  <div className="source-name">{src.label}</div>
                  <div className="source-status disconnected">Not connected</div>
                </div>
                <button className="upload-btn">Connect</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Health Dashboard</h2>
        <p className="page-subtitle">{connectedCount} sources connected &middot; {blindSpots.length} blind spots remaining</p>
      </div>

      {/* Summary Cards */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="summary-card" onClick={() => onNavigate('sources')}>
          <div className="summary-card-title">Data Sources</div>
          <div className="summary-card-value">{connectedCount}<span className="metric-unit">/ {sources.length}</span></div>
          <div className="summary-card-detail">connected</div>
        </div>

        <div className="summary-card" onClick={() => onNavigate('blind_spots')}>
          <div className="summary-card-title">Blind Spots</div>
          <div className="summary-card-value" style={{ color: criticalBlindSpots.length > 0 ? 'var(--color-critical)' : 'var(--color-warning)' }}>
            {blindSpots.length}
          </div>
          <div className="summary-card-detail">
            {criticalBlindSpots.length > 0 ? `${criticalBlindSpots.length} critical` : 'remaining'}
          </div>
        </div>

        <div className="summary-card" onClick={() => onNavigate('insights')}>
          <div className="summary-card-title">Alerts</div>
          <div className="summary-card-value" style={{ color: warningInsights.length > 0 ? 'var(--color-warning)' : 'var(--color-positive)' }}>
            {warningInsights.length}
          </div>
          <div className="summary-card-detail">
            {warningInsights.length > 0 ? 'need attention' : 'all clear'}
          </div>
        </div>

        <div className="summary-card" onClick={() => onNavigate('insights')}>
          <div className="summary-card-title">Positive</div>
          <div className="summary-card-value" style={{ color: 'var(--color-positive)' }}>
            {positiveInsights.length}
          </div>
          <div className="summary-card-detail">markers looking good</div>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {latestSleep && (
          <div className="metric-card" onClick={() => onNavigate('sleep')} style={{ cursor: 'pointer' }}>
            <div className="metric-label">Sleep Score</div>
            <div className="metric-value">{latestSleep.sleepScore}</div>
            <div className="metric-label" style={{ marginTop: 4 }}>
              {Math.round(latestSleep.totalSleepDuration / 60 * 10) / 10}h total
            </div>
          </div>
        )}

        {latestGlucose && (
          <div className="metric-card" onClick={() => onNavigate('glucose')} style={{ cursor: 'pointer' }}>
            <div className="metric-label">Avg Glucose</div>
            <div className="metric-value">{latestGlucose.averageGlucose}<span className="metric-unit">mg/dL</span></div>
            <div className="metric-label" style={{ marginTop: 4 }}>
              {latestGlucose.timeInRange}% in range
            </div>
          </div>
        )}

        {rhrSeries && rhrSeries.dataPoints.length > 0 && (
          <div className="metric-card">
            <div className="metric-label">Resting HR</div>
            <div className="metric-value">
              {Math.round(rhrSeries.dataPoints[rhrSeries.dataPoints.length - 1].value)}
              <span className="metric-unit">bpm</span>
            </div>
          </div>
        )}

        {stepsSeries && stepsSeries.dataPoints.length > 0 && (
          <div className="metric-card">
            <div className="metric-label">Steps Today</div>
            <div className="metric-value">
              {Math.round(stepsSeries.dataPoints[stepsSeries.dataPoints.length - 1].value).toLocaleString()}
            </div>
          </div>
        )}
      </div>

      {/* Trend Charts */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {sleepScoreSeries && (
          <div className="card" onClick={() => onNavigate('sleep')} style={{ cursor: 'pointer' }}>
            <div className="card-header">
              <div>
                <div className="card-title">Sleep Score</div>
                <div className="card-subtitle">Last 90 days</div>
              </div>
            </div>
            <SimpleChart series={sleepScoreSeries} color="#8b5cf6" />
          </div>
        )}

        {glucoseSeries && (
          <div className="card" onClick={() => onNavigate('glucose')} style={{ cursor: 'pointer' }}>
            <div className="card-header">
              <div>
                <div className="card-title">Average Glucose</div>
                <div className="card-subtitle">Last 14 days</div>
              </div>
            </div>
            <SimpleChart series={glucoseSeries} color="#22c55e" />
          </div>
        )}

        {rhrSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Resting Heart Rate</div>
                <div className="card-subtitle">Last 90 days</div>
              </div>
            </div>
            <SimpleChart series={rhrSeries} color="#ef4444" />
          </div>
        )}

        {stepsSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Daily Steps</div>
                <div className="card-subtitle">Last 90 days</div>
              </div>
            </div>
            <SimpleChart series={stepsSeries} color="#f59e0b" />
          </div>
        )}
      </div>

      {/* Top Insights */}
      {warningInsights.length > 0 && (
        <div className="section">
          <h3 className="section-title">
            Needs Attention
            <span className="badge badge-warning">{warningInsights.length}</span>
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {warningInsights.slice(0, 3).map(insight => (
              <div key={insight.id} className={`insight-card ${insight.severity}`}>
                <span className={`insight-severity severity-${insight.severity === 'critical' ? 'critical' : 'important'}`}>
                  {insight.severity}
                </span>
                <h4 className="insight-title">{insight.title}</h4>
                <p className="insight-description">{insight.description}</p>
              </div>
            ))}
            {warningInsights.length > 3 && (
              <button
                onClick={() => onNavigate('insights')}
                style={{
                  padding: '10px 24px',
                  background: 'var(--color-surface-raised)',
                  color: 'var(--color-text)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  fontSize: 14,
                  alignSelf: 'flex-start',
                }}
              >
                View all {insights.length} insights
              </button>
            )}
          </div>
        </div>
      )}

      {/* Critical Blind Spots */}
      {criticalBlindSpots.length > 0 && (
        <div className="section">
          <h3 className="section-title">
            Critical Blind Spots
            <span className="badge badge-critical">{criticalBlindSpots.length}</span>
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {criticalBlindSpots.slice(0, 2).map(spot => (
              <div key={spot.id} className={`blind-spot-card ${spot.severity}`}>
                <span className={`blind-spot-severity severity-${spot.severity}`}>{spot.severity}</span>
                <h4 className="blind-spot-title">{spot.title}</h4>
                <p className="blind-spot-description">{spot.description}</p>
              </div>
            ))}
            <button
              onClick={() => onNavigate('blind_spots')}
              style={{
                padding: '10px 24px',
                background: 'var(--color-surface-raised)',
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontSize: 14,
                alignSelf: 'flex-start',
              }}
            >
              View all {blindSpots.length} blind spots
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
