import { LabResult, FunctionHealthLabs, MetricCategory, MetricTimeSeries } from '../models/types';

/**
 * Lab test definitions with reference and optimal ranges.
 * Optimal ranges are based on functional/longevity medicine standards,
 * which are often tighter than conventional lab reference ranges.
 */
const LAB_DEFINITIONS: Record<string, {
  category: MetricCategory;
  unit: string;
  referenceRange: { low: number; high: number };
  optimalRange: { low: number; high: number };
}> = {
  // Cardiovascular
  'Total Cholesterol': { category: 'cardiovascular', unit: 'mg/dL', referenceRange: { low: 125, high: 200 }, optimalRange: { low: 150, high: 200 } },
  'LDL Cholesterol': { category: 'cardiovascular', unit: 'mg/dL', referenceRange: { low: 0, high: 130 }, optimalRange: { low: 0, high: 100 } },
  'HDL Cholesterol': { category: 'cardiovascular', unit: 'mg/dL', referenceRange: { low: 40, high: 100 }, optimalRange: { low: 60, high: 100 } },
  'Triglycerides': { category: 'cardiovascular', unit: 'mg/dL', referenceRange: { low: 0, high: 150 }, optimalRange: { low: 0, high: 80 } },
  'ApoB': { category: 'cardiovascular', unit: 'mg/dL', referenceRange: { low: 40, high: 120 }, optimalRange: { low: 40, high: 80 } },
  'Lp(a)': { category: 'cardiovascular', unit: 'nmol/L', referenceRange: { low: 0, high: 75 }, optimalRange: { low: 0, high: 30 } },
  'hs-CRP': { category: 'inflammation', unit: 'mg/L', referenceRange: { low: 0, high: 3 }, optimalRange: { low: 0, high: 1 } },
  'Homocysteine': { category: 'cardiovascular', unit: 'µmol/L', referenceRange: { low: 0, high: 15 }, optimalRange: { low: 5, high: 9 } },

  // Metabolic
  'Fasting Glucose': { category: 'metabolic', unit: 'mg/dL', referenceRange: { low: 65, high: 99 }, optimalRange: { low: 72, high: 88 } },
  'HbA1c': { category: 'metabolic', unit: '%', referenceRange: { low: 4.0, high: 5.6 }, optimalRange: { low: 4.5, high: 5.2 } },
  'Fasting Insulin': { category: 'metabolic', unit: 'µIU/mL', referenceRange: { low: 2.6, high: 24.9 }, optimalRange: { low: 2.6, high: 8 } },
  'HOMA-IR': { category: 'metabolic', unit: 'index', referenceRange: { low: 0, high: 2.5 }, optimalRange: { low: 0, high: 1.5 } },

  // Hormones
  'Testosterone (Total)': { category: 'hormones', unit: 'ng/dL', referenceRange: { low: 264, high: 916 }, optimalRange: { low: 500, high: 900 } },
  'Free Testosterone': { category: 'hormones', unit: 'pg/mL', referenceRange: { low: 8.7, high: 25.1 }, optimalRange: { low: 15, high: 25 } },
  'DHEA-S': { category: 'hormones', unit: 'µg/dL', referenceRange: { low: 80, high: 560 }, optimalRange: { low: 250, high: 500 } },
  'Cortisol (AM)': { category: 'hormones', unit: 'µg/dL', referenceRange: { low: 6.2, high: 19.4 }, optimalRange: { low: 10, high: 16 } },
  'TSH': { category: 'thyroid', unit: 'mIU/L', referenceRange: { low: 0.45, high: 4.5 }, optimalRange: { low: 1.0, high: 2.5 } },
  'Free T3': { category: 'thyroid', unit: 'pg/mL', referenceRange: { low: 2.0, high: 4.4 }, optimalRange: { low: 3.0, high: 4.0 } },
  'Free T4': { category: 'thyroid', unit: 'ng/dL', referenceRange: { low: 0.82, high: 1.77 }, optimalRange: { low: 1.0, high: 1.5 } },

  // Inflammation
  'ESR': { category: 'inflammation', unit: 'mm/hr', referenceRange: { low: 0, high: 20 }, optimalRange: { low: 0, high: 10 } },
  'Ferritin': { category: 'inflammation', unit: 'ng/mL', referenceRange: { low: 12, high: 300 }, optimalRange: { low: 40, high: 150 } },

  // Nutrients
  'Vitamin D (25-OH)': { category: 'nutrients', unit: 'ng/mL', referenceRange: { low: 30, high: 100 }, optimalRange: { low: 50, high: 80 } },
  'Vitamin B12': { category: 'nutrients', unit: 'pg/mL', referenceRange: { low: 200, high: 1100 }, optimalRange: { low: 500, high: 900 } },
  'Folate': { category: 'nutrients', unit: 'ng/mL', referenceRange: { low: 2.7, high: 17 }, optimalRange: { low: 10, high: 17 } },
  'Magnesium (RBC)': { category: 'nutrients', unit: 'mg/dL', referenceRange: { low: 4.2, high: 6.8 }, optimalRange: { low: 5.5, high: 6.5 } },
  'Iron': { category: 'nutrients', unit: 'µg/dL', referenceRange: { low: 38, high: 169 }, optimalRange: { low: 60, high: 120 } },
  'Omega-3 Index': { category: 'nutrients', unit: '%', referenceRange: { low: 2, high: 12 }, optimalRange: { low: 8, high: 12 } },

  // Liver
  'ALT': { category: 'liver', unit: 'U/L', referenceRange: { low: 7, high: 56 }, optimalRange: { low: 7, high: 30 } },
  'AST': { category: 'liver', unit: 'U/L', referenceRange: { low: 10, high: 40 }, optimalRange: { low: 10, high: 30 } },
  'GGT': { category: 'liver', unit: 'U/L', referenceRange: { low: 9, high: 48 }, optimalRange: { low: 9, high: 25 } },

  // Kidney
  'Creatinine': { category: 'kidney', unit: 'mg/dL', referenceRange: { low: 0.74, high: 1.35 }, optimalRange: { low: 0.8, high: 1.1 } },
  'eGFR': { category: 'kidney', unit: 'mL/min', referenceRange: { low: 60, high: 120 }, optimalRange: { low: 90, high: 120 } },
  'BUN': { category: 'kidney', unit: 'mg/dL', referenceRange: { low: 6, high: 20 }, optimalRange: { low: 10, high: 16 } },

  // Blood
  'WBC': { category: 'blood', unit: 'K/µL', referenceRange: { low: 3.4, high: 10.8 }, optimalRange: { low: 4.5, high: 7.5 } },
  'RBC': { category: 'blood', unit: 'M/µL', referenceRange: { low: 4.14, high: 5.80 }, optimalRange: { low: 4.5, high: 5.5 } },
  'Hemoglobin': { category: 'blood', unit: 'g/dL', referenceRange: { low: 12.6, high: 17.7 }, optimalRange: { low: 14, high: 16 } },
};

