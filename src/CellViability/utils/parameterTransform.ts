function logistic(u: number): number {
  return 1 / (1 + Math.exp(-u));
}

function logit(p: number): number {
  return Math.log(p / (1 - p));
}

function mapToRange(u: number, lo: number, hi: number): number {
  const t = logistic(u);
  return lo + (hi - lo) * t;
}

function invMapToRange(v: number, lo: number, hi: number): number {
  const t = (v - lo) / (hi - lo);
  return logit(Math.max(1e-10, Math.min(1 - 1e-10, t)));
}

interface ParameterBounds {
  lo: number;
  hi: number;
}

export { logistic, logit, mapToRange, invMapToRange, ParameterBounds };
