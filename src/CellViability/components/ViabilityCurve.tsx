import React, { useState, useMemo, useRef } from 'react';
import { Download, Copy, Check } from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Scatter,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Label,
  ErrorBar,
} from 'recharts';
import { mapToRange, invMapToRange } from '../utils/parameterTransform';

interface ViabilityCurveProps {
  independentVariables: string[];
  columnAverages: string[];
  columnStandardDeviations: string[];
  xAxisLabel: string;
  yAxisLabel: string;
  curveFittingMethod: '3pl' | '2pl' | '4pl' | '5pl' | 'linear' | 'polynomial' | '3pl-linear' | '4pl-linear';
  axisScale: 'linear' | 'log2' | 'log10';
  showEC50Label: boolean;
  showStandardDeviation: boolean;
  curveMode: 'IC' | 'EC';
  theme?: 'default' | 'black';
}

const safeLog10 = (x: number) => Math.log10(Math.max(x, 1e-300));
const safeLog2 = (x: number) => Math.log2(Math.max(x, 1e-300));

function convertFormulaToPlainText(htmlFormula: string): string {
  if (!htmlFormula) return '';

  return htmlFormula
    .replace(/&minus;/g, '-')
    .replace(/<sup>([^<]+)<\/sup>/g, '^($1)')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function mean(arr: number[]) {
  let s = 0;
  for (const v of arr) s += v;
  return s / arr.length;
}

function r2Score(yTrue: number[], yPred: number[]) {
  const m = mean(yTrue);
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < yTrue.length; i++) {
    ssRes += (yTrue[i] - yPred[i]) ** 2;
    ssTot += (yTrue[i] - m) ** 2;
  }
  return 1 - ssRes / ssTot;
}

function solveLinearSystem(A: number[][], b: number[]) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxAbs) {
        maxAbs = v;
        pivot = r;
      }
    }
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }
    const diag = M[col][col] || 1e-12;
    for (let c = col; c <= n; c++) M[col][c] /= diag;
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col];
      for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
    x[i] = sum;
  }
  return x;
}

function levenbergMarquardt({
  x,
  y,
  model,
  initial,
  maxIter = 200,
  lambda0 = 1e-2,
}: {
  x: number[];
  y: number[];
  model: (x: number, p: number[]) => number;
  initial: number[];
  maxIter?: number;
  lambda0?: number;
}) {
  let p = initial.slice();
  let lambda = lambda0;

  const n = x.length;
  const m = p.length;

  const evalModel = (px: number[]) => x.map((xi) => model(xi, px));
  const sse = (res: number[]) => res.reduce((acc, r) => acc + r * r, 0);
  let f = evalModel(p);
  let r = y.map((yi, i) => yi - f[i]);
  let err = sse(r);
  const eps = 1e-6;

  for (let iter = 0; iter < maxIter; iter++) {
    const J = Array.from({ length: n }, () => new Array(m).fill(0));
    for (let k = 0; k < m; k++) {
      const dp = eps * (Math.abs(p[k]) + 1);
      const pk = p.slice();
      pk[k] += dp;
      const f2 = evalModel(pk);
      for (let i = 0; i < n; i++) J[i][k] = (f2[i] - f[i]) / dp;
    }
    const JTJ = Array.from({ length: m }, () => new Array(m).fill(0));
    const JTr = new Array(m).fill(0);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < m; k++) {
        JTr[k] += J[i][k] * r[i];
        for (let l = 0; l < m; l++) JTJ[k][l] += J[i][k] * J[i][l];
      }
    }
    for (let k = 0; k < m; k++) JTJ[k][k] += lambda * (JTJ[k][k] || 1);
    const delta = solveLinearSystem(JTJ, JTr);
    const pNew = p.map((v, k) => v + delta[k]);
    const fNew = evalModel(pNew);
    const rNew = y.map((yi, i) => yi - fNew[i]);
    const errNew = sse(rNew);

    if (!Number.isFinite(errNew)) {
      lambda *= 10;
      continue;
    }
    if (errNew < err) {
      p = pNew;
      f = fNew;
      r = rNew;
      const improvement = (err - errNew) / Math.max(err, 1);
      err = errNew;
      lambda = Math.max(lambda / 3, 1e-9);
      if (improvement < 1e-10) break;
    } else {
      lambda = Math.min(lambda * 5, 1e9);
    }
  }

  const predict = (x0: number) => model(x0, p);
  const yhat = x.map(predict);
  return { params: p, predict, r2: r2Score(y, yhat) };
}

function minMax(arr: number[]) {
  let mn = Infinity,
    mx = -Infinity;
  for (const v of arr) {
    if (v < mn) mn = v;
    if (v > mx) mx = v;
  }
  return { min: mn, max: mx };
}

