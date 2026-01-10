export const fmt = (v: number, digits = 4): string => {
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
};

export const formatTerm = (value: number, isFirst: boolean = false, digits = 4): string => {
  if (!Number.isFinite(value)) return String(value);
  const formattedAbs = fmt(Math.abs(value), digits);

  if (isFirst) {
    return value >= 0 ? formattedAbs : `&minus;${formattedAbs}`;
  } else {
    return value >= 0 ? ` + ${formattedAbs}` : ` &minus; ${formattedAbs}`;
  }
};

export function minMax(arr: number[]): { min: number; max: number } {
  let mn = Infinity,
    mx = -Infinity;
  for (const v of arr) {
    if (v < mn) mn = v;
    if (v > mx) mx = v;
  }
  return { min: mn, max: mx };
}

export function mean(arr: number[]): number {
  let s = 0;
  for (const v of arr) s += v;
  return s / arr.length;
}

export function r2Score(yTrue: number[], yPred: number[]): number {
  const m = mean(yTrue);
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < yTrue.length; i++) {
    const r = yTrue[i] - yPred[i];
    ssRes += r * r;
    const t = yTrue[i] - m;
    ssTot += t * t;
  }
  return 1 - ssRes / ssTot;
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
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

export function polyFit(x: number[], y: number[], degree: number) {
  const m = degree + 1;
  const XtX = Array.from({ length: m }, () => new Array(m).fill(0));
  const Xty = new Array(m).fill(0);

  for (let i = 0; i < x.length; i++) {
    const xi = x[i];
    const yi = y[i];
    const row = new Array(m).fill(1);
    for (let k = 1; k < m; k++) row[k] = row[k - 1] * xi;
    for (let r = 0; r < m; r++) {
      Xty[r] += row[r] * yi;
      for (let c = 0; c < m; c++) XtX[r][c] += row[r] * row[c];
    }
  }

  const coeffs = solveLinearSystem(XtX, Xty);
  const predict = (x0: number) => {
    let s = 0,
      p = 1;
    for (let k = 0; k < coeffs.length; k++) {
      if (k > 0) p *= x0;
      s += coeffs[k] * p;
    }
    return s;
  };
  const yhat = x.map(predict);
  return { coeffs, predict, r2: r2Score(y, yhat) };
}

export function logitLogFit(x: number[], y: number[], yMin: number, yMax: number) {
  const eps = 1e-9;
  const X: number[] = [];
  const Y: number[] = [];
  for (let i = 0; i < x.length; i++) {
    if (x[i] <= 0) continue;
    const p = Math.min(1 - eps, Math.max(eps, (y[i] - yMin) / (yMax - yMin)));
    X.push(Math.log10(x[i]));
    Y.push(Math.log(p / (1 - p)));
  }
  if (X.length < 2) {
    return {
      predict: () => NaN,
      r2: NaN,
      alpha: NaN,
      beta: NaN,
      warn: "Need at least 2 valid points with x>0 for logit-log.",
      formula: "",
    };
  }
  const mx = mean(X);
  const my = mean(Y);
  let num = 0,
    den = 0;
  for (let i = 0; i < X.length; i++) {
    num += (X[i] - mx) * (Y[i] - my);
    den += (X[i] - mx) ** 2;
  }
  const beta = num / den;
  const alpha = my - beta * mx;

  const predict = (x0: number) => {
    if (x0 <= 0) return NaN;
    const z = alpha + beta * Math.log10(x0);
    const p = 1 / (1 + Math.exp(-z));
    return yMin + p * (yMax - yMin);
  };

  const yhat = x.map(predict);
  const formulaStr = `logit((y${formatTerm(yMin * -1)})/(${fmt(yMax)}${formatTerm(yMin * -1)})) = ${fmt(alpha)}${formatTerm(beta)} * log10(x)`;
  return { predict, r2: r2Score(y, yhat), alpha, beta, formula: formulaStr };
}

interface LMOptions {
  x: number[];
  y: number[];
  model: (x: number, params: number[]) => number;
  initial: number[];
  maxIter?: number;
  lambda0?: number;
  bounds?: { lower?: number[]; upper?: number[] };
}

