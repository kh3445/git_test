import React from 'react';
import { OuraSleepData, OuraReadinessData, MetricTimeSeries } from '../models/types';
import SimpleChart from '../components/SimpleChart';

interface SleepPageProps {
  sleepData: OuraSleepData[];
  readinessData: OuraReadinessData[];
  timeSeries: MetricTimeSeries[];
}

export default function SleepPage({ sleepData, readinessData, timeSeries }: SleepPageProps) {
  if (sleepData.length === 0) {
    return (
      <div>
        <div className="page-header">
          <h2 className="page-title">Sleep Analysis</h2>
          <p className="page-subtitle">Connect your Oura Ring to see detailed sleep architecture</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">&#127769;</div>
          <div className="empty-state-title">No Sleep Data</div>
          <div className="empty-state-text">
            Upload Oura Ring data to see your sleep stages, HRV, body temperature, and recovery trends.
          </div>
        </div>
      </div>
    );
  }

  // Aggregate stats
  const recent7 = sleepData.slice(-7);
  const avgSleepHours = Math.round(recent7.reduce((s, d) => s + d.totalSleepDuration, 0) / recent7.length / 60 * 10) / 10;
  const avgDeep = Math.round(recent7.reduce((s, d) => s + d.deepSleep, 0) / recent7.length);
  const avgREM = Math.round(recent7.reduce((s, d) => s + d.remSleep, 0) / recent7.length);
  const avgScore = Math.round(recent7.reduce((s, d) => s + d.sleepScore, 0) / recent7.length);
  const avgEfficiency = Math.round(recent7.reduce((s, d) => s + d.sleepEfficiency, 0) / recent7.length);
  const avgHRV = Math.round(recent7.reduce((s, d) => s + d.hrv, 0) / recent7.length);
  const avgRHR = Math.round(recent7.reduce((s, d) => s + d.restingHeartRate, 0) / recent7.length);

  const readinessAvg = readinessData.length >= 7
    ? Math.round(readinessData.slice(-7).reduce((s, d) => s + d.score, 0) / 7)
    : null;

  const sleepScoreSeries = timeSeries.find(ts => ts.metricName === 'Sleep Score');
  const deepSleepSeries = timeSeries.find(ts => ts.metricName === 'Deep Sleep');
  const hrvSeries = timeSeries.find(ts => ts.metricName === 'HRV (Oura)');
  const tempSeries = timeSeries.find(ts => ts.metricName === 'Body Temperature Deviation');

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Sleep Analysis</h2>
        <p className="page-subtitle">
          {sleepData.length} nights of data from Oura Ring
        </p>
      </div>

      {/* Summary Stats */}
      <div className="glucose-stats">
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgScore}</div>
          <div className="glucose-stat-label">Sleep Score (7d)</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgSleepHours}<span className="metric-unit">h</span></div>
          <div className="glucose-stat-label">Avg Duration</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value" style={{ color: avgDeep >= 60 ? 'var(--color-positive)' : 'var(--color-warning)' }}>
            {avgDeep}<span className="metric-unit">min</span>
          </div>
          <div className="glucose-stat-label">Deep Sleep</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgREM}<span className="metric-unit">min</span></div>
          <div className="glucose-stat-label">REM Sleep</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgEfficiency}%</div>
          <div className="glucose-stat-label">Efficiency</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgHRV}<span className="metric-unit">ms</span></div>
          <div className="glucose-stat-label">HRV</div>
        </div>
        <div className="glucose-stat">
          <div className="glucose-stat-value">{avgRHR}<span className="metric-unit">bpm</span></div>
          <div className="glucose-stat-label">Resting HR</div>
        </div>
        {readinessAvg && (
          <div className="glucose-stat">
            <div className="glucose-stat-value">{readinessAvg}</div>
            <div className="glucose-stat-label">Readiness</div>
          </div>
        )}
      </div>

      {/* Trend Charts */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {sleepScoreSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Sleep Score</div>
                <div className="card-subtitle">Nightly sleep quality score</div>
              </div>
            </div>
            <SimpleChart series={sleepScoreSeries} color="#8b5cf6" />
          </div>
        )}
        {deepSleepSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Deep Sleep</div>
                <div className="card-subtitle">Target: 1.5-2 hours per night</div>
              </div>
            </div>
            <SimpleChart series={deepSleepSeries} color="#6366f1" />
          </div>
        )}
        {hrvSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Heart Rate Variability</div>
                <div className="card-subtitle">Nightly HRV — higher is generally better</div>
              </div>
            </div>
            <SimpleChart series={hrvSeries} color="#22c55e" />
          </div>
        )}
        {tempSeries && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Body Temperature Deviation</div>
                <div className="card-subtitle">Deviation from baseline — spikes may indicate illness</div>
              </div>
            </div>
            <SimpleChart series={tempSeries} color="#f59e0b" />
          </div>
        )}
      </div>

      {/* Recent Nights */}
      <div className="section">
        <h3 className="section-title">Recent Nights</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sleepData.slice(-14).reverse().map(night => {
            const total = night.deepSleep + night.remSleep + night.lightSleep + night.awake;
            const deepPct = total > 0 ? (night.deepSleep / total) * 100 : 0;
            const remPct = total > 0 ? (night.remSleep / total) * 100 : 0;
            const lightPct = total > 0 ? (night.lightSleep / total) * 100 : 0;
            const awakePct = total > 0 ? (night.awake / total) * 100 : 0;

            return (
              <div key={night.date} className="card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{night.date}</span>
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 13, marginLeft: 12 }}>
                      Score: {night.sleepScore} &middot; {Math.round(night.totalSleepDuration / 60 * 10) / 10}h total
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--color-text-muted)' }}>
                    <span>HRV: {night.hrv}ms</span>
                    <span>RHR: {night.restingHeartRate}bpm</span>
                    <span>Efficiency: {night.sleepEfficiency}%</span>
                  </div>
                </div>

                {/* Sleep architecture bar */}
                <div className="sleep-bar">
                  <div className="sleep-bar-segment sleep-deep" style={{ width: `${deepPct}%` }} title={`Deep: ${night.deepSleep}min`}>
                    {deepPct > 10 ? `${night.deepSleep}m` : ''}
                  </div>
                  <div className="sleep-bar-segment sleep-rem" style={{ width: `${remPct}%` }} title={`REM: ${night.remSleep}min`}>
                    {remPct > 10 ? `${night.remSleep}m` : ''}
                  </div>
                  <div className="sleep-bar-segment sleep-light" style={{ width: `${lightPct}%` }} title={`Light: ${night.lightSleep}min`}>
                    {lightPct > 10 ? `${night.lightSleep}m` : ''}
                  </div>
                  <div className="sleep-bar-segment sleep-awake" style={{ width: `${awakePct}%` }} title={`Awake: ${night.awake}min`}>
                    {awakePct > 8 ? `${night.awake}m` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#6366f1', display: 'inline-block' }} />
                    Deep
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#8b5cf6', display: 'inline-block' }} />
                    REM
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#a78bfa', display: 'inline-block' }} />
                    Light
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#475569', display: 'inline-block' }} />
                    Awake
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Educational Note */}
      <div className="card" style={{ marginTop: 24, borderColor: 'var(--color-primary)' }}>
        <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Understanding Sleep Architecture</h4>
        <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>
          <p><strong>Deep Sleep (target: 1.5-2h):</strong> Critical for physical recovery, growth hormone release, and brain waste clearance via the glymphatic system. Alcohol, late exercise, and high room temperature reduce deep sleep.</p>
          <p style={{ marginTop: 8 }}><strong>REM Sleep (target: 1.5-2h):</strong> Essential for memory consolidation, emotional processing, and creativity. REM tends to increase in the later sleep cycles, so short sleep disproportionately cuts REM.</p>
          <p style={{ marginTop: 8 }}><strong>HRV During Sleep:</strong> Your nighttime HRV is the most reliable reading. Declining trends may indicate overtraining, stress, or early illness — often days before symptoms appear.</p>
        </div>
      </div>
    </div>
  );
}
