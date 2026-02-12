import { BlindSpot, LabResult, MetricTimeSeries, DataSourceStatus, MetricCategory } from '../models/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * The blind spot knowledge base.
 * Each entry describes a commonly missed or underappreciated health metric,
 * why it matters, and what tests or data sources can fill the gap.
 */
interface BlindSpotDefinition {
  title: string;
  description: string;
  severity: BlindSpot['severity'];
  category: MetricCategory;
  missingMetrics: string[];
  recommendation: string;
  whyItMatters: string;
  /** If any of these lab test names are present, the blind spot is resolved */
  resolvedByLabs: string[];
  /** If any of these time series metric names are present, the blind spot is resolved */
  resolvedByTimeSeries: string[];
  /** Data sources that help resolve this blind spot */
  resolvedBySources: string[];
}

const BLIND_SPOT_DEFINITIONS: BlindSpotDefinition[] = [
  // ─── Cardiovascular Blind Spots ──────────────────────────────────
  {
    title: 'ApoB is missing — the #1 marker of heart attack risk',
    description:
      'Most standard lipid panels only measure LDL-C (cholesterol content), but ApoB counts the actual number of atherogenic particles. You can have "normal" LDL-C and still have dangerously elevated ApoB. Up to 30% of people with normal LDL-C have discordantly high ApoB.',
    severity: 'critical',
    category: 'cardiovascular',
    missingMetrics: ['ApoB'],
    recommendation:
      'Ask your doctor for an ApoB test or order through Function Health. Target: <80 mg/dL for low risk, <60 mg/dL if you have risk factors. This single test is more predictive of cardiovascular events than LDL-C, total cholesterol, or any other lipid marker.',
    whyItMatters:
      'ApoB measures the number of atherogenic lipoprotein particles (LDL, VLDL, IDL, Lp(a)) — it\'s the particles themselves that damage arterial walls. Peter Attia and many longevity physicians consider ApoB "the most important modifiable risk factor for cardiovascular disease."',
    resolvedByLabs: ['ApoB'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },
  {
    title: 'Lp(a) has never been checked — a hidden genetic risk',
    description:
      'Lipoprotein(a) is a genetically determined particle that dramatically increases heart attack and stroke risk. ~20% of the population has elevated Lp(a), and most have never been tested. It only needs to be checked once since it\'s genetically fixed.',
    severity: 'critical',
    category: 'cardiovascular',
    missingMetrics: ['Lp(a)'],
    recommendation:
      'Get Lp(a) tested at least once in your lifetime. If elevated (>50 nmol/L), you may need more aggressive management of other risk factors. Currently, no drug specifically lowers Lp(a), but clinical trials (e.g., Novartis pelacarsen) are promising.',
    whyItMatters:
      'Elevated Lp(a) increases cardiovascular risk 2-4x independent of LDL-C. Since it\'s genetic, lifestyle changes don\'t affect it — but knowing your level lets you manage other modifiable risk factors more aggressively.',
    resolvedByLabs: ['Lp(a)'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },
  {
    title: 'No continuous heart rate variability (HRV) tracking',
    description:
      'HRV is one of the strongest markers of autonomic nervous system health and recovery. Single-point measurements miss the trend — you need daily tracking to spot patterns.',
    severity: 'important',
    category: 'cardiovascular',
    missingMetrics: ['Heart Rate Variability'],
    recommendation:
      'Use a wearable like Oura Ring or Apple Watch that tracks HRV nightly. Look at your 7-day and 30-day trends rather than individual readings.',
    whyItMatters:
      'Declining HRV trends correlate with overtraining, stress, illness onset, and poor sleep. A consistently low HRV is associated with increased all-cause mortality.',
    resolvedByLabs: [],
    resolvedByTimeSeries: ['Heart Rate Variability', 'HRV (Oura)'],
    resolvedBySources: ['oura', 'apple_health'],
  },
  {
    title: 'Homocysteine not tested — independent cardiovascular risk factor',
    description:
      'Elevated homocysteine damages blood vessels and is associated with increased risk of heart disease, stroke, and dementia. It\'s easily treatable with B vitamins but rarely tested.',
    severity: 'important',
    category: 'cardiovascular',
    missingMetrics: ['Homocysteine'],
    recommendation:
      'Add homocysteine to your lab panel. Optimal levels are 5-9 µmol/L. If elevated, methylated B vitamins (methylfolate, methylcobalamin, P5P) typically bring it down.',
    whyItMatters:
      'Homocysteine >12 µmol/L is associated with a 35% increased risk of cardiovascular events. It\'s a modifiable risk factor that most doctors don\'t routinely test.',
    resolvedByLabs: ['Homocysteine'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },

  // ─── Metabolic Blind Spots ──────────────────────────────────────
  {
    title: 'No continuous glucose monitoring (CGM) data',
    description:
      'A fasting glucose or HbA1c only gives you a snapshot. CGM reveals your actual glucose responses to food, exercise, stress, and sleep — many people with "normal" A1c have significant glucose spikes.',
    severity: 'important',
    category: 'metabolic',
    missingMetrics: ['Continuous Glucose Data'],
    recommendation:
      'Try a 2-week CGM trial with Dexcom to understand your personal glucose patterns. Look for post-meal spikes >140 mg/dL and glucose variability (CV >33% is concerning).',
    whyItMatters:
      'Glucose variability and post-meal spikes damage blood vessels even when average glucose is normal. CGM data helps identify problem foods and optimal meal timing.',
    resolvedByLabs: [],
    resolvedByTimeSeries: ['Average Glucose', 'Time in Range'],
    resolvedBySources: ['dexcom'],
  },
  {
    title: 'Fasting insulin not measured — early insulin resistance detection',
    description:
      'Fasting glucose and HbA1c can remain normal for years while insulin resistance builds. Fasting insulin rises years before glucose does — it\'s the earliest metabolic warning sign.',
    severity: 'critical',
    category: 'metabolic',
    missingMetrics: ['Fasting Insulin', 'HOMA-IR'],
    recommendation:
      'Request fasting insulin with your next blood draw. Optimal is 2-8 µIU/mL. Calculate HOMA-IR (fasting glucose × fasting insulin / 405) — ideal is <1.5.',
    whyItMatters:
      'By the time fasting glucose is "pre-diabetic" (100-125 mg/dL), insulin resistance may have been present for 10+ years. Early detection allows reversal through diet and exercise before glucose control deteriorates.',
    resolvedByLabs: ['Fasting Insulin', 'HOMA-IR'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },

  // ─── Sleep Blind Spots ──────────────────────────────────────────
  {
    title: 'No objective sleep architecture data',
    description:
      'Sleep duration alone doesn\'t capture sleep quality. Deep sleep and REM sleep have distinct, critical biological functions, and their ratios change with health status.',
    severity: 'important',
    category: 'sleep',
    missingMetrics: ['Deep Sleep', 'REM Sleep', 'Sleep Efficiency'],
    recommendation:
      'Use Oura Ring or similar device that tracks sleep stages. Aim for 1.5-2 hours of deep sleep and 1.5-2 hours of REM per night.',
    whyItMatters:
      'Deep sleep is when growth hormone is released and the glymphatic system clears brain waste (including amyloid-beta). REM sleep consolidates memory. Inadequate sleep architecture is linked to Alzheimer\'s risk, immune dysfunction, and metabolic disease.',
    resolvedByLabs: [],
    resolvedByTimeSeries: ['Deep Sleep', 'REM Sleep', 'Sleep Efficiency', 'Sleep Score'],
    resolvedBySources: ['oura'],
  },

  // ─── Nutrient Blind Spots ──────────────────────────────────────
  {
    title: 'Vitamin D level unknown — most common deficiency',
    description:
      'An estimated 42% of US adults are vitamin D deficient. Standard reference ranges (>30 ng/mL) are set to prevent rickets — optimal levels for immune function and longevity are much higher.',
    severity: 'important',
    category: 'nutrients',
    missingMetrics: ['Vitamin D (25-OH)'],
    recommendation:
      'Test 25-hydroxyvitamin D. Aim for 50-80 ng/mL. Most people need 4,000-5,000 IU/day of D3 + K2 to maintain optimal levels.',
    whyItMatters:
      'Vitamin D regulates over 1,000 genes, impacts immune function, bone health, mood, and cancer risk. Levels <40 ng/mL are associated with increased all-cause mortality.',
    resolvedByLabs: ['Vitamin D (25-OH)'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },
  {
    title: 'Omega-3 Index not tested',
    description:
      'The Omega-3 Index measures EPA+DHA levels in red blood cell membranes. Levels <4% are associated with the highest risk of cardiovascular death, yet most Americans are in this range.',
    severity: 'important',
    category: 'nutrients',
    missingMetrics: ['Omega-3 Index'],
    recommendation:
      'Test your Omega-3 Index. Target >8%. Most people need 2-3g of EPA+DHA daily from fish oil or fatty fish to reach optimal levels.',
    whyItMatters:
      'An Omega-3 Index ≥8% is associated with a 35% lower risk of death from heart disease. It\'s also critical for brain health, reducing inflammation, and supporting cell membrane function.',
    resolvedByLabs: ['Omega-3 Index'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },
  {
    title: 'Magnesium status unknown',
    description:
      'Serum magnesium (the standard test) only measures 1% of body stores and is almost always "normal" even in deficiency. RBC Magnesium is a much better indicator.',
    severity: 'important',
    category: 'nutrients',
    missingMetrics: ['Magnesium (RBC)'],
    recommendation:
      'Request RBC Magnesium (not serum). Optimal is 5.5-6.5 mg/dL. Supplement with magnesium glycinate or threonate if low.',
    whyItMatters:
      'Magnesium is a cofactor in 300+ enzymatic reactions including DNA repair, energy production, and muscle relaxation. Deficiency is linked to insomnia, muscle cramps, anxiety, and cardiovascular issues.',
    resolvedByLabs: ['Magnesium (RBC)'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },

  // ─── Inflammation Blind Spots ───────────────────────────────────
  {
    title: 'No inflammation markers tracked',
    description:
      'Chronic low-grade inflammation drives nearly every age-related disease, from heart disease to cancer to Alzheimer\'s. Without testing hs-CRP and other markers, this silent process goes undetected.',
    severity: 'critical',
    category: 'inflammation',
    missingMetrics: ['hs-CRP'],
    recommendation:
      'Test hs-CRP (high-sensitivity C-reactive protein) regularly. Optimal is <1.0 mg/L. If elevated, investigate root causes: gut health, dental infections, omega-3 deficiency, excess visceral fat.',
    whyItMatters:
      'hs-CRP >3.0 mg/L is associated with a 2x increase in cardiovascular risk. Chronic inflammation accelerates aging at the cellular level and is modifiable through diet, exercise, and targeted interventions.',
    resolvedByLabs: ['hs-CRP'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },

  // ─── Hormonal Blind Spots ──────────────────────────────────────
  {
    title: 'Thyroid function not fully assessed',
    description:
      'Most doctors only test TSH, which can miss subclinical thyroid dysfunction. A full thyroid panel (TSH, Free T3, Free T4) gives a much better picture.',
    severity: 'important',
    category: 'thyroid',
    missingMetrics: ['TSH', 'Free T3', 'Free T4'],
    recommendation:
      'Request a full thyroid panel: TSH, Free T3, Free T4, and thyroid antibodies (TPO, TG). Optimal TSH is 1.0-2.5 mIU/L.',
    whyItMatters:
      'Thyroid hormones regulate metabolism, energy, body temperature, and cognitive function. Subclinical hypothyroidism affects up to 10% of the population and is easily treated.',
    resolvedByLabs: ['TSH', 'Free T3', 'Free T4'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },

  // ─── Activity Blind Spots ──────────────────────────────────────
  {
    title: 'VO2 Max not tracked — the strongest predictor of longevity',
    description:
      'Cardiorespiratory fitness (measured by VO2 Max) is the single strongest predictor of all-cause mortality — stronger than smoking, diabetes, or heart disease.',
    severity: 'critical',
    category: 'activity',
    missingMetrics: ['VO2 Max'],
    recommendation:
      'Track VO2 Max via Apple Watch, or better yet, get a formal CPET (cardiopulmonary exercise test). Aim for "above average" for your age group at minimum.',
    whyItMatters:
      'Moving from the bottom 25th percentile to above the 50th percentile in VO2 Max reduces all-cause mortality by ~50%. Those in the top 2.3% ("elite" fitness) have 5x lower mortality than the bottom quartile.',
    resolvedByLabs: [],
    resolvedByTimeSeries: ['VO2 Max'],
    resolvedBySources: ['apple_health'],
  },

  // ─── Liver Blind Spots ──────────────────────────────────────────
  {
    title: 'Liver enzymes not in optimal range awareness',
    description:
      'Standard lab ranges for ALT allow up to 56 U/L, but research shows that ALT >25 U/L in men and >19 U/L in women is associated with increased liver fat and mortality.',
    severity: 'informational',
    category: 'liver',
    missingMetrics: ['ALT', 'GGT'],
    recommendation:
      'Pay attention to ALT and GGT even if "in range." Optimal ALT is <25 U/L for men. GGT <25 U/L suggests low oxidative stress. If elevated, reduce alcohol, fructose, and consider a liver ultrasound.',
    whyItMatters:
      'Non-alcoholic fatty liver disease (NAFLD) affects ~25% of the global population and is a precursor to metabolic syndrome, type 2 diabetes, and liver cirrhosis. Catching it early through liver enzymes is key.',
    resolvedByLabs: ['ALT', 'GGT'],
    resolvedByTimeSeries: [],
    resolvedBySources: [],
  },
];

/**
 * Analyze available data and identify blind spots.
 */
export function detectBlindSpots(
  labResults: LabResult[],
  timeSeries: MetricTimeSeries[],
  sources: DataSourceStatus[]
): BlindSpot[] {
  const labTestNames = new Set(labResults.map(r => r.testName));
  const timeSeriesNames = new Set(timeSeries.map(ts => ts.metricName));
  const connectedSources = new Set(sources.filter(s => s.connected).map(s => s.source));

  const blindSpots: BlindSpot[] = [];

  for (const def of BLIND_SPOT_DEFINITIONS) {
    // Check if any of the resolving conditions are met
    const resolvedByLab = def.resolvedByLabs.some(lab => labTestNames.has(lab));
    const resolvedByTS = def.resolvedByTimeSeries.some(ts => timeSeriesNames.has(ts));
    const resolvedBySource = def.resolvedBySources.length > 0 &&
      def.resolvedBySources.some(s => connectedSources.has(s as any));

    if (!resolvedByLab && !resolvedByTS && !resolvedBySource) {
      blindSpots.push({
        id: uuidv4(),
        title: def.title,
        description: def.description,
        severity: def.severity,
        category: def.category,
        missingMetrics: def.missingMetrics,
        recommendation: def.recommendation,
        whyItMatters: def.whyItMatters,
      });
    }
  }

  // Sort: critical first, then important, then informational
  const severityOrder = { critical: 0, important: 1, informational: 2 };
  return blindSpots.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}

export { BLIND_SPOT_DEFINITIONS };
