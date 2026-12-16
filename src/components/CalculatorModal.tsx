import React, { useMemo, useState } from 'react';
import {
  X,
  Calculator,
  LineChart,
  Delete,
  Plus,
  Minus,
  RotateCcw,
} from 'lucide-react';
import { evaluateMathExpression } from '../utils/mathEval';

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PLOT_COLORS = ['#0284c7', '#e11d48', '#059669'];

export const CalculatorModal: React.FC<CalculatorModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<'scientific' | 'graphing'>('scientific');

  // Scientific calculator state
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<string>('0');
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);

  // Graphing calculator state
  const [funcs, setFuncs] = useState<string[]>(['x^2 - 2*x - 3', '2*sin(x)', '']);
  const [zoom, setZoom] = useState<number>(6); // half-range on x axis
  const [traceX, setTraceX] = useState<number | null>(null);

  const appendToken = (t: string) => {
    setExpr((prev) => prev + t);
  };

  const handleEvaluate = () => {
    if (!expr.trim()) return;
    try {
      const val = evaluateMathExpression(expr, { angleMode });
      if (!Number.isFinite(val)) {
        setResult('خطا (تعریف‌نشده)');
        return;
      }
      const formatted = Number(val.toFixed(8)).toString();
      setResult(formatted);
      setHistory((prev) => [{ expr, res: formatted }, ...prev].slice(0, 8));
    } catch {
      setResult('عبارت نامعتبر');
    }
  };

  const graphW = 520;
  const graphH = 300;
  const xMin = -zoom;
  const xMax = zoom;
  const yMin = -(zoom * graphH) / graphW;
  const yMax = (zoom * graphH) / graphW;

  const toSX = (x: number) => ((x - xMin) / (xMax - xMin)) * graphW;
  const toSY = (y: number) => graphH - ((y - yMin) / (yMax - yMin)) * graphH;

  const plottedPaths = useMemo(() => {
    return funcs.map((fn) => {
      const cleaned = fn.trim();
      if (!cleaned) return { path: '', error: false };
      let segs: string[] = [];
      let penDown = false;
      const samples = 260;
      try {
        for (let i = 0; i <= samples; i++) {
          const x = xMin + (i / samples) * (xMax - xMin);
          const y = evaluateMathExpression(cleaned, { x, angleMode: 'rad' });
          if (!Number.isFinite(y) || Math.abs(y) > (yMax - yMin) * 4) {
            penDown = false;
            continue;
          }
          const sx = toSX(x);
          const sy = toSY(y);
          segs.push(`${penDown ? 'L' : 'M'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
          penDown = true;
        }
        return { path: segs.join(' '), error: false };
      } catch {
        return { path: '', error: true };
      }
    });
  }, [funcs, xMin, xMax, yMin, yMax]);

  if (!isOpen) return null;

  const sciButtons = [
    ['sin(', 'cos(', 'tan(', 'sqrt('],
    ['ln(', 'log(', 'pi', 'e'],
    ['(', ')', '^', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', 'abs(', '='],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="ماشین‌حساب علمی و نمودارکش"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('scientific')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'scientific'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Calculator className="h-4 w-4" />
              <span>ماشین‌حساب علمی</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('graphing')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'graphing'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <LineChart className="h-4 w-4" />
              <span>نمودارکش (Graphing)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن ماشین‌حساب"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* SCIENTIFIC TAB */}
        {tab === 'scientific' && (
          <div className="p-5 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAngleMode('deg')}
                    className={`rounded-md px-2 py-0.5 font-mono font-semibold ${
                      angleMode === 'deg'
                        ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400'
                        : 'text-slate-500'
                    }`}
                  >
                    DEG
                  </button>
                  <button
                    type="button"
                    onClick={() => setAngleMode('rad')}
                    className={`rounded-md px-2 py-0.5 font-mono font-semibold ${
                      angleMode === 'rad'
                        ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400'
                        : 'text-slate-500'
                    }`}
                  >
                    RAD
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpr((p) => p.slice(0, -1))}
                    aria-label="پاک کردن آخرین کاراکتر"
                    className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    <Delete className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExpr('');
                      setResult('0');
                    }}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    AC
                  </button>
                </div>
              </div>

              <input
                type="text"
                dir="ltr"
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEvaluate();
                }}
                placeholder="مثلاً: sin(30) + sqrt(16) * 2^3"
                className="w-full bg-transparent text-left font-mono text-base text-slate-700 dark:text-slate-200 focus:outline-none"
              />
              <p className="text-left font-mono text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums" dir="ltr">
                = {result}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2" dir="ltr">
              {sciButtons.flat().map((btn) => (
                <button
                  key={btn}
                  type="button"
                  onClick={() => (btn === '=' ? handleEvaluate() : appendToken(btn))}
                  className={`rounded-xl py-2.5 text-sm font-mono font-semibold transition-colors ${
                    btn === '='
                      ? 'bg-sky-600 hover:bg-sky-700 text-white'
                      : ['+', '-', '*', '/', '^'].includes(btn)
                        ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60'
                        : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {btn}
                </button>
              ))}
            </div>

            {history.length > 0 && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  محاسبات اخیر:
                </p>
                <div className="flex flex-wrap gap-2" dir="ltr">
                  {history.map((h, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setExpr(h.expr)}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 text-xs font-mono text-slate-700 dark:text-slate-300 hover:border-sky-400"
                    >
                      {h.expr} = {h.res}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* GRAPHING TAB */}
        {tab === 'graphing' && (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" dir="ltr">
              {funcs.map((fn, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2"
                >
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: PLOT_COLORS[idx] }}
                  />
                  <span className="font-mono text-xs text-slate-400">y=</span>
                  <input
                    type="text"
                    value={fn}
                    onChange={(e) => {
                      const next = [...funcs];
                      next[idx] = e.target.value;
                      setFuncs(next);
                    }}
                    placeholder={idx === 2 ? 'مثلاً: abs(x)' : 'تابع بر حسب x'}
                    className="w-full bg-transparent font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div
              dir="ltr"
              className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            >
              <svg
                viewBox={`0 0 ${graphW} ${graphH}`}
                className="w-full h-auto block cursor-crosshair select-none"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relX = (e.clientX - rect.left) / rect.width;
                  const mathX = xMin + relX * (xMax - xMin);
                  setTraceX(mathX);
                }}
                onMouseLeave={() => setTraceX(null)}
              >
                {/* Axes */}
                <line
                  x1={0}
                  y1={toSY(0)}
                  x2={graphW}
                  y2={toSY(0)}
                  stroke="currentColor"
                  className="text-slate-400 dark:text-slate-600"
                  strokeWidth={1.5}
                />
                <line
                  x1={toSX(0)}
                  y1={0}
                  x2={toSX(0)}
                  y2={graphH}
                  stroke="currentColor"
                  className="text-slate-400 dark:text-slate-600"
                  strokeWidth={1.5}
                />

                {/* Plotted curves */}
                {plottedPaths.map((p, idx) =>
                  p.path ? (
                    <path
                      key={idx}
                      d={p.path}
                      fill="none"
                      stroke={PLOT_COLORS[idx]}
                      strokeWidth={2.4}
                    />
                  ) : null
                )}

                {/* Trace vertical line */}
                {traceX !== null && (
                  <line
                    x1={toSX(traceX)}
                    y1={0}
                    x2={toSX(traceX)}
                    y2={graphH}
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                    strokeWidth={1}
                  />
                )}
              </svg>

              {/* Zoom Controls */}
              <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 p-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(2, z - 2))}
                  aria-label="بزرگ‌نمایی"
                  className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(24, z + 2))}
                  aria-label="کوچک‌نمایی"
                  className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(6)}
                  aria-label="بازنشانی نما"
                  className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>توابع مجاز: x^2, sin(x), cos(x), tan(x), sqrt(x), abs(x), ln(x), exp(x)</span>
              {traceX !== null && (
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-300" dir="ltr">
                  x = {traceX.toFixed(2)}
                  {funcs[0]?.trim()
                    ? ` | y₁ = ${(() => {
                        try {
                          const v = evaluateMathExpression(funcs[0], { x: traceX, angleMode: 'rad' });
                          return Number.isFinite(v) ? v.toFixed(2) : '—';
                        } catch {
                          return '—';
                        }
                      })()}`
                    : ''}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