function fmt(v: number, digits = 4): string {
  if (!Number.isFinite(v)) return String(v);

  const absV = Math.abs(v);

  if (absV > 0 && absV < 1) {
    const str = absV.toString();
    if (str.includes('e')) {
      return v.toPrecision(3);
    }

    const match = str.match(/^0\.(0*)(\d{1,3})/);
    if (match) {
      const leadingZeros = match[1].length;
      if (leadingZeros > 0) {
        const significantDigits = match[2];
        const formatted = `0.${match[1]}${significantDigits}`;
        return v < 0 ? `-${formatted}` : formatted;
      }
    }
  }

  const fixed = Number(v).toFixed(digits);
  const cleaned = fixed.replace(/\.?0+$/, '');

  return cleaned || '0';
}

function formatTerm(value: number, isFirst: boolean = false, digits = 4): string {
  if (!Number.isFinite(value)) return String(value);
  const formattedAbs = fmt(Math.abs(value), digits);

  if (isFirst) {
    return value >= 0 ? formattedAbs : `&minus;${formattedAbs}`;
  } else {
    return value >= 0 ? ` + ${formattedAbs}` : ` &minus; ${formattedAbs}`;
  }
}

function initialLogEC50Guess(x: number[], y: number[]) {
  const { min, max } = minMax(y);
  const mid = (min + max) / 2;
  let best = x[0];
  let dBest = Infinity;
  for (let i = 0; i < x.length; i++) {
    const d = Math.abs(y[i] - mid);
    if (d < dBest) {
      dBest = d;
      best = x[i];
    }
  }
  return safeLog10(best);
}

function fit3PL_log10(x: number[], y: number[]) {
  const { min: xMin, max: xMax } = minMax(x);
  const { max: a0 } = minMax(y);
  const b0 = 1;
  const m0 = initialLogEC50Guess(x, y);

  const model = (x0: number, p: number[]) => {
    const [a, b, m] = p;
    const z = Math.pow(10, b * (safeLog10(x0) - m));
    return a / (1 + z);
  };

  const { params, predict, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [a0, b0, m0],
  });

  const [a, b, m] = params;
  const ec50 = Math.pow(10, m);
  const isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  return { predict, r2, ec50, a, b, m, params, isEC50InRange };
}

function fit3PL_log10_fixedTop(x: number[], y: number[]) {
  const { min: xMin, max: xMax } = minMax(x);
  const b0 = 1;
  const m0 = initialLogEC50Guess(x, y);

  const model = (x0: number, p: number[]) => {
    const [b, m] = p;
    const z = Math.pow(10, b * (safeLog10(x0) - m));
    return 100 / (1 + z);
  };

  const { params, predict, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [b0, m0],
  });

  const [b, m] = params;
  const a = 100;
  const ec50 = Math.pow(10, m);
  const isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  return { predict, r2, ec50, a, b, m, params: [a, b, m], isEC50InRange };
}


function fit4PL_log10(x: number[], y: number[], mode: 'IC' | 'EC' = 'IC') {
  const { min: yMin, max: yMax } = minMax(y);
  const { min: xMin, max: xMax } = minMax(x);

  const s = mode === 'IC' ? 1 : -1;

  const ySpan = yMax - yMin;
  const yMargin = ySpan * 0.2;

  const base0 = yMin;
  const R0 = Math.max(Math.max(15, 0.3 * ySpan), yMax - yMin);
  const b0 = 1;
  const m0 = initialLogEC50Guess(x, y);

  const bounds = {
    base: { lo: Math.max(-10, yMin - yMargin), hi: Math.min(200, yMax + yMargin) },
    R: { lo: Math.max(15, 0.3 * ySpan), hi: 120 },
    b: { lo: 0.5, hi: 5 },
    m: { lo: safeLog10(xMin), hi: safeLog10(xMax) },
  };

  const u0 = [
    invMapToRange(base0, bounds.base.lo, bounds.base.hi),
    invMapToRange(R0, bounds.R.lo, bounds.R.hi),
    invMapToRange(b0, bounds.b.lo, bounds.b.hi),
    invMapToRange(m0, bounds.m.lo, bounds.m.hi),
  ];

  const model = (x0: number, u: number[]) => {
    const base = mapToRange(u[0], bounds.base.lo, bounds.base.hi);
    const R = mapToRange(u[1], bounds.R.lo, bounds.R.hi);
    const b = mapToRange(u[2], bounds.b.lo, bounds.b.hi);
    const m = mapToRange(u[3], bounds.m.lo, bounds.m.hi);

    const d = base;
    const a = base + R;

    const z = Math.pow(10, s * b * (safeLog10(x0) - m));
    return d + (a - d) / (1 + z);
  };

  const { params: uParams, predict: predictRaw, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: u0,
  });

  const base = mapToRange(uParams[0], bounds.base.lo, bounds.base.hi);
  const R = mapToRange(uParams[1], bounds.R.lo, bounds.R.hi);
  const b = mapToRange(uParams[2], bounds.b.lo, bounds.b.hi);
  const m = mapToRange(uParams[3], bounds.m.lo, bounds.m.hi);

  const d = base;
  const a = base + R;

  const predict = (x0: number) => predictRaw(x0);
  const ec50 = Math.pow(10, m);
  const isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  return { predict, r2, ec50, a, b, m, d, params: [a, b, m, d], isEC50InRange };
}