export function levenbergMarquardt({
  x,
  y,
  model,
  initial,
  maxIter = 200,
  lambda0 = 1e-2,
  bounds,
}: LMOptions) {
  let p = initial.slice();
  let lambda = lambda0;

  const n = x.length;
  const m = p.length;

  const lowerBounds = bounds?.lower || new Array(m).fill(-Infinity);
  const upperBounds = bounds?.upper || new Array(m).fill(Infinity);

  function clampParams(params: number[]): number[] {
    return params.map((v, k) => Math.max(lowerBounds[k], Math.min(upperBounds[k], v)));
  }

  p = clampParams(p);

  function modelVals(px: number[]) {
    const f = new Array(n);
    for (let i = 0; i < n; i++) f[i] = model(x[i], px);
    return f;
  }

  function sse(res: number[]) {
    let s = 0;
    for (let i = 0; i < res.length; i++) s += res[i] * res[i];
    return s;
  }

  let f = modelVals(p);
  let r = y.map((yi, i) => yi - f[i]);
  let err = sse(r);

  const eps = 1e-6;

  for (let iter = 0; iter < maxIter; iter++) {
    const J = Array.from({ length: n }, () => new Array(m).fill(0));
    for (let k = 0; k < m; k++) {
      const dp = eps * (Math.abs(p[k]) + 1);
      const pk = p.slice();
      pk[k] += dp;
      const pkClamped = clampParams(pk);
      const f2 = modelVals(pkClamped);
      for (let i = 0; i < n; i++) {
        J[i][k] = (f2[i] - f[i]) / dp;
      }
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

    const pNew = clampParams(p.map((v, k) => v + delta[k]));
    const fNew = modelVals(pNew);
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

function initialEC50Guess(x: number[], y: number[]): number {
  const { min: yMin, max: yMax } = minMax(y);
  const mid = (yMin + yMax) / 2;
  let best = x[0],
    bestDiff = Infinity;
  for (let i = 0; i < x.length; i++) {
    const d = Math.abs(y[i] - mid);
    if (d < bestDiff) {
      best = x[i];
      bestDiff = d;
    }
  }
  return Math.max(1e-9, best);
}

export function fit3PL(x: number[], y: number[]) {
  const { min: yMin, max: yMax } = minMax(y);
  const a0 = yMax;
  const b0 = 1;
  const c0 = initialEC50Guess(x, y);
  const model = (x0: number, p: number[]) => {
    const [a, b, c] = p;
    return yMin + (a - yMin) / (1 + Math.pow(x0 / Math.max(1e-12, c), b));
  };
  const { params, predict, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [a0, b0, c0],
    bounds: {
      lower: [yMin + 1e-9, -Infinity, 1e-12],
      upper: [Infinity, Infinity, Infinity],
    },
  });
  const [a, b, c] = params;
  const formula = `y = ${fmt(yMin)} + (${fmt(a)}${formatTerm(yMin * -1)}) / (1 + (x/${fmt(c)})<sup>${fmt(b)}</sup>)`;
  return { predict, r2, formula, params: { a, b, c, yMin } };
}

export function fit4PL(x: number[], y: number[]) {
  const { min: yMin, max: yMax } = minMax(y);
  const d0 = yMin;
  const delta0 = yMax - yMin;
  const b0 = 1;
  const c0 = initialEC50Guess(x, y);
  const model = (x0: number, p: number[]) => {
    const [delta, b, c, d] = p;
    const a = d + delta;
    return d + (a - d) / (1 + Math.pow(x0 / Math.max(1e-12, c), b));
  };
  const { params, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [delta0, b0, c0, d0],
    bounds: {
      lower: [1e-9, -Infinity, 1e-12, -Infinity],
      upper: [Infinity, Infinity, Infinity, Infinity],
    },
  });
  const [delta, b, c, d] = params;
  const a = d + delta;
  const formula = `y = ${fmt(d)} + (${fmt(a)}${formatTerm(d * -1)}) / (1 + (x/${fmt(c)})<sup>${fmt(b)}</sup>)`;
  const predict = (x0: number) => {
    return d + (a - d) / (1 + Math.pow(x0 / Math.max(1e-12, c), b));
  };
  return { predict, r2, formula, params: { a, b, c, d } };
}

export function fit5PL(x: number[], y: number[]) {
  const { min: yMin, max: yMax } = minMax(y);
  const d0 = yMin;
  const delta0 = yMax - yMin;
  const b0 = 1;
  const c0 = initialEC50Guess(x, y);
  const g0 = 1;
  const model = (x0: number, p: number[]) => {
    const [delta, b, c, d, g] = p;
    const a = d + delta;
    return d + (a - d) / Math.pow(1 + Math.pow(x0 / Math.max(1e-12, c), b), Math.max(1e-12, g));
  };
  const { params, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [delta0, b0, c0, d0, g0],
    bounds: {
      lower: [1e-9, -Infinity, 1e-12, -Infinity, 1e-12],
      upper: [Infinity, Infinity, Infinity, Infinity, Infinity],
    },
  });
  const [delta, b, c, d, g] = params;
  const a = d + delta;
  const formula = `y = ${fmt(d)} + (${fmt(a)}${formatTerm(d * -1)}) / (1 + (x/${fmt(c)})<sup>${fmt(b)}</sup>)<sup>${fmt(g)}</sup>`;
  const predict = (x0: number) => {
    return d + (a - d) / Math.pow(1 + Math.pow(x0 / Math.max(1e-12, c), b), Math.max(1e-12, g));
  };
  return { predict, r2, formula, params: { a, b, c, d, g } };
}

