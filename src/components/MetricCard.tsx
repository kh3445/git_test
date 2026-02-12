import React from 'react';

interface MetricCardProps {
  label: string;
  value: number | string;
  unit: string;
  status?: 'optimal' | 'normal' | 'borderline' | 'out_of_range';
  trend?: 'up' | 'down' | 'stable';
}

export default function MetricCard({ label, value, unit, status, trend }: MetricCardProps) {
  const trendIcon = trend === 'up' ? ' ↑' : trend === 'down' ? ' ↓' : '';

  return (
    <div className="metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-value">
        {typeof value === 'number' ? value.toLocaleString() : value}
        <span className="metric-unit">{unit}</span>
        {trendIcon && <span style={{ fontSize: 16, marginLeft: 4 }}>{trendIcon}</span>}
      </div>
      {status && (
        <span className={`metric-status status-${status}`}>
          {status.replace('_', ' ')}
        </span>
      )}
    </div>
  );
}