function fit5PL_log10(x: number[], y: number[], mode: 'IC' | 'EC' = 'IC') {
  const { min: yMin, max: yMax } = minMax(y);
  const { min: xMin, max: xMax } = minMax(x);

  const sign = mode === 'IC' ? 1 : -1;

  const ySpan = yMax - yMin;
  const yMargin = ySpan * 0.2;

  const base0 = yMin;
  const R0 = Math.max(Math.max(15, 0.3 * ySpan), yMax - yMin);
  const b0 = 1;
  const m0 = initialLogEC50Guess(x, y);
  const g0 = 1;

  const bounds = {
    base: { lo: Math.max(-10, yMin - yMargin), hi: Math.min(200, yMax + yMargin) },
    R: { lo: Math.max(15, 0.3 * ySpan), hi: 120 },
    b: { lo: 0.5, hi: 5 },
    m: { lo: safeLog10(xMin), hi: safeLog10(xMax) },
    g: { lo: 0.8, hi: 1.5 },
  };

  const u0 = [
    invMapToRange(base0, bounds.base.lo, bounds.base.hi),
    invMapToRange(R0, bounds.R.lo, bounds.R.hi),
    invMapToRange(b0, bounds.b.lo, bounds.b.hi),
    invMapToRange(m0, bounds.m.lo, bounds.m.hi),
    invMapToRange(g0, bounds.g.lo, bounds.g.hi),
  ];

  const model = (x0: number, u: number[]) => {
    const base = mapToRange(u[0], bounds.base.lo, bounds.base.hi);
    const R = mapToRange(u[1], bounds.R.lo, bounds.R.hi);
    const b = mapToRange(u[2], bounds.b.lo, bounds.b.hi);
    const m = mapToRange(u[3], bounds.m.lo, bounds.m.hi);
    const g = mapToRange(u[4], bounds.g.lo, bounds.g.hi);

    const d = base;
    const a = base + R;

    const z = Math.pow(10, sign * b * (safeLog10(x0) - m));
    return d + (a - d) / Math.pow(1 + z, g);
  };

  const { params: uParams, predict: predictRaw, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: u0,
  });

  const base = mapToRange(uParams[0], bounds.base.lo, bounds.base.hi);
  const R = mapToRange(uParams[1], bounds.R.lo, bounds.R.hi);
  const b = mapToRange(uParams[2], bounds.b.lo, bounds.b.hi);
  const m = mapToRange(uParams[3], bounds.m.lo, bounds.m.hi);
  const g = mapToRange(uParams[4], bounds.g.lo, bounds.g.hi);

  const d = base;
  const a = base + R;

  const predict = (x0: number) => predictRaw(x0);

  const zAtHalfway = Math.pow(2, 1 / g) - 1;
  const logXAtHalfway = m + Math.log10(Math.max(zAtHalfway, 1e-300)) / (sign * b);
  const ec50 = Math.pow(10, logXAtHalfway);

  const isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  return { predict, r2, ec50, a, b, m, d, s: g, params: [a, b, m, d, g], isEC50InRange };
}

function fitLinear(x: number[], y: number[]) {
  const { min: xMin, max: xMax } = minMax(x);
  const n = x.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

  for (let i = 0; i < n; i++) {
    sumX += x[i];
    sumY += y[i];
    sumXY += x[i] * y[i];
    sumX2 += x[i] * x[i];
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const predict = (x0: number) => slope * x0 + intercept;
  const yPred = x.map(predict);
  const r2 = r2Score(y, yPred);

  let ec50 = NaN;
  let isEC50InRange = false;
  if (Math.abs(slope) > 1e-10) {
    ec50 = (50 - intercept) / slope;
    isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  }

  return { predict, r2, slope, intercept, params: [slope, intercept], ec50, isEC50InRange };
}

function fitPolynomial(x: number[], y: number[], degree: number = 2) {
  const { min: xMin, max: xMax } = minMax(x);
  const n = x.length;
  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i <= degree; i++) {
    const row: number[] = [];
    let sumY = 0;
    for (let j = 0; j <= degree; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += Math.pow(x[k], i + j);
      }
      row.push(sum);
    }
    for (let k = 0; k < n; k++) {
      sumY += y[k] * Math.pow(x[k], i);
    }
    A.push(row);
    b.push(sumY);
  }

  const coeffs = solveLinearSystem(A, b);

  const predict = (x0: number) => {
    let result = 0;
    for (let i = 0; i <= degree; i++) {
      result += coeffs[i] * Math.pow(x0, i);
    }
    return result;
  };

  const yPred = x.map(predict);
  const r2 = r2Score(y, yPred);

  let ec50 = NaN;
  let isEC50InRange = false;
  if (degree === 2 && coeffs.length === 3) {
    const [c0, c1, c2] = coeffs;
    const a = c2;
    const b = c1;
    const c = c0 - 50;
    const discriminant = b * b - 4 * a * c;

    if (discriminant >= 0 && Math.abs(a) > 1e-10) {
      const sqrt_d = Math.sqrt(discriminant);
      const x1 = (-b + sqrt_d) / (2 * a);
      const x2 = (-b - sqrt_d) / (2 * a);

      const x1InRange = x1 >= xMin && x1 <= xMax;
      const x2InRange = x2 >= xMin && x2 <= xMax;

      if (x1InRange && x2InRange) {
        ec50 = Math.abs(x1 - xMin) < Math.abs(x2 - xMin) ? x1 : x2;
        isEC50InRange = true;
      } else if (x1InRange) {
        ec50 = x1;
        isEC50InRange = true;
      } else if (x2InRange) {
        ec50 = x2;
        isEC50InRange = true;
      }
    }
  }

  return { predict, r2, coeffs, params: coeffs, ec50, isEC50InRange };
}

