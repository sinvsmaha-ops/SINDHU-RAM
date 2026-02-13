
import { Measurement, Part, Subgroup, SPCStats } from '../types';

// Helper to fix floating point nastiness (e.g. 0.1 + 0.2 = 0.3000000004)
const toFixedNumber = (num: number, digits: number = 4): number => {
  const pow = Math.pow(10, digits);
  return Math.round(num * pow) / pow;
};

export const calculateSubgroupStats = (measurements: Measurement[]): { average: number; range: number; defectTotal: number } => {
  if (measurements.length === 0) return { average: 0, range: 0, defectTotal: 0 };
  
  const values = measurements.map(m => m.value);
  // Filter out NaNs just in case
  const validValues = values.filter(v => !isNaN(v) && isFinite(v));
  
  if (validValues.length === 0) return { average: 0, range: 0, defectTotal: 0 };

  const min = Math.min(...validValues);
  const max = Math.max(...validValues);
  const sum = validValues.reduce((a, b) => a + b, 0);
  
  // Count items that are defective (Status != PASS)
  const defectTotal = measurements.filter(m => m.isDefect).length;

  return {
    average: toFixedNumber(sum / validValues.length),
    range: toFixedNumber(max - min),
    defectTotal
  };
};

export const calculateProcessStats = (measurements: Measurement[], part: Part): SPCStats => {
  if (measurements.length < 2) {
    return {
      mean: 0,
      sigma: 0,
      cp: 0,
      cpk: 0,
      totalSamples: measurements.length,
      defectCount: 0,
      successCount: measurements.filter(m => m.status === 'PASS').length,
      yieldRate: 100
    };
  }

  const values = measurements.map(m => m.value).filter(v => !isNaN(v) && isFinite(v));
  const n = values.length;
  
  if (n === 0) return { mean: 0, sigma: 0, cp: 0, cpk: 0, totalSamples: 0, defectCount: 0, successCount: 0, yieldRate: 100 };

  const mean = toFixedNumber(values.reduce((a, b) => a + b, 0) / n);
  
  // Calculate Standard Deviation (Sample)
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (n - 1);
  const sigma = toFixedNumber(Math.sqrt(variance));

  // Cp Calculation (Handle sigma = 0)
  let cp = 0;
  if (sigma === 0) {
      // If variance is 0, and specs exist, capability is theoretically infinite.
      // We cap it at 99.99 for display purposes if specs are valid.
      cp = (part.usl > part.lsl) ? 99.99 : 0;
  } else {
      cp = toFixedNumber((part.usl - part.lsl) / (6 * sigma));
  }

  // Cpk Calculation (Handle sigma = 0)
  let cpk = 0;
  if (sigma === 0) {
      // If no variance, check if the single value (mean) is within specs.
      if (mean >= part.lsl && mean <= part.usl) {
          cpk = 99.99; // Perfect process centered on a value within spec
      } else {
          cpk = 0; // Perfectly consistent but Wrong (Out of Spec)
      }
  } else {
      const cpu = (part.usl - mean) / (3 * sigma);
      const cpl = (mean - part.lsl) / (3 * sigma);
      cpk = toFixedNumber(Math.min(cpu, cpl));
  }

  const defectCount = measurements.filter(m => m.status !== 'PASS').length;
  const successCount = n - defectCount;
  const yieldRate = n === 0 ? 100 : ((n - defectCount) / n) * 100;

  return {
    mean,
    sigma,
    cp,
    cpk,
    totalSamples: n,
    defectCount,
    successCount,
    yieldRate
  };
};

