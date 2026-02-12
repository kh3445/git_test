# Health Dashboard

A unified health dashboard that integrates data from multiple sources and identifies blind spots in your health tracking.

## Data Sources

- **Apple Health** — Heart rate, HRV, steps, VO2 Max, blood oxygen, weight, blood pressure (XML import)
- **Oura Ring** — Sleep architecture (deep/REM/light), HRV, body temperature, readiness scores (JSON import)
- **Function Health** — 100+ lab biomarkers including ApoB, Lp(a), fasting insulin, hs-CRP, vitamin D, thyroid panel (CSV import)
- **Dexcom CGM** — Continuous glucose monitoring with time in range, variability, and meal response analysis (CSV import)

## Key Features

### Blind Spot Detection
The dashboard identifies health metrics most people overlook. Examples:
- **ApoB vs LDL-C**: ApoB counts atherogenic particles and is a better predictor of heart attack risk than standard cholesterol panels
- **Lp(a)**: A genetic cardiovascular risk factor that ~20% of the population has elevated, but most have never been tested
- **Fasting Insulin**: Rises years before fasting glucose — the earliest metabolic warning sign
- **Omega-3 Index**: Levels <4% carry the highest cardiovascular death risk, yet most Americans are in this range

### Cross-Source Insights
- LDL/ApoB discordance detection
- TG/HDL ratio as insulin resistance signal
- CGM data cross-referenced with HbA1c labs
- Sleep quality correlated with inflammation markers
- HRV trends linked to recovery status

### Lab Results with Optimal Ranges
Standard lab reference ranges are set to flag disease — not optimize health. This dashboard shows both conventional ranges and functional/longevity medicine optimal ranges for every biomarker.

## Tech Stack

- React 18 + TypeScript
- Vite build system
- Custom SVG charting (no heavy chart library dependency)
- CSS custom properties for theming

## Getting Started

```bash
npm install
npm run dev
```

The dashboard launches with demo data from all 4 sources. Click "Clear Demo Data" to see the empty state with all blind spots listed.