function fit3PLLinear(x: number[], y: number[]) {
  const { min: xMin, max: xMax } = minMax(x);
  const { min: yMin, max: yMax } = minMax(y);

  const mid = (yMin + yMax) / 2;
  let x0_initial = x[0];
  let dBest = Infinity;
  for (let i = 0; i < x.length; i++) {
    const d = Math.abs(y[i] - mid);
    if (d < dBest) {
      dBest = d;
      x0_initial = x[i];
    }
  }

  const xSpan = xMax - xMin;
  const k0 = 4 / Math.max(xSpan, 1);

  const model = (x_val: number, p: number[]) => {
    const [k, x0] = p;
    return 100 / (1 + Math.exp(-k * (x_val - x0)));
  };

  const { params, predict, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [k0, x0_initial],
  });

  const [k, x0] = params;
  const ec50 = x0;
  const isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  return { predict, r2, ec50, k, x0, params: [k, x0], isEC50InRange };
}

function fit4PLLinear(x: number[], y: number[], mode: 'IC' | 'EC' = 'IC') {
  const { min: xMin, max: xMax } = minMax(x);
  const { min: yMin, max: yMax } = minMax(y);

  const mid = (yMin + yMax) / 2;
  let x0_initial = x[0];
  let dBest = Infinity;
  for (let i = 0; i < x.length; i++) {
    const d = Math.abs(y[i] - mid);
    if (d < dBest) {
      dBest = d;
      x0_initial = x[i];
    }
  }

  const ySpan = yMax - yMin;
  const yMargin = ySpan * 0.2;
  const xSpan = xMax - xMin;

  const A0 = yMax;
  const D0 = yMin;
  const k0 = 4 / Math.max(xSpan, 1);
  const sign = mode === 'IC' ? 1 : -1;

  const bounds = {
    A: { lo: Math.max(-10, yMin - yMargin), hi: Math.min(200, yMax + yMargin) },
    D: { lo: Math.max(-10, yMin - yMargin), hi: Math.min(200, yMax + yMargin) },
    k: { lo: 0.001, hi: 100 },
    x0: { lo: xMin - xSpan * 0.5, hi: xMax + xSpan * 0.5 },
  };

  const u0 = [
    invMapToRange(A0, bounds.A.lo, bounds.A.hi),
    invMapToRange(D0, bounds.D.lo, bounds.D.hi),
    invMapToRange(k0, bounds.k.lo, bounds.k.hi),
    invMapToRange(x0_initial, bounds.x0.lo, bounds.x0.hi),
  ];

  const model = (x_val: number, u: number[]) => {
    const A = mapToRange(u[0], bounds.A.lo, bounds.A.hi);
    const D = mapToRange(u[1], bounds.D.lo, bounds.D.hi);
    const k = mapToRange(u[2], bounds.k.lo, bounds.k.hi);
    const x0 = mapToRange(u[3], bounds.x0.lo, bounds.x0.hi);

    return A + (D - A) / (1 + Math.exp(-sign * k * (x_val - x0)));
  };

  const { params: uParams, predict: predictRaw, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: u0,
  });

  const A = mapToRange(uParams[0], bounds.A.lo, bounds.A.hi);
  const D = mapToRange(uParams[1], bounds.D.lo, bounds.D.hi);
  const k = mapToRange(uParams[2], bounds.k.lo, bounds.k.hi);
  const x0 = mapToRange(uParams[3], bounds.x0.lo, bounds.x0.hi);

  const predict = (x_val: number) => predictRaw(x_val);
  const ec50 = x0;
  const isEC50InRange = ec50 >= xMin && ec50 <= xMax;
  return { predict, r2, ec50, A, D, k, x0, params: [A, D, k, x0], isEC50InRange };
}