export function fitHill3P(x: number[], y: number[]) {
  const { max: yMax } = minMax(y);
  const A0 = yMax,
    B0 = 1,
    C0 = initialEC50Guess(x, y);
  const model = (x0: number, p: number[]) => {
    const [A, B, C] = p;
    const xb = Math.pow(Math.max(0, x0), Math.max(1e-12, B));
    const cb = Math.pow(Math.max(1e-12, C), Math.max(1e-12, B));
    return (A * xb) / (cb + xb);
  };
  const { params, predict, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [A0, B0, C0],
  });
  const [A, B, C] = params;
  const formula = `y = ${fmt(A)} * x<sup>${fmt(B)}</sup> / (${fmt(C)}<sup>${fmt(B)}</sup> + x<sup>${fmt(B)}</sup>)`;
  return { predict, r2, formula, params: { A, B, C } };
}

export function fitExp3P(x: number[], y: number[]) {
  const { min: yMin, max: yMax } = minMax(y);
  const a0 = yMin;
  const b0 = (yMax - yMin) / 2;
  const c0 =
    Math.log(Math.max(1e-9, (y[y.length - 1] - a0) / Math.max(1e-9, y[0] - a0))) /
    Math.max(1e-9, x[x.length - 1] - x[0]);

  const model = (x0: number, p: number[]) => p[0] + p[1] * Math.exp(p[2] * x0);
  const { params, predict, r2 } = levenbergMarquardt({
    x,
    y,
    model,
    initial: [a0, b0, Number.isFinite(c0) ? c0 : 0.001],
  });
  const [a, b, c] = params;
  const formula = `y = ${fmt(a)}${formatTerm(b)} * e<sup>(${fmt(c)} * x)</sup>`;
  return { predict, r2, formula };
}

export function buildNaturalCubicSpline(xs: number[], ys: number[]) {
  const n = xs.length - 1;
  if (n < 1) return null;
  const h = new Array(n);
  for (let i = 0; i < n; i++) h[i] = xs[i + 1] - xs[i];

  const a = new Array(n - 1).fill(0);
  const b = new Array(n - 1).fill(0);
  const c = new Array(n - 1).fill(0);
  const d = new Array(n - 1).fill(0);
  for (let i = 1; i <= n - 1; i++) {
    a[i - 1] = h[i - 1];
    b[i - 1] = 2 * (h[i - 1] + h[i]);
    c[i - 1] = h[i];
    d[i - 1] = 6 * ((ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1]);
  }
  for (let i = 1; i < n - 1; i++) {
    const w = a[i] / b[i - 1];
    b[i] = b[i] - w * c[i - 1];
    d[i] = d[i] - w * d[i - 1];
    a[i] = 0;
  }
  const m = new Array(n + 1).fill(0);
  if (n > 1) {
    const mInt = new Array(n - 1).fill(0);
    mInt[n - 2] = d[n - 2] / b[n - 2];
    for (let i = n - 3; i >= 0; i--) {
      mInt[i] = (d[i] - c[i] * mInt[i + 1]) / b[i];
    }
    for (let i = 1; i <= n - 1; i++) m[i] = mInt[i - 1];
  }

  const pieces = [];
  for (let i = 0; i < n; i++) {
    const hi = h[i];
    const ai = ys[i];
    const bi = (ys[i + 1] - ys[i]) / hi - (hi / 6) * (2 * m[i] + m[i + 1]);
    const ci = m[i] / 2;
    const di = (m[i + 1] - m[i]) / (6 * hi);
    pieces.push({ x0: xs[i], x1: xs[i + 1], a: ai, b: bi, c: ci, d: di });
  }

  function evaluate(xq: number) {
    let lo = 0,
      hi = pieces.length - 1;
    if (xq <= pieces[0].x0) {
      const p = pieces[0];
      const dx = xq - p.x0;
      return p.a + p.b * dx + p.c * dx * dx + p.d * dx * dx * dx;
    }
    if (xq >= pieces[hi].x1) {
      const p = pieces[hi];
      const dx = xq - p.x0;
      return p.a + p.b * dx + p.c * dx * dx + p.d * dx * dx * dx;
    }
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const p = pieces[mid];
      if (xq < p.x0) hi = mid - 1;
      else if (xq > p.x1) lo = mid + 1;
      else {
        const dx = xq - p.x0;
        return p.a + p.b * dx + p.c * dx * dx + p.d * dx * dx * dx;
      }
    }
    const p = pieces[0];
    const dx = xq - p.x0;
    return p.a + p.b * dx + p.c * dx * dx + p.d * dx * dx * dx;
  }

  return { pieces, evaluate };
}

