import React, { useState, useMemo } from 'react';
import { DashboardState } from './models/types';
import { generateDemoDashboard, generateEmptyDashboard } from './utils/dashboardState';
import Header from './components/Header';
import OverviewPage from './pages/OverviewPage';
import BlindSpotsPage from './pages/BlindSpotsPage';
import InsightsPage from './pages/InsightsPage';
import SourcesPage from './pages/SourcesPage';
import LabsPage from './pages/LabsPage';
import GlucosePage from './pages/GlucosePage';
import SleepPage from './pages/SleepPage';
import './App.css';

type Page = 'overview' | 'blind_spots' | 'insights' | 'sources' | 'labs' | 'glucose' | 'sleep';

export default function App() {
  const [page, setPage] = useState<Page>('overview');
  const [demoMode, setDemoMode] = useState(true);
  const [state, setState] = useState<DashboardState>(() => generateDemoDashboard());

  const handleToggleDemo = () => {
    if (demoMode) {
      setState(generateEmptyDashboard());
    } else {
      setState(generateDemoDashboard());
    }
    setDemoMode(!demoMode);
  };

  const blindSpotCount = state.blindSpots.length;
  const criticalCount = state.blindSpots.filter(b => b.severity === 'critical').length;
  const warningInsights = state.insights.filter(i => i.severity === 'warning' || i.severity === 'critical').length;

  return (
    <div className="app">
      <Header
        currentPage={page}
        onNavigate={setPage}
        blindSpotCount={blindSpotCount}
        criticalCount={criticalCount}
        demoMode={demoMode}
        onToggleDemo={handleToggleDemo}
      />
      <main className="main-content">
        {page === 'overview' && (
          <OverviewPage
            state={state}
            onNavigate={setPage}
          />
        )}
        {page === 'blind_spots' && (
          <BlindSpotsPage blindSpots={state.blindSpots} />
        )}
        {page === 'insights' && (
          <InsightsPage insights={state.insights} />
        )}
        {page === 'sources' && (
          <SourcesPage
            sources={state.sources}
            demoMode={demoMode}
          />
        )}
        {page === 'labs' && (
          <LabsPage labResults={state.labResults} />
        )}
        {page === 'glucose' && (
          <GlucosePage
            summaries={state.glucoseSummaries}
            timeSeries={state.timeSeries.filter(ts => ts.source === 'dexcom')}
          />
        )}
        {page === 'sleep' && (
          <SleepPage
            sleepData={state.sleepData}
            readinessData={state.readinessData}
            timeSeries={state.timeSeries.filter(ts => ts.source === 'oura')}
          />
        )}
      </main>
    </div>
  );
}
