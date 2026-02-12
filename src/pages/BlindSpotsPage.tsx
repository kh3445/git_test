import React, { useState } from 'react';
import { BlindSpot, MetricCategory } from '../models/types';

interface BlindSpotsPageProps {
  blindSpots: BlindSpot[];
}

export default function BlindSpotsPage({ blindSpots }: BlindSpotsPageProps) {
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = Array.from(new Set(blindSpots.map(b => b.category)));

  const filtered = blindSpots.filter(b => {
    if (severityFilter !== 'all' && b.severity !== severityFilter) return false;
    if (categoryFilter !== 'all' && b.category !== categoryFilter) return false;
    return true;
  });

  const criticalCount = blindSpots.filter(b => b.severity === 'critical').length;
  const importantCount = blindSpots.filter(b => b.severity === 'important').length;

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Health Blind Spots</h2>
        <p className="page-subtitle">
          {blindSpots.length === 0
            ? 'All major health metrics are being tracked — great job!'
            : `${blindSpots.length} blind spots identified: ${criticalCount} critical, ${importantCount} important. These are health metrics that most people overlook, but that the latest research shows are highly significant.`
          }
        </p>
      </div>

      {blindSpots.length > 0 && (
        <>
          <div className="filter-bar">
            <button
              className={`filter-chip ${severityFilter === 'all' ? 'active' : ''}`}
              onClick={() => setSeverityFilter('all')}
            >
              All ({blindSpots.length})
            </button>
            <button
              className={`filter-chip ${severityFilter === 'critical' ? 'active' : ''}`}
              onClick={() => setSeverityFilter('critical')}
            >
              Critical ({criticalCount})
            </button>
            <button
              className={`filter-chip ${severityFilter === 'important' ? 'active' : ''}`}
              onClick={() => setSeverityFilter('important')}
            >
              Important ({importantCount})
            </button>
            <button
              className={`filter-chip ${severityFilter === 'informational' ? 'active' : ''}`}
              onClick={() => setSeverityFilter('informational')}
            >
              Informational
            </button>
            <span style={{ width: 1, height: 24, background: 'var(--color-border)', margin: '0 8px' }} />
            <button
              className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`}
              onClick={() => setCategoryFilter('all')}
            >
              All Categories
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                className={`filter-chip ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.map(spot => (
              <div
                key={spot.id}
                className={`blind-spot-card ${spot.severity}`}
                onClick={() => setExpandedId(expandedId === spot.id ? null : spot.id)}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span className={`blind-spot-severity severity-${spot.severity}`}>{spot.severity}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                    {spot.category.replace('_', ' ')}
                  </span>
                </div>
                <h4 className="blind-spot-title">{spot.title}</h4>
                <p className="blind-spot-description">{spot.description}</p>

                {expandedId === spot.id && (
                  <div style={{ marginTop: 8 }}>
                    <div className="blind-spot-section">
                      <div className="blind-spot-section-title">Why It Matters</div>
                      <p>{spot.whyItMatters}</p>
                    </div>

                    <div className="blind-spot-section">
                      <div className="blind-spot-section-title">What To Do</div>
                      <p>{spot.recommendation}</p>
                    </div>

                    <div className="blind-spot-section">
                      <div className="blind-spot-section-title">Missing Metrics</div>
                      <div className="missing-metrics">
                        {spot.missingMetrics.map(m => (
                          <span key={m} className="missing-metric-tag">{m}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {expandedId !== spot.id && (
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                    Click to expand details and recommendations
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {blindSpots.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">&#10003;</div>
          <div className="empty-state-title">No Blind Spots Detected</div>
          <div className="empty-state-text">
            You're tracking all major health metrics across cardiovascular, metabolic, sleep, and nutritional categories.
          </div>
        </div>
      )}
    </div>
  );
}
