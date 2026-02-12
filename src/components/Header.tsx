import React from 'react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: any) => void;
  blindSpotCount: number;
  criticalCount: number;
  demoMode: boolean;
  onToggleDemo: () => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'blind_spots', label: 'Blind Spots' },
  { id: 'insights', label: 'Insights' },
  { id: 'labs', label: 'Lab Results' },
  { id: 'glucose', label: 'Glucose' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'sources', label: 'Data Sources' },
];

export default function Header({ currentPage, onNavigate, blindSpotCount, criticalCount, demoMode, onToggleDemo }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-top">
        <div className="header-brand">
          <h1>Health Dashboard</h1>
          <div className="header-badges">
            {criticalCount > 0 && (
              <span className="badge badge-critical">{criticalCount} critical blind spots</span>
            )}
            {demoMode && (
              <span className="badge badge-info">Demo Mode</span>
            )}
          </div>
        </div>
        <div className="demo-toggle">
          <button onClick={onToggleDemo}>
            {demoMode ? 'Clear Demo Data' : 'Load Demo Data'}
          </button>
        </div>
      </div>
      <nav className="header-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
            {item.id === 'blind_spots' && blindSpotCount > 0 && (
              <span className={`nav-badge ${criticalCount > 0 ? 'nav-badge-critical' : 'nav-badge-warning'}`}>
                {blindSpotCount}
              </span>
            )}
          </button>
        ))}
      </nav>
    </header>
  );
}
