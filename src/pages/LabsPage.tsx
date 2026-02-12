import React, { useState } from 'react';
import { LabResult, MetricCategory } from '../models/types';

interface LabsPageProps {
  labResults: LabResult[];
}

const CATEGORY_LABELS: Record<MetricCategory, string> = {
  cardiovascular: 'Cardiovascular',
  metabolic: 'Metabolic',
  sleep: 'Sleep',
  activity: 'Activity',
  body_composition: 'Body Composition',
  inflammation: 'Inflammation',
  hormones: 'Hormones',
  nutrients: 'Nutrients',
  liver: 'Liver',
  kidney: 'Kidney',
  thyroid: 'Thyroid',
  blood: 'Blood',
};

export default function LabsPage({ labResults }: LabsPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  if (labResults.length === 0) {
    return (
      <div>
        <div className="page-header">
          <h2 className="page-title">Lab Results</h2>
          <p className="page-subtitle">Upload lab results from Function Health or any lab provider</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">&#128300;</div>
          <div className="empty-state-title">No Lab Results</div>
          <div className="empty-state-text">
            Upload a CSV from Function Health, Quest Diagnostics, LabCorp, or any provider to see your results with optimal ranges.
          </div>
        </div>
      </div>
    );
  }

  const categories = Array.from(new Set(labResults.map(r => r.category)));
  const filtered = labResults.filter(r => {
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    return true;
  });

  // Group by category
  const grouped: Record<string, LabResult[]> = {};
  for (const result of filtered) {
    const cat = result.category;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(result);
  }

  const statusCounts = {
    optimal: labResults.filter(r => r.status === 'optimal').length,
    normal: labResults.filter(r => r.status === 'normal').length,
    borderline: labResults.filter(r => r.status === 'borderline').length,
    out_of_range: labResults.filter(r => r.status === 'out_of_range').length,
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Lab Results</h2>
        <p className="page-subtitle">
          {labResults.length} biomarkers &middot; {statusCounts.optimal} optimal &middot;{' '}
          {statusCounts.borderline + statusCounts.out_of_range > 0 && (
            <span style={{ color: 'var(--color-warning)' }}>
              {statusCounts.borderline + statusCounts.out_of_range} need attention
            </span>
          )}
        </p>
      </div>

      {/* Status summary */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="metric-card" onClick={() => setStatusFilter('optimal')} style={{ cursor: 'pointer' }}>
          <div className="metric-label">Optimal</div>
          <div className="metric-value" style={{ color: 'var(--color-positive)' }}>{statusCounts.optimal}</div>
        </div>
        <div className="metric-card" onClick={() => setStatusFilter('normal')} style={{ cursor: 'pointer' }}>
          <div className="metric-label">Normal</div>
          <div className="metric-value" style={{ color: 'var(--color-primary-light)' }}>{statusCounts.normal}</div>
        </div>
        <div className="metric-card" onClick={() => setStatusFilter('borderline')} style={{ cursor: 'pointer' }}>
          <div className="metric-label">Borderline</div>
          <div className="metric-value" style={{ color: 'var(--color-warning)' }}>{statusCounts.borderline}</div>
        </div>
        <div className="metric-card" onClick={() => setStatusFilter('out_of_range')} style={{ cursor: 'pointer' }}>
          <div className="metric-label">Out of Range</div>
          <div className="metric-value" style={{ color: 'var(--color-critical)' }}>{statusCounts.out_of_range}</div>
        </div>
      </div>

      <div className="filter-bar">
        <button className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`} onClick={() => { setCategoryFilter('all'); setStatusFilter('all'); }}>
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`filter-chip ${categoryFilter === cat ? 'active' : ''}`}
            onClick={() => setCategoryFilter(cat)}
          >
            {CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      {Object.entries(grouped).map(([category, results]) => (
        <div key={category} className="section">
          <h3 className="section-title">{CATEGORY_LABELS[category as MetricCategory] || category}</h3>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Biomarker</th>
                  <th>Value</th>
                  <th>Status</th>
                  <th>Reference Range</th>
                  <th>Optimal Range</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, idx) => {
                  // Calculate position of value on the range bar
                  const rangeWidth = result.referenceRange.high - result.referenceRange.low;
                  const extendedLow = result.referenceRange.low - rangeWidth * 0.15;
                  const extendedHigh = result.referenceRange.high + rangeWidth * 0.15;
                  const totalRange = extendedHigh - extendedLow;
                  const markerPos = Math.max(0, Math.min(100, ((result.value - extendedLow) / totalRange) * 100));
                  const optStart = result.optimalRange
                    ? ((result.optimalRange.low - extendedLow) / totalRange) * 100
                    : 0;
                  const optWidth = result.optimalRange
                    ? ((result.optimalRange.high - result.optimalRange.low) / totalRange) * 100
                    : 0;

                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 500 }}>{result.testName}</td>
                      <td>
                        <span className="lab-value">{result.value}</span>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: 12, marginLeft: 4 }}>{result.unit}</span>
                        <div className="range-bar">
                          {result.optimalRange && (
                            <div
                              className="range-bar-fill"
                              style={{
                                left: `${optStart}%`,
                                width: `${optWidth}%`,
                                background: 'rgba(34, 197, 94, 0.2)',
                              }}
                            />
                          )}
                          <div
                            className="range-bar-marker"
                            style={{
                              left: `${markerPos}%`,
                              background: result.status === 'optimal' ? 'var(--color-positive)'
                                : result.status === 'normal' ? 'var(--color-primary-light)'
                                : result.status === 'borderline' ? 'var(--color-warning)'
                                : 'var(--color-critical)',
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <span className={`metric-status status-${result.status}`}>
                          {result.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="lab-range">
                        {result.referenceRange.low} - {result.referenceRange.high} {result.unit}
                      </td>
                      <td className="lab-optimal">
                        {result.optimalRange
                          ? `${result.optimalRange.low} - ${result.optimalRange.high} ${result.unit}`
                          : '—'
                        }
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
