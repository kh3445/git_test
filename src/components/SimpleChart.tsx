import React from 'react';
import { MetricTimeSeries } from '../models/types';

interface SimpleChartProps {
  series: MetricTimeSeries;
  height?: number;
  color?: string;
  showDots?: boolean;
}

/**
 * A lightweight SVG line chart that doesn't require recharts.
 * Used for inline sparklines and metric trend charts.
 */
export default function SimpleChart({ series, height = 120, color = '#6366f1', showDots = false }: SimpleChartProps) {
  const data = series.dataPoints;
  if (data.length < 2) return <div className="empty-state"><p>Not enough data</p></div>;

  const width = 600;
  const padding = { top: 10, right: 10, bottom: 25, left: 50 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const values = data.map(d => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const xScale = (i: number) => padding.left + (i / (data.length - 1)) * chartW;
  const yScale = (v: number) => padding.top + chartH - ((v - minVal) / range) * chartH;

  const pathD = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.value)}`).join(' ');

  // Area fill
  const areaD = pathD + ` L ${xScale(data.length - 1)} ${padding.top + chartH} L ${xScale(0)} ${padding.top + chartH} Z`;

  // Y-axis labels
  const yLabels = [minVal, minVal + range * 0.5, maxVal].map(v => Math.round(v * 10) / 10);

  // X-axis labels (first, middle, last dates)
  const xLabels = [data[0], data[Math.floor(data.length / 2)], data[data.length - 1]].map(d => {
    const date = new Date(d.date);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id={`grad-${series.metricName.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {yLabels.map((v, i) => (
        <g key={i}>
          <line
            x1={padding.left}
            y1={yScale(v)}
            x2={width - padding.right}
            y2={yScale(v)}
            stroke="#2a3548"
            strokeDasharray="4 4"
          />
          <text
            x={padding.left - 8}
            y={yScale(v) + 4}
            textAnchor="end"
            fill="#64748b"
            fontSize="10"
          >
            {v}
          </text>
        </g>
      ))}

      {/* X labels */}
      {xLabels.map((label, i) => (
        <text
          key={i}
          x={padding.left + (i / 2) * chartW}
          y={height - 4}
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
        >
          {label}
        </text>
      ))}

      {/* Area */}
      <path d={areaD} fill={`url(#grad-${series.metricName.replace(/\s/g, '')})`} />

      {/* Line */}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Dots */}
      {showDots && data.map((d, i) => (
        <circle
          key={i}
          cx={xScale(i)}
          cy={yScale(d.value)}
          r="2.5"
          fill={color}
        />
      ))}

      {/* Latest value highlight */}
      <circle
        cx={xScale(data.length - 1)}
        cy={yScale(data[data.length - 1].value)}
        r="4"
        fill={color}
        stroke="#111827"
        strokeWidth="2"
      />
    </svg>
  );
}
