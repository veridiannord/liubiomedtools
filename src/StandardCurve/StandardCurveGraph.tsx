import React, { useMemo, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Scatter,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  fmt,
  formatTerm,
  minMax,
  r2Score,
  polyFit,
  logitLogFit,
  fit3PL,
  fit4PL,
  fit5PL,
  fitHill3P,
  fitExp3P,
  buildNaturalCubicSpline,
  solvePolynomialInverse,
  numericalInverse,
  inverse3PL,
  inverse4PL,
  inverse5PL,
  inverseHill3P,
  InverseResult,
} from './curveFitting';

interface CellData {
  value: string;
  isColored: boolean;
  isNegative: boolean;
  isTest: boolean;
  isBlank: boolean;
}

interface StandardCurveGraphProps {
  data: Array<{ rfu: number; rfuCorrected: number; concentration: string }>;
  selectedMethod: string;
  axisScale: 'linear' | 'log2' | 'log10';
  xAxisLabel?: string;
  yAxisLabel?: string;
  onFitUpdate?: (fit: { predict: (x: number) => number; inverse: (y: number) => InverseResult; coeffs?: number[] } | null) => void;
  showSampleData?: boolean;
  sampleData?: Record<string, InverseResult>;
  cellData?: Record<string, CellData>;
  blankAverage?: number;
  showLLOQULOQ?: boolean;
}

interface DataPoint {
  x: number;
  y: number;
}

const METHODS = [
  { id: 'linear', label: 'Linear (1st order)' },
  { id: 'quadratic', label: 'Quadratic (2nd order)' },
  { id: 'cubic', label: 'Cubic (3rd order)' },
  { id: 'logitlog', label: 'Logit-log (classic ELISA)' },
  { id: 'log3p', label: 'Logistic 3-parameter' },
  { id: 'log4p', label: 'Logistic 4-parameter (4PL)' },
  { id: 'log5p', label: 'Logistic 5-parameter (5PL)' },
  { id: 'hill3p', label: 'Hill 3-parameter' },
  { id: 'exp3p', label: 'Exponential 3-parameter' },
  { id: 'spline', label: 'Cubic spline (natural)' },
];

function niceNum(range: number, round: boolean): number {
  if (!Number.isFinite(range) || range === 0) return 1;
  const exponent = Math.floor(Math.log10(Math.abs(range)));
  const fraction = Math.abs(range) / Math.pow(10, exponent);
  let niceFraction;
  if (round) {
    if (fraction < 1.5) niceFraction = 1;
    else if (fraction < 3) niceFraction = 2;
    else if (fraction < 7) niceFraction = 5;
    else niceFraction = 10;
  } else {
    if (fraction <= 1) niceFraction = 1;
    else if (fraction <= 2) niceFraction = 2;
    else if (fraction <= 5) niceFraction = 5;
    else niceFraction = 10;
  }
  return niceFraction * Math.pow(10, exponent);
}

function computeNiceAxis(xVals: number[], desiredTicks = 7) {
  const { min, max } = minMax(xVals);
  if (!(Number.isFinite(min) && Number.isFinite(max))) {
    return { min: 0, max: 1, step: 0.2, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] };
  }
  if (min === max) {
    const step = niceNum(Math.max(Math.abs(min), 1) / 5, true);
    const lo = min - 2 * step;
    const hi = min + 2 * step;
    const ticks = [];
    for (let t = lo; t <= hi + 1e-12; t += step) ticks.push(Number(t.toFixed(10)));
    return { min: lo, max: hi, step, ticks };
  }
  const rawRange = max - min;
  const niceRange = niceNum(rawRange, false);
  const step = niceNum(niceRange / (desiredTicks - 1), true);
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let t = lo; t <= hi + 1e-12; t += step) ticks.push(Number(t.toFixed(10)));
  return { min: lo, max: hi, step, ticks };
}

function computeLogAxis(xVals: number[], base: number) {
  const validVals = xVals.filter(v => v > 0);
  if (validVals.length === 0) {
    return { min: 1, max: 10, ticks: [1, 10] };
  }
  const { min, max } = minMax(validVals);

  const logMin = Math.log(min) / Math.log(base);
  const logMax = Math.log(max) / Math.log(base);

  const minPower = Math.floor(logMin);
  const maxPower = Math.ceil(logMax);

  const ticks: number[] = [];
  for (let power = minPower; power <= maxPower; power++) {
    ticks.push(Math.pow(base, power));
  }

  return {
    min: Math.pow(base, minPower),
    max: Math.pow(base, maxPower),
    ticks
  };
}