function getStatus(value: number, ref: { low: number; high: number }, opt?: { low: number; high: number }): LabResult['status'] {
  if (opt && value >= opt.low && value <= opt.high) return 'optimal';
  if (value >= ref.low && value <= ref.high) return 'normal';
  const margin = (ref.high - ref.low) * 0.1;
  if (value >= ref.low - margin && value <= ref.high + margin) return 'borderline';
  return 'out_of_range';
}

/**
 * Parse a CSV export from Function Health or similar lab service.
 * Expected columns: Test Name, Value, Unit, Reference Low, Reference High, Date
 */
export function parseFunctionHealthCSV(csvContent: string): FunctionHealthLabs {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) return { date: '', results: [] };

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const nameIdx = headers.findIndex(h => h.includes('test') || h.includes('name') || h.includes('analyte'));
  const valueIdx = headers.findIndex(h => h === 'value' || h === 'result');
  const unitIdx = headers.findIndex(h => h === 'unit' || h === 'units');
  const dateIdx = headers.findIndex(h => h === 'date' || h.includes('collected'));

  const results: LabResult[] = [];
  let labDate = '';

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    const testName = cols[nameIdx >= 0 ? nameIdx : 0];
    const value = parseFloat(cols[valueIdx >= 0 ? valueIdx : 1]);
    if (isNaN(value)) continue;

    const date = cols[dateIdx >= 0 ? dateIdx : cols.length - 1] || '';
    if (!labDate && date) labDate = date;

    // Match to known lab definitions
    const def = LAB_DEFINITIONS[testName];
    if (def) {
      results.push({
        testName,
        value,
        unit: cols[unitIdx >= 0 ? unitIdx : 2] || def.unit,
        referenceRange: def.referenceRange,
        optimalRange: def.optimalRange,
        category: def.category,
        date: date || labDate,
        status: getStatus(value, def.referenceRange, def.optimalRange),
      });
    }
  }

  return { date: labDate, results };
}

/**
 * Build time series from multiple lab result sets (for trending over time)
 */
export function buildLabTimeSeries(labSets: FunctionHealthLabs[]): MetricTimeSeries[] {
  const byTest: Record<string, { date: string; value: number }[]> = {};

  for (const labSet of labSets) {
    for (const result of labSet.results) {
      if (!byTest[result.testName]) byTest[result.testName] = [];
      byTest[result.testName].push({ date: result.date, value: result.value });
    }
  }

  return Object.entries(byTest).map(([testName, dataPoints]) => {
    const def = LAB_DEFINITIONS[testName];
    return {
      metricName: testName,
      unit: def?.unit || '',
      category: def?.category || 'blood',
      source: 'function_health' as const,
      dataPoints: dataPoints.sort((a, b) => a.date.localeCompare(b.date)),
    };
  });
}

/**
 * Generate demo lab data
 */
export function generateDemoLabData(): FunctionHealthLabs {
  const today = new Date().toISOString().split('T')[0];

  function labValue(optimal: { low: number; high: number }, ref: { low: number; high: number }): number {
    // 70% chance of being in optimal range, 20% normal, 10% borderline
    const roll = Math.random();
    if (roll < 0.7) {
      return Math.round((optimal.low + Math.random() * (optimal.high - optimal.low)) * 10) / 10;
    } else if (roll < 0.9) {
      // normal but not optimal
      const belowOptimal = Math.random() < 0.5;
      if (belowOptimal) {
        return Math.round((ref.low + Math.random() * (optimal.low - ref.low)) * 10) / 10;
      }
      return Math.round((optimal.high + Math.random() * (ref.high - optimal.high)) * 10) / 10;
    }
    // borderline
    const margin = (ref.high - ref.low) * 0.05;
    return Math.round((ref.high + Math.random() * margin) * 10) / 10;
  }

  const results: LabResult[] = Object.entries(LAB_DEFINITIONS).map(([testName, def]) => {
    const value = labValue(def.optimalRange, def.referenceRange);
    return {
      testName,
      value,
      unit: def.unit,
      referenceRange: def.referenceRange,
      optimalRange: def.optimalRange,
      category: def.category,
      date: today,
      status: getStatus(value, def.referenceRange, def.optimalRange),
    };
  });

  return { date: today, results };
}

export { LAB_DEFINITIONS };
