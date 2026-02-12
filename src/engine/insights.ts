import { HealthInsight, LabResult, MetricTimeSeries, DexcomSummary, OuraSleepData, MetricCategory } from '../models/types';
import { v4 as uuidv4 } from 'uuid';

type InsightSeverity = HealthInsight['severity'];

/**
 * Generate cross-source insights by analyzing all available health data.
 * This is where the dashboard adds real value — connecting dots across data sources.
 */
export function generateInsights(
  labResults: LabResult[],
  timeSeries: MetricTimeSeries[],
  glucoseSummaries: DexcomSummary[],
  sleepData: OuraSleepData[]
): HealthInsight[] {
  const insights: HealthInsight[] = [];

  // Index labs by name for quick lookup
  const labs = new Map<string, LabResult>();
  for (const lab of labResults) {
    labs.set(lab.testName, lab);
  }

  // Get latest values from time series
  function getLatest(metricName: string): number | null {
    const ts = timeSeries.find(t => t.metricName === metricName);
    if (!ts || ts.dataPoints.length === 0) return null;
    return ts.dataPoints[ts.dataPoints.length - 1].value;
  }

  function getAverage(metricName: string, lastNDays?: number): number | null {
    const ts = timeSeries.find(t => t.metricName === metricName);
    if (!ts || ts.dataPoints.length === 0) return null;
    const points = lastNDays ? ts.dataPoints.slice(-lastNDays) : ts.dataPoints;
    return points.reduce((sum, p) => sum + p.value, 0) / points.length;
  }

  function getTrend(metricName: string): 'improving' | 'stable' | 'declining' | null {
    const ts = timeSeries.find(t => t.metricName === metricName);
    if (!ts || ts.dataPoints.length < 14) return null;
    const recent = ts.dataPoints.slice(-7);
    const prior = ts.dataPoints.slice(-14, -7);
    const recentAvg = recent.reduce((s, p) => s + p.value, 0) / recent.length;
    const priorAvg = prior.reduce((s, p) => s + p.value, 0) / prior.length;
    const change = ((recentAvg - priorAvg) / priorAvg) * 100;
    if (Math.abs(change) < 3) return 'stable';
    return change > 0 ? 'improving' : 'declining';
  }

  // ─── Cardiovascular Insights ──────────────────────────────────────

  const apoB = labs.get('ApoB');
  const ldl = labs.get('LDL Cholesterol');
  if (apoB && ldl) {
    if (apoB.status !== 'optimal' && ldl.status === 'optimal') {
      insights.push({
        id: uuidv4(),
        title: 'LDL-C / ApoB discordance detected',
        description: `Your LDL-C is ${ldl.value} ${ldl.unit} (appears fine), but ApoB is ${apoB.value} ${apoB.unit} — this means you have more atherogenic particles than LDL-C alone would suggest. ApoB is the better predictor of cardiovascular risk.`,
        category: 'cardiovascular',
        severity: 'warning',
        relatedMetrics: ['ApoB', 'LDL Cholesterol'],
        actionItems: [
          'Discuss ApoB-lowering strategies with your doctor',
          'Consider dietary changes: reduce refined carbs, increase fiber',
          'Statins and PCSK9 inhibitors effectively lower ApoB if indicated',
        ],
        sources: ['function_health'],
      });
    }
    if (apoB.status === 'optimal') {
      insights.push({
        id: uuidv4(),
        title: 'ApoB in optimal range',
        description: `Your ApoB is ${apoB.value} ${apoB.unit}, which is in the optimal range (<80 mg/dL). This is one of the most important modifiable risk factors for cardiovascular disease.`,
        category: 'cardiovascular',
        severity: 'positive',
        relatedMetrics: ['ApoB'],
        actionItems: ['Continue current approach', 'Retest in 6-12 months'],
        sources: ['function_health'],
      });
    }
  }

  const triglycerides = labs.get('Triglycerides');
  const hdl = labs.get('HDL Cholesterol');
  if (triglycerides && hdl) {
    const tgHdlRatio = triglycerides.value / hdl.value;
    if (tgHdlRatio > 2) {
      insights.push({
        id: uuidv4(),
        title: 'Elevated TG/HDL ratio — insulin resistance signal',
        description: `Your TG/HDL ratio is ${tgHdlRatio.toFixed(1)} (triglycerides ${triglycerides.value} / HDL ${hdl.value}). A ratio >2 suggests insulin resistance, even if individual values appear normal.`,
        category: 'metabolic',
        severity: 'warning',
        relatedMetrics: ['Triglycerides', 'HDL Cholesterol'],
        actionItems: [
          'Check fasting insulin and HOMA-IR',
          'Reduce refined carbohydrates and sugar',
          'Increase omega-3 intake (2-3g EPA+DHA daily)',
          'Regular zone 2 exercise (150+ min/week)',
        ],
        sources: ['function_health'],
      });
    }
  }

  const hsCRP = labs.get('hs-CRP');
  if (hsCRP && hsCRP.value > 1) {
    insights.push({
      id: uuidv4(),
      title: 'Elevated inflammation marker (hs-CRP)',
      description: `Your hs-CRP is ${hsCRP.value} ${hsCRP.unit}. Optimal is <1.0 mg/L. Chronic low-grade inflammation accelerates aging and disease processes.`,
      category: 'inflammation',
      severity: hsCRP.value > 3 ? 'critical' : 'warning',
      relatedMetrics: ['hs-CRP'],
      actionItems: [
        'Investigate root causes: gut health, dental health, sleep quality',
        'Anti-inflammatory diet: increase omega-3, reduce omega-6 seed oils',
        'Check for visceral fat with a DEXA scan',
        'Ensure adequate sleep (7-9 hours of quality sleep)',
      ],
      sources: ['function_health'],
    });
  }

  // ─── Metabolic Insights (Cross-source: CGM + Labs) ────────────────

  if (glucoseSummaries.length > 0) {
    const recentSummaries = glucoseSummaries.slice(-7);
    const avgTIR = recentSummaries.reduce((s, d) => s + d.timeInRange, 0) / recentSummaries.length;
    const avgGlucose = recentSummaries.reduce((s, d) => s + d.averageGlucose, 0) / recentSummaries.length;
    const avgCV = recentSummaries.reduce((s, d) => s + d.coefficientOfVariation, 0) / recentSummaries.length;

    if (avgTIR < 70) {
      insights.push({
        id: uuidv4(),
        title: 'Time in range below target',
        description: `Your 7-day average time in range (70-180 mg/dL) is ${Math.round(avgTIR)}%. The target for most people is >70%. Your average glucose variability (CV) is ${avgCV.toFixed(1)}%.`,
        category: 'metabolic',
        severity: 'warning',
        relatedMetrics: ['Time in Range', 'Average Glucose', 'Glucose Variability (CV)'],
        actionItems: [
          'Review which meals cause the biggest spikes',
          'Try eating protein and fiber before carbohydrates',
          'Walk for 10-15 minutes after meals',
          'Consider time-restricted eating',
        ],
        sources: ['dexcom'],
      });
    } else {
      insights.push({
        id: uuidv4(),
        title: 'Good glucose control',
        description: `Your 7-day time in range is ${Math.round(avgTIR)}% with average glucose of ${Math.round(avgGlucose)} mg/dL. These are solid metabolic health markers.`,
        category: 'metabolic',
        severity: 'positive',
        relatedMetrics: ['Time in Range', 'Average Glucose'],
        actionItems: ['Continue current dietary patterns', 'Monitor for changes'],
        sources: ['dexcom'],
      });
    }

    // Cross-reference CGM with HbA1c
    const hba1c = labs.get('HbA1c');
    if (hba1c) {
      const gmiEstimate = recentSummaries.length > 0
        ? recentSummaries[recentSummaries.length - 1].gmi
        : null;
      if (gmiEstimate && Math.abs(gmiEstimate - hba1c.value) > 0.5) {
        insights.push({
          id: uuidv4(),
          title: 'HbA1c and CGM data diverge',
          description: `Your lab HbA1c is ${hba1c.value}%, but your CGM-estimated GMI is ${gmiEstimate}%. A divergence >0.5% can indicate red blood cell turnover differences or glycation rate variations.`,
          category: 'metabolic',
          severity: 'neutral',
          relatedMetrics: ['HbA1c', 'GMI (Est. A1c)'],
          actionItems: [
            'This discordance is common and usually benign',
            'CGM data provides a more real-time picture',
            'Discuss with your doctor if the gap is large',
          ],
          sources: ['function_health', 'dexcom'],
        });
      }
    }
  }

  // ─── Sleep + Recovery Insights ────────────────────────────────────

  if (sleepData.length >= 7) {
    const recentSleep = sleepData.slice(-7);
    const avgSleepHours = recentSleep.reduce((s, d) => s + d.totalSleepDuration, 0) / recentSleep.length / 60;
    const avgDeepSleep = recentSleep.reduce((s, d) => s + d.deepSleep, 0) / recentSleep.length;
    const avgREM = recentSleep.reduce((s, d) => s + d.remSleep, 0) / recentSleep.length;
    const avgHRV = recentSleep.reduce((s, d) => s + d.hrv, 0) / recentSleep.length;

    if (avgSleepHours < 7) {
      insights.push({
        id: uuidv4(),
        title: 'Insufficient sleep duration',
        description: `Your 7-day average sleep is ${avgSleepHours.toFixed(1)} hours. Consistent sleep under 7 hours increases risk of insulin resistance, cognitive decline, and immune dysfunction.`,
        category: 'sleep',
        severity: 'warning',
        relatedMetrics: ['Total Sleep', 'Sleep Score'],
        actionItems: [
          'Set a consistent bedtime that allows 8 hours in bed',
          'Avoid screens 1 hour before sleep',
          'Keep bedroom cool (65-68°F / 18-20°C)',
          'Limit caffeine after noon',
        ],
        sources: ['oura'],
      });
    }

    if (avgDeepSleep < 60) {
      insights.push({
        id: uuidv4(),
        title: 'Low deep sleep — affects recovery and brain health',
        description: `Your 7-day average deep sleep is ${Math.round(avgDeepSleep)} minutes. Target is 90-120 minutes. Deep sleep is critical for growth hormone release and brain waste clearance.`,
        category: 'sleep',
        severity: 'warning',
        relatedMetrics: ['Deep Sleep'],
        actionItems: [
          'Avoid alcohol (even 1-2 drinks reduce deep sleep by 20-40%)',
          'Exercise earlier in the day (not within 3 hours of bedtime)',
          'Keep bedroom very dark and cool',
          'Consider magnesium glycinate before bed',
        ],
        sources: ['oura'],
      });
    }

    // Cross-reference: poor sleep + elevated inflammation
    if (hsCRP && hsCRP.value > 1.5 && avgSleepHours < 7) {
      insights.push({
        id: uuidv4(),
        title: 'Poor sleep may be driving inflammation',
        description: `Your hs-CRP is elevated at ${hsCRP.value} mg/L and you\'re averaging only ${avgSleepHours.toFixed(1)} hours of sleep. Sleep deprivation is a known driver of systemic inflammation.`,
        category: 'inflammation',
        severity: 'warning',
        relatedMetrics: ['hs-CRP', 'Total Sleep'],
        actionItems: [
          'Prioritize sleep as the #1 intervention',
          'Sleep may be the root cause of your elevated inflammation',
          'Retest hs-CRP after 4-6 weeks of consistent 7.5+ hour sleep',
        ],
        sources: ['oura', 'function_health'],
      });
    }

    // Cross-reference: HRV trend + sleep quality
    const hrvTrend = getTrend('HRV (Oura)');
    if (hrvTrend === 'declining') {
      insights.push({
        id: uuidv4(),
        title: 'HRV trending down — recovery may be compromised',
        description: `Your HRV has been declining over the past 2 weeks. Current 7-day average is ${Math.round(avgHRV)} ms. This could indicate overtraining, stress, illness, or poor sleep.`,
        category: 'cardiovascular',
        severity: 'warning',
        relatedMetrics: ['HRV (Oura)', 'Readiness Score'],
        actionItems: [
          'Consider reducing training intensity for 3-5 days',
          'Focus on sleep quality and stress management',
          'Monitor for early signs of illness',
          'Add more zone 2 (easy) training, reduce high intensity',
        ],
        sources: ['oura'],
      });
    }
  }

  // ─── Nutrient Insights ────────────────────────────────────────────

  const vitD = labs.get('Vitamin D (25-OH)');
  if (vitD && vitD.value < 40) {
    insights.push({
      id: uuidv4(),
      title: 'Vitamin D below optimal — immune and bone risk',
      description: `Your Vitamin D is ${vitD.value} ${vitD.unit}. While above the lab "minimum" of 30, research suggests 50-80 ng/mL is optimal for immune function and longevity.`,
      category: 'nutrients',
      severity: 'warning',
      relatedMetrics: ['Vitamin D (25-OH)'],
      actionItems: [
        'Supplement 4,000-5,000 IU Vitamin D3 daily with K2',
        'Take with a fat-containing meal for absorption',
        'Retest in 3 months',
        'Get morning sunlight when possible',
      ],
      sources: ['function_health'],
    });
  }

  const insulin = labs.get('Fasting Insulin');
  if (insulin && insulin.value > 8) {
    insights.push({
      id: uuidv4(),
      title: 'Fasting insulin above optimal — early insulin resistance',
      description: `Your fasting insulin is ${insulin.value} ${insulin.unit}. While within the standard lab range, levels above 8 µIU/mL suggest early insulin resistance that won't show up on fasting glucose yet.`,
      category: 'metabolic',
      severity: 'warning',
      relatedMetrics: ['Fasting Insulin', 'HOMA-IR'],
      actionItems: [
        'Reduce refined carbohydrates and added sugars',
        'Prioritize strength training (builds insulin-sensitive muscle)',
        'Walk after meals to improve glucose disposal',
        'Consider time-restricted eating (12-16 hour fasting window)',
      ],
      sources: ['function_health'],
    });
  }

  // Sort: critical/warning first, then neutral, then positive
  const severityOrder: Record<InsightSeverity, number> = { critical: 0, warning: 1, neutral: 2, positive: 3 };
  return insights.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}