export interface InverseResult {
  value: number | null;
  isExtrapolated: boolean;
  direction?: 'low' | 'high';
}

export function solvePolynomialInverse(coeffs: number[], targetY: number, xMin: number, xMax: number): InverseResult {
  const degree = coeffs.length - 1;

  if (degree === 1) {
    const [a0, a1] = coeffs;
    if (Math.abs(a1) < 1e-12) return { value: null, isExtrapolated: false };
    const result = (targetY - a0) / a1;
    const isExtrapolated = result < xMin || result > xMax;
    const direction = result < xMin ? 'low' : result > xMax ? 'high' : undefined;
    return { value: result, isExtrapolated, direction };
  }

  if (degree === 2) {
    const [a0, a1, a2] = coeffs;
    const a = a2;
    const b = a1;
    const c = a0 - targetY;
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return { value: null, isExtrapolated: false };
    const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
    const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
    let result = x1;
    if (x1 >= 0) result = x1;
    else if (x2 >= 0) result = x2;
    else result = x1;
    const isExtrapolated = result < xMin || result > xMax;
    const direction = result < xMin ? 'low' : result > xMax ? 'high' : undefined;
    return { value: result, isExtrapolated, direction };
  }

  return { value: null, isExtrapolated: false };
}

export function numericalInverse(
  predict: (x: number) => number,
  targetY: number,
  xMin: number,
  xMax: number,
  tolerance = 1e-6,
  maxIter = 100
): InverseResult {
  const yMin = predict(xMin);
  const yMax = predict(xMax);

  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
    return { value: null, isExtrapolated: false };
  }

  if (Math.abs(yMin - targetY) < tolerance) {
    return { value: xMin, isExtrapolated: false };
  }
  if (Math.abs(yMax - targetY) < tolerance) {
    return { value: xMax, isExtrapolated: false };
  }

  let low = xMin;
  let high = xMax;
  let isExtrapolated = false;
  let direction: 'low' | 'high' | undefined = undefined;

  if ((targetY < yMin && targetY < yMax) || (targetY > yMin && targetY > yMax)) {
    const range = xMax - xMin;
    const extensionFactor = 3;

    if (targetY < Math.min(yMin, yMax)) {
      isExtrapolated = true;
      direction = 'low';
      low = Math.max(0, xMin - range * extensionFactor);
      high = xMin;
    } else if (targetY > Math.max(yMin, yMax)) {
      isExtrapolated = true;
      direction = 'high';
      low = xMax;
      high = xMax + range * extensionFactor;
    }
  }

  for (let iter = 0; iter < maxIter; iter++) {
    const mid = (low + high) / 2;
    const yMid = predict(mid);

    if (!Number.isFinite(yMid)) {
      return { value: null, isExtrapolated: false };
    }

    if (Math.abs(yMid - targetY) < tolerance) {
      const result = mid;
      if (!isExtrapolated) {
        isExtrapolated = result < xMin || result > xMax;
        direction = result < xMin ? 'low' : result > xMax ? 'high' : undefined;
      }
      return { value: result, isExtrapolated, direction };
    }

    const yLow = predict(low);

    if ((yLow < targetY && yMid < targetY) || (yLow > targetY && yMid > targetY)) {
      low = mid;
    } else {
      high = mid;
    }

    if (Math.abs(high - low) < tolerance) {
      const result = (low + high) / 2;
      if (!isExtrapolated) {
        isExtrapolated = result < xMin || result > xMax;
        direction = result < xMin ? 'low' : result > xMax ? 'high' : undefined;
      }
      return { value: result, isExtrapolated, direction };
    }
  }

  const result = (low + high) / 2;
  if (!isExtrapolated) {
    isExtrapolated = result < xMin || result > xMax;
    direction = result < xMin ? 'low' : result > xMax ? 'high' : undefined;
  }
  return { value: result, isExtrapolated, direction };
}

