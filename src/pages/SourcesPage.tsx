import React, { useRef } from 'react';
import { DataSourceStatus } from '../models/types';

interface SourcesPageProps {
  sources: DataSourceStatus[];
  demoMode: boolean;
}

const SOURCE_DESCRIPTIONS: Record<string, { description: string; accepts: string; instructions: string }> = {
  apple_health: {
    description: 'Heart rate, HRV, steps, VO2 Max, blood oxygen, weight, blood pressure, and more from your iPhone and Apple Watch.',
    accepts: 'Apple Health XML Export (.xml)',
    instructions: 'Open Health app > Profile picture > Export All Health Data. Upload the exported XML file here.',
  },
  oura: {
    description: 'Detailed sleep architecture (deep, REM, light), HRV, body temperature, readiness scores, and activity data.',
    accepts: 'Oura JSON Export (.json)',
    instructions: 'Log into cloud.ouraring.com > Settings > Data Export > Download. Or connect via the Oura API.',
  },
  function_health: {
    description: '100+ lab biomarkers including ApoB, Lp(a), fasting insulin, hs-CRP, vitamin D, thyroid panel, and more.',
    accepts: 'Lab Results CSV (.csv)',
    instructions: 'Download your results from functionhealth.com or any lab provider. Upload as CSV with columns: Test Name, Value, Unit, Date.',
  },
  dexcom: {
    description: 'Continuous glucose monitoring — glucose trends, time in range, variability, and meal response patterns.',
    accepts: 'Dexcom Clarity CSV Export (.csv)',
    instructions: 'Export from clarity.dexcom.com > Reports > Export. Or download from the Dexcom Clarity app.',
  },
};

export default function SourcesPage({ sources, demoMode }: SourcesPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Data Sources</h2>
        <p className="page-subtitle">
          Connect your health data from multiple devices and services. The dashboard cross-references all sources to generate insights.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {sources.map(src => {
          const desc = SOURCE_DESCRIPTIONS[src.source];
          return (
            <div key={src.source} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div className="source-icon" style={{ flexShrink: 0 }}>{src.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span className="source-name">{src.label}</span>
                    {src.connected ? (
                      <span className="badge" style={{ background: 'var(--color-positive-bg)', color: 'var(--color-positive)' }}>Connected</span>
                    ) : (
                      <span className="badge" style={{ background: 'var(--color-surface-raised)', color: 'var(--color-text-muted)' }}>Not Connected</span>
                    )}
                  </div>

                  <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', marginBottom: 12, lineHeight: 1.6 }}>
                    {desc?.description}
                  </p>

                  {src.connected && (
                    <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--color-text-muted)' }}>
                      <span>{src.recordCount.toLocaleString()} records</span>
                      <span>Last sync: {src.lastSync ? new Date(src.lastSync).toLocaleDateString() : 'Never'}</span>
                    </div>
                  )}

                  {!src.connected && desc && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{
                        padding: 16,
                        background: 'var(--color-surface-raised)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 12,
                      }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>
                          How to connect
                        </div>
                        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                          {desc.instructions}
                        </p>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 8 }}>
                          Accepts: {desc.accepts}
                        </div>
                      </div>
                      <button
                        className="upload-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Upload {src.label} Data
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xml,.json,.csv"
        style={{ display: 'none' }}
        onChange={(e) => {
          // File upload handling would go here
          alert('File upload would be processed here. In demo mode, use "Load Demo Data" button to see the dashboard with sample data.');
        }}
      />

      {demoMode && (
        <div style={{
          marginTop: 24,
          padding: 16,
          background: 'var(--color-neutral-bg)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-primary)',
        }}>
          <p style={{ fontSize: 14, color: 'var(--color-primary-light)' }}>
            Demo Mode Active — The dashboard is populated with realistic simulated data from all 4 sources.
            Click "Clear Demo Data" in the header to see the empty state with all blind spots.
          </p>
        </div>
      )}
    </div>
  );
}