export const generateHistogramData = (measurements: Measurement[], part: Part) => {
  // Safe defaults if no data
  if (measurements.length === 0) {
    const center = part.nominal;
    return { 
      bins: [{ range: 'Empty', mid: center, count: 0 }], 
      normalCurve: [],
      minX: part.lsl,
      maxX: part.usl
    };
  }

  const values = measurements.map(m => m.value).filter(v => !isNaN(v));
  
  // Determine Range: extend slightly beyond Min/Max or Specs
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const lowerBound = Math.min(dataMin, part.lsl - (part.usl - part.lsl) * 0.5);
  const upperBound = Math.max(dataMax, part.usl + (part.usl - part.lsl) * 0.5);
  
  const binCount = 20; 
  const step = (upperBound - lowerBound) / binCount;
  
  const bins = Array.from({ length: binCount }, (_, i) => {
    const binStart = lowerBound + i * step;
    const binEnd = lowerBound + (i + 1) * step;
    return {
      range: `${binStart.toFixed(3)}`,
      mid: (binStart + binEnd) / 2,
      count: 0
    };
  });

  values.forEach(v => {
    // Find bucket
    let binIndex = Math.floor((v - lowerBound) / step);
    // Clamp to last bin if exactly on edge
    if (binIndex >= binCount) binIndex = binCount - 1;
    if (binIndex < 0) binIndex = 0;
    
    if (bins[binIndex]) {
      bins[binIndex].count++;
    }
  });

  // Generate Normal Curve
  const { mean, sigma } = calculateProcessStats(measurements, part);
  const normalCurve = [];
  
  // Only generate curve if we have variance
  if (sigma > 0) {
    const curveSteps = 100;
    const curveStepSize = (upperBound - lowerBound) / curveSteps;
    
    for (let i = 0; i <= curveSteps; i++) {
      const x = lowerBound + i * curveStepSize;
      const exponent = -0.5 * Math.pow((x - mean) / sigma, 2);
      const probDensity = (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
      
      const y = probDensity * values.length * step;
      
      normalCurve.push({ x, y });
    }
  }

  return { bins, normalCurve, minX: lowerBound, maxX: upperBound };
};

export const generateParetoData = (measurements: Measurement[]) => {
  const defects = measurements.filter(m => m.isDefect);
  if (defects.length === 0) return [];

  const counts: Record<string, number> = {};
  defects.forEach(d => {
    const reason = d.defectReason || 'Unspecified';
    counts[reason] = (counts[reason] || 0) + 1;
  });

  const sorted = Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const total = defects.length;
  let runningTotal = 0;

  return sorted.map(item => {
    runningTotal += item.count;
    return {
      name: item.name,
      count: item.count,
      cumulative: Math.round((runningTotal / total) * 100)
    };
  });
};

export const checkRunRules = (subgroups: Subgroup[], mean: number, sigma: number): string | null => {
  if (subgroups.length < 7) return null;
  
  const last7 = subgroups.slice(-7);
  
  const allAbove = last7.every(sg => sg.average > mean);
  const allBelow = last7.every(sg => sg.average < mean);

  if (allAbove) return "Run Rule Alert: 7 points continuously ABOVE mean. Check for process shift.";
  if (allBelow) return "Run Rule Alert: 7 points continuously BELOW mean. Check for process shift.";

  let increasing = true;
  let decreasing = true;
  for(let i=1; i<last7.length; i++) {
      if (last7[i].average <= last7[i-1].average) increasing = false;
      if (last7[i].average >= last7[i-1].average) decreasing = false;
  }
  
  if (increasing) return "Trend Alert: 7 points continuously INCREASING. Tool wear possible.";
  if (decreasing) return "Trend Alert: 7 points continuously DECREASING.";

  return null;
};

export const calculateNPStats = (subgroups: Subgroup[], n: number) => {
  const k = subgroups.length;
  if (k === 0) return { cl: 0, ucl: 0, lcl: 0 };

  const totalDefectives = subgroups.reduce((sum, sg) => sum + sg.defectTotal, 0);
  const pBar = totalDefectives / (k * n);
  const cl = n * pBar;
  
  const sigmaNP = Math.sqrt(Math.max(0, n * pBar * (1 - pBar)));
  const ucl = cl + 3 * sigmaNP;
  const lcl = Math.max(0, cl - 3 * sigmaNP);

  return { cl, ucl, lcl };
};

export const calculateCStats = (measurements: Measurement[]) => {
  const k = measurements.length;
  if (k === 0) return { cl: 0, ucl: 0, lcl: 0 };

  const totalDefects = measurements.reduce((sum, m) => sum + (m.defectCount || 0), 0);
  const cBar = totalDefects / k;
  
  const cl = cBar;
  const ucl = cBar + 3 * Math.sqrt(cBar);
  const lcl = Math.max(0, cBar - 3 * Math.sqrt(cBar));

  return { cl, ucl, lcl };
};

export const calculateUStats = (measurements: Measurement[]) => {
   return calculateCStats(measurements);
};