export function inverse3PL(
  targetY: number,
  a: number,
  b: number,
  c: number,
  yMin: number,
  xMin: number,
  xMax: number
): InverseResult {
  const lowerAsymptote = yMin;
  const upperAsymptote = a;

  const minAsymptote = Math.min(lowerAsymptote, upperAsymptote);
  const maxAsymptote = Math.max(lowerAsymptote, upperAsymptote);

  const tolerance = Math.abs(maxAsymptote - minAsymptote) * 1e-6;

  if (targetY < minAsymptote - tolerance || targetY > maxAsymptote + tolerance) {
    return { value: null, isExtrapolated: false };
  }

  if (Math.abs(targetY - yMin) < 1e-12) {
    return { value: null, isExtrapolated: false };
  }

  const ratio = (a - yMin) / (targetY - yMin) - 1;

  if (ratio <= 0) {
    return { value: null, isExtrapolated: false };
  }

  const x = c * Math.pow(ratio, 1 / b);

  if (!Number.isFinite(x) || x < 0) {
    return { value: null, isExtrapolated: false };
  }

  const isExtrapolated = x < xMin || x > xMax;
  const direction = x < xMin ? 'low' : x > xMax ? 'high' : undefined;

  return { value: x, isExtrapolated, direction };
}

export function inverse4PL(
  targetY: number,
  a: number,
  b: number,
  c: number,
  d: number,
  xMin: number,
  xMax: number
): InverseResult {
  const lowerAsymptote = d;
  const upperAsymptote = a;

  const minAsymptote = Math.min(lowerAsymptote, upperAsymptote);
  const maxAsymptote = Math.max(lowerAsymptote, upperAsymptote);

  const tolerance = Math.abs(maxAsymptote - minAsymptote) * 1e-6;

  if (targetY < minAsymptote - tolerance || targetY > maxAsymptote + tolerance) {
    return { value: null, isExtrapolated: false };
  }

  if (Math.abs(targetY - d) < 1e-12) {
    return { value: null, isExtrapolated: false };
  }

  const ratio = (a - targetY) / (targetY - d);

  if (ratio <= 0) {
    return { value: null, isExtrapolated: false };
  }

  const x = c * Math.pow(ratio, 1 / b);

  if (!Number.isFinite(x) || x < 0) {
    return { value: null, isExtrapolated: false };
  }

  const isExtrapolated = x < xMin || x > xMax;
  const direction = x < xMin ? 'low' : x > xMax ? 'high' : undefined;

  return { value: x, isExtrapolated, direction };
}

export function inverse5PL(
  targetY: number,
  a: number,
  b: number,
  c: number,
  d: number,
  g: number,
  xMin: number,
  xMax: number
): InverseResult {
  const lowerAsymptote = d;
  const upperAsymptote = a;

  const minAsymptote = Math.min(lowerAsymptote, upperAsymptote);
  const maxAsymptote = Math.max(lowerAsymptote, upperAsymptote);

  const tolerance = Math.abs(maxAsymptote - minAsymptote) * 1e-6;

  if (targetY < minAsymptote - tolerance || targetY > maxAsymptote + tolerance) {
    return { value: null, isExtrapolated: false };
  }

  if (Math.abs(targetY - d) < 1e-12) {
    return { value: null, isExtrapolated: false };
  }

  const ratio = (a - d) / (targetY - d);

  if (ratio <= 0) {
    return { value: null, isExtrapolated: false };
  }

  const term1 = Math.pow(ratio, 1 / g) - 1;

  if (term1 <= 0) {
    return { value: null, isExtrapolated: false };
  }

  const x = c * Math.pow(term1, 1 / b);

  if (!Number.isFinite(x) || x < 0) {
    return { value: null, isExtrapolated: false };
  }

  const isExtrapolated = x < xMin || x > xMax;
  const direction = x < xMin ? 'low' : x > xMax ? 'high' : undefined;

  return { value: x, isExtrapolated, direction };
}

export function inverseHill3P(
  targetY: number,
  A: number,
  B: number,
  C: number,
  xMin: number,
  xMax: number
): InverseResult {
  const tolerance = Math.abs(A) * 1e-6;

  if (targetY <= 0 - tolerance || targetY >= A + tolerance) {
    return { value: null, isExtrapolated: false };
  }

  const ratio = targetY / (A - targetY);

  if (ratio <= 0) {
    return { value: null, isExtrapolated: false };
  }

  const CB = Math.pow(C, B);
  const x = Math.pow(ratio * CB, 1 / B);

  if (!Number.isFinite(x) || x < 0) {
    return { value: null, isExtrapolated: false };
  }

  const isExtrapolated = x < xMin || x > xMax;
  const direction = x < xMin ? 'low' : x > xMax ? 'high' : undefined;

  return { value: x, isExtrapolated, direction };
}