function computeNiceYAxisWithNegative(yVals: number[], desiredTicks = 7) {
  if (yVals.length === 0) {
    return { min: 0, max: 1, step: 0.2, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] };
  }

  const { min: dataMin, max: dataMax } = minMax(yVals);

  if (!(Number.isFinite(dataMin) && Number.isFinite(dataMax))) {
    return { min: 0, max: 1, step: 0.2, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] };
  }

  const hasNegative = dataMin < 0;
  const positiveVals = yVals.filter(v => v >= 0);
  const maxPositive = positiveVals.length > 0 ? Math.max(...positiveVals) : dataMax;

  if (!hasNegative) {
    return computeNiceAxis(yVals, desiredTicks);
  }

  if (maxPositive <= 0) {
    const result = computeNiceAxis(yVals, desiredTicks);
    if (!result.ticks.includes(0)) {
      result.ticks.push(0);
      result.ticks.sort((a, b) => a - b);
      result.max = 0;
    }
    return result;
  }

  const positiveRange = maxPositive;
  const niceRange = niceNum(positiveRange, false);
  const step = niceNum(niceRange / (desiredTicks - 2), true);
  const hi = Math.ceil(maxPositive / step) * step;

  const ticks: number[] = [];
  for (let t = 0; t <= hi + 1e-12; t += step) {
    ticks.push(Number(t.toFixed(10)));
  }

  const niceNegativeMin = -niceNum(Math.abs(dataMin), true);

  return {
    min: niceNegativeMin,
    max: hi,
    step,
    ticks
  };
}

function convertFormulaToPlainText(htmlFormula: string): string {
  if (!htmlFormula) return '';

  return htmlFormula
    .replace(/&minus;/g, '-')
    .replace(/<sup>([^<]+)<\/sup>/g, '^($1)')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    return (
      <div className="bg-white border border-gray-300 rounded shadow-lg p-2">
        <p className="text-sm text-gray-700">
          <strong>x:</strong> {fmt(data.x)}
        </p>
        <p className="text-sm text-gray-700">
          <strong>y:</strong> {fmt(data.y)}
        </p>
      </div>
    );
  }
  return null;
};