function computeLogTicks(minX: number, maxX: number) {
  const lo = Math.pow(10, Math.floor(safeLog10(minX)));
  const hi = Math.pow(10, Math.ceil(safeLog10(maxX)));
  const ticks = [];
  const multipliers = [1, 2, 5];

  for (let decade = lo; decade <= hi * 1.0000001; decade *= 10) {
    multipliers.forEach((m) => {
      const t = m * decade;
      if (t >= minX / 1.0000001 && t <= maxX * 1.0000001) ticks.push(t);
    });
  }

  if (ticks.length === 0) {
    ticks.push(minX, maxX);
    return ticks;
  }

  const highestTick = ticks[ticks.length - 1];
  if (maxX > highestTick) {
    const tickDecade = Math.pow(10, Math.floor(safeLog10(highestTick)));
    const tickMultiplier = highestTick / tickDecade;

    const currentIndex = multipliers.indexOf(tickMultiplier);
    if (currentIndex !== -1 && currentIndex < multipliers.length - 1) {
      const nextTick = multipliers[currentIndex + 1] * tickDecade;
      ticks.push(nextTick);
    } else {
      const nextTick = multipliers[0] * tickDecade * 10;
      ticks.push(nextTick);
    }
  }

  return ticks;
}

function computeLog2Ticks(minX: number, maxX: number) {
  const lo = Math.pow(2, Math.floor(safeLog2(minX)));
  const hi = Math.pow(2, Math.ceil(safeLog2(maxX)));
  const ticks = [];

  for (let power = lo; power <= hi * 1.0000001; power *= 2) {
    if (power >= minX / 1.0000001 && power <= maxX * 1.0000001) {
      ticks.push(power);
    }
  }

  if (ticks.length === 0) {
    ticks.push(minX, maxX);
    return ticks;
  }

  const highestTick = ticks[ticks.length - 1];
  if (maxX > highestTick) {
    const nextTick = highestTick * 2;
    ticks.push(nextTick);
  }

  return ticks;
}

