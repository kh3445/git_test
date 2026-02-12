import React, { useState } from 'react';
import { DexcomSummary, MetricTimeSeries } from '../models/types';
import SimpleChart from '../components/SimpleChart';

interface GlucosePageProps {
  summaries: DexcomSummary[];
  timeSeries: MetricTimeSeries[];
}

export default function GlucosePage({ summaries, timeSeries }: GlucosePageProps) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  if (summaries.length === 0) {
    return (
      <div>
        <div className="page-header">
          <h2 className="page-title">Glucose Monitoring</h2>
          <p className="page-subtitle">Upload Dexcom CGM data to see your glucose patterns</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">&#128200;</div>
          <div className="empty-state-title">No CGM Data</div>
          <div className="empty-state-text">
            Connect your Dexcom account or upload a Clarity CSV export to see continuous glucose monitoring data, time in range, and meal response patterns.
          </div>
        </div>
      </div>
    );
  }

  // Aggregate stats
  const recentSummaries = summaries.slice(-7);
  const avgGlucose = Math.round(recentSummaries.reduce((s, d) => s + d.averageGlucose, 0) / recentSummaries.length);
  const avgTIR = Math.round(recentSummaries.reduce((s, d) => s + d.timeInRange, 0) / recentSummaries.length);
  const avgCV = Math.round(recentSummaries.reduce((s, d) => s + d.coefficientOfVariation, 0) / recentSummaries.length * 10) / 10;
  const avgGMI = Math.round(recentSummaries.reduce((s, d) => s + d.gmi, 0) / recentSummaries.length * 10) / 10;
  const avgSD = Math.round(recentSummaries.reduce((s, d) => s + d.standardDeviation, 0) / recentSummaries.length * 10) / 10;

  const selectedSummary = selectedDay !== null ? summaries[selectedDay] : null;

  const glucoseSeries = timeSeries.find(ts => ts.metricName === 'Average Glucose');
  const tirSeries = timeSeries.find(ts => ts.metricName === 'Time in Range');
  const cvSeries = timeSeries.find(ts => ts.metricName === 'Glucose Variability (CV)');

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Glucose Monitoring</h2>
        <p className="page-subtitle">
          {summaries.length} days of CGM data &middot; Dexcom continuous glucose monitor
        </p>
      </div>

      {/* Summary Stats */}
      <div className="glucose-stats">
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgGlucose}<span className="metric-unit">mg/dL</span></div>
          <div className="glucose-stat-label">Avg Glucose (7d)</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value" style={{ color: avgTIR >= 70 ? 'var(--color-positive)' : 'var(--color-warning)' }}>
            {avgTIR}%
          </div>
          <div className="glucose-stat-label">Time in Range</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value" style={{ color: avgCV <= 33 ? 'var(--color-positive)' : 'var(--color-warning)' }}>
            {avgCV}%
          </div>
          <div className="glucose-stat-label">Variability (CV)</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgGMI}%</div>
          <div className="glucose-stat-label">GMI (Est. A1c)</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgSD}</div>
          <div className="glucose-stat-label">Std Deviation</div>
        </div>
      </div>

      {/* Trend Charts */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {glucoseSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Average Glucose</div>
                <div className="card-subtitle">Daily average over monitoring period</div>
              </div>
            </div>
            <SimpleChart series={glucoseSeries} color="#22c55e" />
          </div>
        )}
        {tirSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Time in Range (70-180)</div>
                <div className="card-subtitle">Target: &gt;70%</div>
              </div>
            </div>
            <SimpleChart series={tirSeries} color="#6366f1" />
          </div>
        )}
      </div>

      {/* Daily Breakdown */}
      <div className="section">
        <h3 className="section-title">Daily Breakdown</h3>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="lab-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Avg Glucose</th>
                <th>Time in Range</th>
                <th>CV</th>
                <th>GMI</th>
                <th>Below Range</th>
                <th>Above Range</th>
              </tr>
            </thead>
            <tbody>
              {summaries.slice().reverse().map((summary, idx) => (
                <tr
                  key={summary.date}
                  onClick={() => setSelectedDay(summaries.length - 1 - idx)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ fontWeight: 500 }}>{summary.date}</td>
                  <td>
                    <span className="lab-value">{summary.averageGlucose}</span>
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 12, marginLeft: 4 }}>mg/dL</span>
                  </td>
                  <td>
                    <span style={{ color: summary.timeInRange >= 70 ? 'var(--color-positive)' : 'var(--color-warning)', fontWeight: 600 }}>
                      {summary.timeInRange}%
                    </span>
                  </td>
                  <td>
                    <span style={{ color: summary.coefficientOfVariation <= 33 ? 'var(--color-positive)' : 'var(--color-warning)' }}>
                      {summary.coefficientOfVariation}%
                    </span>
                  </td>
                  <td>{summary.gmi}%</td>
                  <td>
                    {summary.timeBelowRange > 0 ? (
                      <span style={{ color: 'var(--color-critical)' }}>{summary.timeBelowRange}%</span>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)' }}>0%</span>
                    )}
                  </td>
                  <td>
                    {summary.timeAboveRange > 0 ? (
                      <span style={{ color: 'var(--color-warning)' }}>{summary.timeAboveRange}%</span>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)' }}>0%</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Educational note */}
      <div className="card" style={{ marginTop: 24, borderColor: 'var(--color-primary)' }}>
        <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Understanding Your CGM Data</h4>
        <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>
          <p><strong>Time in Range (70-180 mg/dL):</strong> Target &gt;70%. This is the primary CGM metric — it shows what percentage of time your glucose stays in a healthy range.</p>
          <p style={{ marginTop: 8 }}><strong>Coefficient of Variation (CV):</strong> Target &lt;33%. This measures glucose stability. Lower is better — high variability can damage blood vessels even when average glucose is normal.</p>
          <p style={{ marginTop: 8 }}><strong>GMI (Glucose Management Indicator):</strong> An estimated A1c based on your CGM data. Unlike lab A1c (which measures glycated hemoglobin over ~3 months), GMI reflects your recent glucose patterns.</p>
        </div>
      </div>
    </div>
  );
}