const StandardCurveGraph = React.memo(function StandardCurveGraph({ data, selectedMethod, axisScale, xAxisLabel, yAxisLabel, onFitUpdate, showSampleData = false, sampleData = {}, cellData = {}, blankAverage = 0, showLLOQULOQ = false }: StandardCurveGraphProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [isCopied, setIsCopied] = useState(false);

  const points = useMemo(() => {
    const validPoints: DataPoint[] = [];
    data.forEach((row) => {
      const concentration = parseFloat(row.concentration);
      if (Number.isFinite(row.rfuCorrected) && Number.isFinite(concentration)) {
        validPoints.push({ x: concentration, y: row.rfuCorrected });
      }
    });
    validPoints.sort((a, b) => a.x - b.x);
    return validPoints;
  }, [data]);

  const samplePoints = useMemo(() => {
    if (!showSampleData) return [];

    const validSamplePoints: DataPoint[] = [];
    Object.entries(cellData).forEach(([cellKey, cell]) => {
      if (cell.isColored && cell.isTest && cell.value) {
        const sampleRFU = parseFloat(cell.value);
        if (!isNaN(sampleRFU) && isFinite(sampleRFU)) {
          const rfuCorrected = sampleRFU - blankAverage;
          const computedConc = sampleData[cellKey];
          if (computedConc?.value !== null && computedConc?.value !== undefined && Number.isFinite(computedConc.value)) {
            validSamplePoints.push({ x: computedConc.value, y: rfuCorrected });
          }
        }
      }
    });
    return validSamplePoints;
  }, [showSampleData, cellData, sampleData, blankAverage]);

  const xValsStable = useMemo(() => points.map((p) => p.x), [points]);
  const yValsStable = useMemo(() => points.map((p) => p.y), [points]);

  const hasNonPositiveConcentrations = useMemo(() => {
    return xValsStable.some(x => x <= 0);
  }, [xValsStable]);

  const { min: yMin, max: yMax } = useMemo(() => minMax(yValsStable), [yValsStable]);

  const lloqValue = useMemo(() => {
    if (yValsStable.length === 0) return null;
    return Math.min(...yValsStable);
  }, [yValsStable]);

  const uloqValue = useMemo(() => {
    if (yValsStable.length === 0) return null;
    return Math.max(...yValsStable);
  }, [yValsStable]);

  const xAxis = useMemo(() => {
    let allXVals = [...xValsStable];
    if (showSampleData && samplePoints.length > 0) {
      allXVals = [...allXVals, ...samplePoints.map(p => p.x)];
    }

    if (axisScale === 'log10') {
      return computeLogAxis(allXVals, 10);
    } else if (axisScale === 'log2') {
      return computeLogAxis(allXVals, 2);
    } else {
      return computeNiceAxis(allXVals, 7);
    }
  }, [xValsStable, axisScale, showSampleData, samplePoints]);

  const yAxis = useMemo(() => {
    let allYVals = [...yValsStable];
    if (showSampleData && samplePoints.length > 0) {
      allYVals = [...allYVals, ...samplePoints.map(p => p.y)];
    }
    return computeNiceYAxisWithNegative(allYVals, 7);
  }, [yValsStable, showSampleData, samplePoints]);

  const yAxisLabelOffset = useMemo(() => {
    const highestTick = Math.max(...yAxis.ticks);
    if (highestTick < 200) {
      return -20;
    } else if (highestTick < 2000) {
      return -25;
    } else if (highestTick < 20000) {
      return -30;
    } else {
      return -35;
    }
  }, [yAxis.ticks]);

  const leftMargin = useMemo(() => {
    const highestTick = Math.max(...yAxis.ticks);
    if (highestTick < 200) {
      return 10;
    } else if (highestTick < 2000) {
      return 15;
    } else if (highestTick < 20000) {
      return 20;
    } else {
      return 25;
    }
  }, [yAxis.ticks]);

  const fit = useMemo(() => {
    if (points.length < 2) return null;

    const x = xValsStable;
    const y = yValsStable;

    try {
      switch (selectedMethod) {
        case 'linear': {
          const { coeffs, predict, r2 } = polyFit(x, y, 1);
          const [a0, a1] = coeffs;
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => solvePolynomialInverse(coeffs, targetY, xMinVal, xMaxVal);
          return {
            predict,
            inverse,
            coeffs,
            r2,
            formula: `y = ${formatTerm(a0, true)}${formatTerm(a1)} * x`,
          };
        }
        case 'quadratic': {
          const { coeffs, predict, r2 } = polyFit(x, y, 2);
          const [b0, b1, b2] = coeffs;
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => solvePolynomialInverse(coeffs, targetY, xMinVal, xMaxVal);
          return {
            predict,
            inverse,
            coeffs,
            r2,
            formula: `y = ${formatTerm(b0, true)}${formatTerm(b1)} * x${formatTerm(b2)} * x<sup>2</sup>`,
          };
        }
        case 'cubic': {
          const { coeffs, predict, r2 } = polyFit(x, y, 3);
          const [c0, c1, c2, c3] = coeffs;
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => numericalInverse(predict, targetY, xMinVal, xMaxVal);
          return {
            predict,
            inverse,
            coeffs,
            r2,
            formula: `y = ${formatTerm(c0, true)}${formatTerm(c1)} * x${formatTerm(c2)} * x<sup>2</sup>${formatTerm(c3)} * x<sup>3</sup>`,
          };
        }
        case 'logitlog': {
          const result = logitLogFit(x, y, yMin, yMax);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => numericalInverse(result.predict, targetY, xMinVal, xMaxVal);
          return {
            predict: result.predict,
            inverse,
            r2: result.r2,
            formula: result.warn
              ? `Logit-log not applicable: ${result.warn}`
              : result.formula,
          };
        }
        case 'log3p': {
          const result = fit3PL(x, y);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => inverse3PL(
            targetY,
            result.params.a,
            result.params.b,
            result.params.c,
            result.params.yMin,
            xMinVal,
            xMaxVal
          );
          return { ...result, inverse };
        }
        case 'log4p': {
          const result = fit4PL(x, y);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => inverse4PL(
            targetY,
            result.params.a,
            result.params.b,
            result.params.c,
            result.params.d,
            xMinVal,
            xMaxVal
          );
          return { ...result, inverse };
        }
        case 'log5p': {
          const result = fit5PL(x, y);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => inverse5PL(
            targetY,
            result.params.a,
            result.params.b,
            result.params.c,
            result.params.d,
            result.params.g,
            xMinVal,
            xMaxVal
          );
          return { ...result, inverse };
        }
        case 'hill3p': {
          const result = fitHill3P(x, y);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => inverseHill3P(
            targetY,
            result.params.A,
            result.params.B,
            result.params.C,
            xMinVal,
            xMaxVal
          );
          return { ...result, inverse };
        }
        case 'exp3p': {
          const result = fitExp3P(x, y);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => numericalInverse(result.predict, targetY, xMinVal, xMaxVal);
          return { ...result, inverse };
        }
        case 'spline': {
          const xs = x.slice();
          const ys = y.slice();
          const spline = buildNaturalCubicSpline(xs, ys);
          if (!spline) return null;
          const predict = (x0: number) => spline.evaluate(x0);
          const yhat = x.map(predict);
          const r2 = r2Score(y, yhat);
          const xMinVal = Math.min(...x);
          const xMaxVal = Math.max(...x);
          const inverse = (targetY: number) => numericalInverse(predict, targetY, xMinVal, xMaxVal);
          return {
            predict,
            inverse,
            r2,
            formula: `Natural cubic spline (piecewise)`,
          };
        }
        default:
          return null;
      }
    } catch (error) {
      console.error('Error fitting curve:', error);
      return null;
    }
  }, [selectedMethod, xValsStable, yValsStable, yMin, yMax, points.length]);

  const curveData = useMemo(() => {
    if (!fit || points.length < 2) return [];
    const N = 200;
    const out = [];
    const lo = xAxis.min;
    const hi = xAxis.max;
    const step = (hi - lo) / (N - 1);
    for (let i = 0; i < N; i++) {
      const xx = lo + i * step;
      const yy = fit.predict(xx);
      if (Number.isFinite(yy)) {
        out.push({ x: xx, y: yy });
      }
    }
    return out;
  }, [fit, points.length, xAxis.min, xAxis.max]);

  React.useEffect(() => {
    if (onFitUpdate) {
      onFitUpdate(fit);
    }
  }, [fit, onFitUpdate]);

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
      link.download = 'standard_curve_graph.png';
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

  if (points.length < 2) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-2">Standard Curve</h3>
        <p className="text-sm text-gray-500">
          Enter at least 2 concentration values to generate a curve
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold text-gray-700">Standard Curve Graph</h3>
        <button
          onClick={exportAsPNG}
          className="px-2 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
          title="Export Standard Curve as PNG"
        >
          Export PNG
        </button>
      </div>
      <div className="mb-3 p-3 bg-gray-50 rounded border border-gray-200">
        <div className="text-sm mb-1">
          <strong>Method:</strong> {METHODS.find((m) => m.id === selectedMethod)?.label}
        </div>
        <div className="text-sm mb-1">
          <strong>R²</strong> = {fit && Number.isFinite(fit.r2) ? fmt(fit.r2, 5) : 'N/A'}
        </div>
        <div className="text-sm break-words flex items-center justify-between gap-2">
          <div>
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
        {(axisScale === 'log10' || axisScale === 'log2') && hasNonPositiveConcentrations && (
          <div className="text-sm mt-2 p-2 bg-yellow-50 border border-yellow-300 rounded text-yellow-800">
            <strong>Warning:</strong> Some concentration values are zero or negative and cannot be displayed on a logarithmic scale.
          </div>
        )}
      </div>
      <div
        ref={chartContainerRef}
        style={{ height: 400, overflow: 'visible' }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={curveData} margin={{ top: 25, right: 30, bottom: 20, left: leftMargin }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="x"
              type="number"
              scale={axisScale === 'linear' ? 'linear' : 'log'}
              domain={[xAxis.min, xAxis.max]}
              ticks={xAxis.ticks}
              allowDataOverflow={false}
              label={{
                value: xAxisLabel || 'Concentration (x)',
                position: 'insideBottom',
                offset: -15,
                fontWeight: 600
              }}
            />
            <YAxis
              dataKey="y"
              type="number"
              domain={[yAxis.min, yAxis.max]}
              ticks={yAxis.ticks}
              allowDataOverflow={false}
              label={{ value: yAxisLabel || 'Signal (y)', angle: -90, position: 'center', dx: yAxisLabelOffset, fontWeight: 600 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: '25px' }} />
            <Line
              name="Fitted Curve"
              dataKey="y"
              stroke="#002FA7"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Scatter
              name="Standards"
              data={points}
              fill="#002FA7"
              dataKey="y"
              shape="circle"
              line={false}
            />
            {showSampleData && samplePoints.length > 0 && (
              <Scatter
                name="Samples"
                data={samplePoints}
                fill="#86efac"
                dataKey="y"
                shape="triangle"
                line={false}
              />
            )}
            {showLLOQULOQ && lloqValue !== null && (
              <ReferenceLine
                y={lloqValue}
                stroke="#002FA7"
                strokeDasharray="5 5"
                strokeWidth={2}
                label={{ value: 'LLOQ', position: 'insideBottomRight', fill: '#002FA7', fontWeight: 600, dy: -10 }}
              />
            )}
            {showLLOQULOQ && uloqValue !== null && (
              <ReferenceLine
                y={uloqValue}
                stroke="#002FA7"
                strokeDasharray="5 5"
                strokeWidth={2}
                label={{ value: 'ULOQ', position: 'insideTopLeft', fill: '#002FA7', fontWeight: 600, dy: 10 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

export default StandardCurveGraph;