function computeLinearTicks(min: number, max: number, targetCount: number = 5) {
  const range = max - min;
  if (range === 0) return [min];

  const rawStep = range / (targetCount - 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceStep;
  if (normalized <= 1) niceStep = 1;
  else if (normalized <= 2) niceStep = 2;
  else if (normalized <= 5) niceStep = 5;
  else niceStep = 10;

  const step = niceStep * magnitude;
  const niceMin = Math.floor(min / step) * step;
  const niceMax = Math.ceil(max / step) * step;

  const ticks = [];
  for (let tick = niceMin; tick <= niceMax + step * 0.0001; tick += step) {
    ticks.push(Math.round(tick / step) * step);
  }

  return ticks;
}

export default function ViabilityCurve({
  independentVariables,
  columnAverages,
  columnStandardDeviations,
  xAxisLabel,
  yAxisLabel,
  curveFittingMethod,
  axisScale,
  showEC50Label,
  showStandardDeviation,
  curveMode,
  theme = 'default',
}: ViabilityCurveProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [isCopied, setIsCopied] = useState(false);

  const scatterColor = theme === 'black' ? '#000000' : '#3b82f6';
  const lineColor = theme === 'black' ? '#000000' : '#ef4444';
  const referenceLineColor = theme === 'black' ? '#000000' : '#9333ea';
  const gridColor = theme === 'black' ? '#000000' : undefined;
  const axisColor = theme === 'black' ? '#000000' : undefined;
  const legendColor = theme === 'black' ? '#000000' : '#374151';

  const CustomLegend = () => (
    <div className="flex items-center justify-center gap-6 mb-4">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: scatterColor }}></div>
        <span className="text-sm" style={{ color: legendColor }}>Observed</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-8 h-0.5" style={{ backgroundColor: lineColor }}></div>
        <span className="text-sm" style={{ color: legendColor }}>{fitMethodLabel}</span>
      </div>
    </div>
  );

  const points = useMemo(() => {
    const result: Array<{ x: number; y: number; yError?: number }> = [];
    for (let i = 0; i < Math.min(independentVariables.length, columnAverages.length); i++) {
      const x = parseFloat(independentVariables[i]);
      const y = parseFloat(columnAverages[i]);
      const sd = parseFloat(columnStandardDeviations[i] || '');
      if (!isNaN(x) && !isNaN(y) && x >= 0) {
        result.push({
          x,
          y,
          yError: !isNaN(sd) && sd > 0 ? sd : undefined
        });
      }
    }
    return result;
  }, [independentVariables, columnAverages, columnStandardDeviations]);

  const xVals = points.map((p) => p.x);
  const yVals = points.map((p) => p.y);

  const xAxis = useMemo(() => {
    if (xVals.length === 0) return { min: 0.001, max: 1, ticks: [0.001, 0.01, 0.1, 1], scale: 'log' as const };

    if (axisScale === 'log10') {
      const { min, max } = minMax(xVals);
      const minPos = Math.max(1e-12, min);
      const ticks = computeLogTicks(minPos, max);
      const lo = Math.min(...ticks);
      const hi = Math.max(...ticks);
      return { min: lo, max: hi, ticks, scale: 'log' as const };
    } else if (axisScale === 'log2') {
      const { min, max } = minMax(xVals);
      const minPos = Math.max(1e-12, min);
      const ticks = computeLog2Ticks(minPos, max);
      const lo = Math.min(...ticks);
      const hi = Math.max(...ticks);
      return { min: lo, max: hi, ticks, scale: 'log' as const };
    } else {
      const { min, max } = minMax(xVals);
      const expandedMin = Math.max(0, min - 2);
      const expandedMax = max + 2;
      const ticks = computeLinearTicks(expandedMin, expandedMax);
      return { min: expandedMin, max: expandedMax, ticks, scale: 'linear' as const };
    }
  }, [xVals, axisScale]);

  const ecicLabel = curveMode === 'IC' ? 'IC50' : 'EC50';

  const fit = useMemo(() => {
    if (points.length < 3) return null;
    try {
      switch (curveFittingMethod) {
        case '3pl': {
          const result = fit3PL_log10(xVals, yVals);
          const formula = `y = ${fmt(result.a)} / (1 + 10<sup>(${fmt(result.b)} * (log10(x) ${formatTerm(result.m * -1)}))</sup>)`;
          return { ...result, formula };
        }
        case '2pl': {
          const result = fit3PL_log10_fixedTop(xVals, yVals);
          const formula = `y = 100 / (1 + 10<sup>(${fmt(result.b)} * (log10(x) ${formatTerm(result.m * -1)}))</sup>)`;
          return { ...result, formula };
        }
        case '4pl': {
          const result = fit4PL_log10(xVals, yVals, curveMode);
          const formula = `y = ${fmt(result.d)} + (${fmt(result.a)}${formatTerm(result.d * -1)}) / (1 + 10<sup>(${fmt(result.b)} * (log10(x) ${formatTerm(result.m * -1)}))</sup>)`;
          return { ...result, formula };
        }
        case '5pl': {
          const result = fit5PL_log10(xVals, yVals, curveMode);
          const formula = `y = ${fmt(result.d)} + (${fmt(result.a)}${formatTerm(result.d * -1)}) / (1 + 10<sup>(${fmt(result.b)} * (log10(x) ${formatTerm(result.m * -1)}))</sup>)<sup>${fmt(result.s)}</sup>`;
          return { ...result, formula };
        }
        case 'linear': {
          const result = fitLinear(xVals, yVals);
          const formula = `y = ${formatTerm(result.intercept, true)}${formatTerm(result.slope)} * x`;
          return { ...result, formula };
        }
        case 'polynomial': {
          const result = fitPolynomial(xVals, yVals, 2);
          const [c0, c1, c2] = result.coeffs;
          const formula = `y = ${formatTerm(c0, true)}${formatTerm(c1)} * x${formatTerm(c2)} * x<sup>2</sup>`;
          return { ...result, formula };
        }
        case '3pl-linear': {
          const result = fit3PLLinear(xVals, yVals);
          const formula = `y = 100 / (1 + exp(${formatTerm(result.k * -1, true)} * (x${formatTerm(result.x0 * -1)})))`;
          return { ...result, formula };
        }
        case '4pl-linear': {
          const result = fit4PLLinear(xVals, yVals, curveMode);
          const formula = `y = ${fmt(result.A)} + (${fmt(result.D)}${formatTerm(result.A * -1)}) / (1 + exp(${formatTerm(result.k * -1, true)} * (x${formatTerm(result.x0 * -1)})))`;
          return { ...result, formula };
        }
        default: {
          const result = fit4PL_log10(xVals, yVals, curveMode);
          const formula = `y = ${fmt(result.d)} + (${fmt(result.a)}${formatTerm(result.d * -1)}) / (1 + 10<sup>(${fmt(result.b)} * (log10(x) ${formatTerm(result.m * -1)}))</sup>)`;
          return { ...result, formula };
        }
      }
    } catch {
      return null;
    }
  }, [points.length, xVals, yVals, curveFittingMethod, curveMode]);

  const curveData = useMemo(() => {
    if (!fit || points.length < 2) return [];
    const N = 400;
    const lo = xAxis.min;
    const hi = xAxis.max;
    const out = [];
    if (axisScale === 'log10') {
      const logLo = safeLog10(lo);
      const logHi = safeLog10(hi);
      const step = (logHi - logLo) / (N - 1);
      for (let i = 0; i < N; i++) {
        const xx = Math.pow(10, logLo + i * step);
        out.push({ x: xx, y: fit.predict(xx) });
      }
    } else if (axisScale === 'log2') {
      const logLo = safeLog2(lo);
      const logHi = safeLog2(hi);
      const step = (logHi - logLo) / (N - 1);
      for (let i = 0; i < N; i++) {
        const xx = Math.pow(2, logLo + i * step);
        out.push({ x: xx, y: fit.predict(xx) });
      }
    } else {
      const step = (hi - lo) / (N - 1);
      for (let i = 0; i < N; i++) {
        const xx = lo + i * step;
        out.push({ x: xx, y: fit.predict(xx) });
      }
    }
    return out;
  }, [fit, points.length, xAxis.min, xAxis.max, axisScale]);

  const displayXLabel = xAxisLabel || 'Concentration';
  const displayYLabel = yAxisLabel || 'Viability (%)';

  const fitMethodLabel = {
    '3pl': '3PL Fit',
    '2pl': '2PL Fit',
    '4pl': '4PL Fit',
    '5pl': '5PL Fit',
    'linear': 'Linear Fit',
    'polynomial': 'Polynomial Fit',
    '3pl-linear': '3PL Linear Fit',
    '4pl-linear': '4PL Linear Fit'
  }[curveFittingMethod];

  const exportAsPNG = () => {
    const container = chartContainerRef.current;
    if (!container) return;
    const allSvgElems = Array.from(container.querySelectorAll('svg')) as SVGSVGElement[];
    if (allSvgElems.length === 0) return;
    let targetSvg: SVGSVGElement | null = null;
    let maxArea = 0;
    allSvgElems.forEach((svg) => {
      const rect = svg.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (area > maxArea) {
        maxArea = area;
        targetSvg = svg;
      }
    });
    if (!targetSvg) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(targetSvg);
    const svgDataUri = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
    const img = new Image();
    img.onload = () => {
      const scale = 600 / 96;
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'viability_curve.png';
      link.href = pngData;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    img.onerror = (err) => {
      console.error('Failed to load SVG for export:', err);
    };
    img.src = svgDataUri;
  };

  const handleCopyFormula = () => {
    if (!fit?.formula) return;

    const plainTextFormula = convertFormulaToPlainText(fit.formula);
    navigator.clipboard.writeText(plainTextFormula).then(() => {
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy formula:', err);
    });
  };

  if (points.length < 3) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Viability Curve</h3>
        <p className="text-gray-600">
          Please enter at least 3 valid data points (independent variables and column averages) to generate the curve.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Viability Curve</h3>
        <button
          onClick={exportAsPNG}
          className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none flex items-center gap-1.5"
          title="Export Viability Curve as PNG"
        >
          <Download size={16} />
          Export PNG
        </button>
      </div>

      {fit && (
        <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
          <div className="text-sm space-y-1">
            {curveFittingMethod === '3pl' && 'ec50' in fit && (
              <>
                <p>
                  <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                  {'isEC50InRange' in fit && !fit.isEC50InRange && (
                    <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                  )}
                </p>
                <p>
                  <strong>Top:</strong> {fit.a.toFixed(2)} | <strong>Bottom:</strong> 0.00 | <strong>Hill slope:</strong> {fit.b.toFixed(4)}
                </p>
              </>
            )}
            {curveFittingMethod === '2pl' && 'ec50' in fit && (
              <>
                <p>
                  <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                  {'isEC50InRange' in fit && !fit.isEC50InRange && (
                    <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                  )}
                </p>
                <p>
                  <strong>Top:</strong> 100.00 | <strong>Bottom:</strong> 0.00 | <strong>Hill slope:</strong> {fit.b.toFixed(4)}
                </p>
              </>
            )}
            {curveFittingMethod === '4pl' && 'ec50' in fit && 'd' in fit && (
              <>
                <p>
                  <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                  {'isEC50InRange' in fit && !fit.isEC50InRange && (
                    <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                  )}
                </p>
                <p>
                  <strong>Top:</strong> {fit.a.toFixed(2)} | <strong>Bottom:</strong> {fit.d.toFixed(2)} |{' '}
                  <strong>Hill slope:</strong> {fit.b.toFixed(4)}
                </p>
              </>
            )}
            {curveFittingMethod === '5pl' && 'ec50' in fit && 's' in fit && (
              <>
                <p>
                  <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                  {'isEC50InRange' in fit && !fit.isEC50InRange && (
                    <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                  )}
                </p>
                <p>
                  <strong>Top:</strong> {fit.a.toFixed(2)} | <strong>Bottom:</strong> {fit.d.toFixed(2)} |{' '}
                  <strong>Hill slope:</strong> {fit.b.toFixed(4)} | <strong>Asymmetry:</strong> {fit.s.toFixed(4)}
                </p>
              </>
            )}
            {curveFittingMethod === 'linear' && 'slope' in fit && 'intercept' in fit && (
              <>
                {'ec50' in fit && !isNaN(fit.ec50) && (
                  <p>
                    <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                    {'isEC50InRange' in fit && !fit.isEC50InRange && (
                      <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                    )}
                  </p>
                )}
                <p>
                  <strong>Slope:</strong> {fit.slope.toFixed(4)} | <strong>Intercept:</strong> {fit.intercept.toFixed(4)}
                </p>
              </>
            )}
            {curveFittingMethod === 'polynomial' && 'coeffs' in fit && (
              <>
                {'ec50' in fit && !isNaN(fit.ec50) && (
                  <p>
                    <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                    {'isEC50InRange' in fit && !fit.isEC50InRange && (
                      <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                    )}
                  </p>
                )}
                <p>
                  <strong>Coefficients:</strong> {fit.coeffs.map((c: number) => c.toFixed(4)).join(', ')}
                </p>
              </>
            )}
            {curveFittingMethod === '3pl-linear' && 'k' in fit && 'x0' in fit && (
              <>
                <p>
                  <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                  {'isEC50InRange' in fit && !fit.isEC50InRange && (
                    <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                  )}
                </p>
                <p>
                  <strong>Top:</strong> 100.00 | <strong>Bottom:</strong> 0.00 | <strong>Steepness (k):</strong> {fit.k.toFixed(4)} | <strong>Midpoint (x₀):</strong> {fit.x0.toFixed(4)}
                </p>
              </>
            )}
            {curveFittingMethod === '4pl-linear' && 'A' in fit && 'D' in fit && 'k' in fit && 'x0' in fit && (
              <>
                <p>
                  <strong>{ecicLabel}:</strong> {fit.ec50.toFixed(4)}
                  {'isEC50InRange' in fit && !fit.isEC50InRange && (
                    <span className="ml-2 text-xs text-orange-600 font-semibold">(outside tested range)</span>
                  )}
                </p>
                <p>
                  <strong>Top (A):</strong> {fit.A.toFixed(2)} | <strong>Bottom (D):</strong> {fit.D.toFixed(2)} | <strong>Steepness (k):</strong> {fit.k.toFixed(4)} | <strong>Midpoint (x₀):</strong> {fit.x0.toFixed(4)}
                </p>
              </>
            )}
            <p>
              <strong>R²:</strong> {fit.r2.toFixed(5)}
            </p>
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-300 mt-2">
              <div className="break-words flex-grow">
                <strong>Formula:</strong> <span dangerouslySetInnerHTML={{ __html: fit?.formula || '—' }} />
              </div>
              {fit?.formula && (
                <button
                  onClick={handleCopyFormula}
                  className="flex-shrink-0 p-1.5 rounded hover:bg-gray-200 transition-colors text-gray-600 hover:text-gray-800"
                  title="Copy formula"
                >
                  {isCopied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <CustomLegend />

      <div className="flex">
        <div ref={chartContainerRef} style={{ height: 440, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={curveData}
              margin={{ top: 20, right: 24, bottom: 20, left: 24 }}
            >
              {theme !== 'black' && <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />}
              <XAxis
                dataKey="x"
                type="number"
                domain={[xAxis.min, xAxis.max]}
                ticks={xAxis.ticks}
                scale={axisScale === 'linear' ? 'linear' : 'log'}
                allowDataOverflow
                tick={{ fill: axisColor }}
                label={{ value: displayXLabel, position: 'insideBottom', offset: -8, fontWeight: 600, fill: axisColor }}
                stroke={axisColor}
              />
              <YAxis
                dataKey="y"
                type="number"
                domain={[0, 100]}
                tick={{ fill: axisColor }}
                label={{
                  value: displayYLabel,
                  angle: -90,
                  position: 'center',
                  dx: -20,
                  fontWeight: 600,
                  fill: axisColor
                }}
                stroke={axisColor}
              />
              <Tooltip formatter={(v) => Number(v).toFixed(2)} />
              {showEC50Label && fit && 'ec50' in fit && !isNaN(fit.ec50) && 'isEC50InRange' in fit && fit.isEC50InRange && (
                <>
                  <ReferenceLine
                    x={fit.ec50}
                    stroke={referenceLineColor}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  >
                    <Label
                      value={`${ecicLabel}: ${fit.ec50.toFixed(4)}`}
                      position="top"
                      fill={referenceLineColor}
                      fontSize={12}
                      fontWeight="bold"
                    />
                  </ReferenceLine>
                  <ReferenceLine
                    y={fit.predict(fit.ec50)}
                    stroke={referenceLineColor}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                </>
              )}
              <Scatter
                name="Observed"
                data={points}
                fillOpacity={1}
                dataKey="y"
                shape="circle"
                line={false}
                fill={scatterColor}
              >
                {showStandardDeviation && (
                  <ErrorBar
                    dataKey="yError"
                    width={4}
                    strokeWidth={2}
                    stroke={scatterColor}
                  />
                )}
              </Scatter>
              <Line
                name={fitMethodLabel}
                dataKey="y"
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
                stroke={lineColor}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
