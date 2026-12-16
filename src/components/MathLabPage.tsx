import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Film,
  Sliders,
  Compass,
  TrendingUp,
  Activity,
} from 'lucide-react';
import {
  SIMULATION_CATEGORY_LABELS,
  SimulationCategory,
  SimulationVideo,
} from '../types/math';
import { AparatPlayer } from './AparatPlayer';
import { MathFormula } from './MathText';
import { toPersianDigits } from '../utils/aparat';

interface MathLabPageProps {
  simulationVideos: SimulationVideo[];
  initialTab?: 'interactive' | 'videos';
  onLabInteract: () => void;
}

const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

export const MathLabPage: React.FC<MathLabPageProps> = ({
  simulationVideos,
  initialTab = 'interactive',
  onLabInteract,
}) => {
  const [mainTab, setMainTab] = useState<'interactive' | 'videos'>(initialTab);
  const [simTool, setSimTool] = useState<'parabola_trig' | 'unit_circle' | 'derivative'>('parabola_trig');

  // --- Simulator 1: Parabola / Trig Explorer ---
  const [funcMode, setFuncMode] = useState<'quadratic' | 'trig'>('quadratic');
  const [coefA, setCoefA] = useState(1);
  const [coefB, setCoefB] = useState(-2);
  const [coefC, setCoefC] = useState(-3);
  const [trigA, setTrigA] = useState(2);
  const [trigB, setTrigB] = useState(1);
  const [trigC, setTrigC] = useState(0);
  const [trigD, setTrigD] = useState(0);

  // --- Simulator 2: Interactive Unit Circle ---
  const [angleDeg, setAngleDeg] = useState(45);
  const [isPlayingAngle, setIsPlayingAngle] = useState(false);

  // --- Simulator 3: Tangent & Secant (Limit / Derivative) ---
  const [derivFunc, setDerivFunc] = useState<'quad' | 'cubic'>('quad');
  const [x0, setX0] = useState(1.2);
  const [hStep, setHStep] = useState(1.5);

  // --- Videos Gallery ---
  const [videoCategory, setVideoCategory] = useState<SimulationCategory | 'all'>('all');
  const [activeVideoId, setActiveVideoId] = useState<string>(simulationVideos[0]?.id || '');

  useEffect(() => {
    if (!isPlayingAngle) return;
    const timer = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 2) % 360);
    }, 50);
    return () => window.clearInterval(timer);
  }, [isPlayingAngle]);

  const filteredVideos = useMemo(() => {
    if (videoCategory === 'all') return simulationVideos;
    return simulationVideos.filter((v) => v.category === videoCategory);
  }, [simulationVideos, videoCategory]);

  const selectedVideo =
    filteredVideos.find((v) => v.id === activeVideoId) || filteredVideos[0] || null;

  // --- Helpers for Simulator 1 SVG Graph ---
  const graphWidth = 560;
  const graphHeight = 360;
  const xMin = -8;
  const xMax = 8;
  const yMin = -6;
  const yMax = 6;
  const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * graphWidth;
  const toSvgY = (y: number) => graphHeight - ((y - yMin) / (yMax - yMin)) * graphHeight;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const steps = 240;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y =
        funcMode === 'quadratic'
          ? coefA * x * x + coefB * x + coefC
          : trigA * Math.sin(trigB * x + trigC) + trigD;
      if (!Number.isFinite(y) || y < yMin - 10 || y > yMax + 10) continue;
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [funcMode, coefA, coefB, coefC, trigA, trigB, trigC, trigD]);

  const quadraticAnalysis = useMemo(() => {
    if (Math.abs(coefA) < 0.001) {
      return { isLinear: true, delta: 0, vx: 0, vy: coefC, roots: [] as number[] };
    }
    const delta = coefB * coefB - 4 * coefA * coefC;
    const vx = -coefB / (2 * coefA);
    const vy = coefA * vx * vx + coefB * vx + coefC;
    const roots: number[] = [];
    if (delta > 0.0001) {
      roots.push((-coefB - Math.sqrt(delta)) / (2 * coefA));
      roots.push((-coefB + Math.sqrt(delta)) / (2 * coefA));
    } else if (Math.abs(delta) <= 0.0001) {
      roots.push(vx);
    }
    return { isLinear: false, delta, vx, vy, roots };
  }, [coefA, coefB, coefC]);

  // --- Helpers for Simulator 2 Unit Circle ---
  const angleRad = (angleDeg * Math.PI) / 180;
  const sinVal = Math.sin(angleRad);
  const cosVal = Math.cos(angleRad);
  const tanVal = Math.abs(cosVal) < 0.001 ? null : sinVal / cosVal;
  const quadrantLabel =
    angleDeg % 90 === 0
      ? 'روی محور مختصات'
      : angleDeg < 90
        ? 'ربع اول (sin > 0 , cos > 0)'
        : angleDeg < 180
          ? 'ربع دوم (sin > 0 , cos < 0)'
          : angleDeg < 270
            ? 'ربع سوم (sin < 0 , cos < 0)'
            : 'ربع چهارم (sin < 0 , cos > 0)';

  // --- Helpers for Simulator 3 Derivative / Secant ---
  const evalD = (x: number) => (derivFunc === 'quad' ? 0.5 * x * x : 0.25 * x * x * x - x);
  const exactSlope = (x: number) => (derivFunc === 'quad' ? x : 0.75 * x * x - 1);
  const y0 = evalD(x0);
  const x1 = x0 + hStep;
  const y1 = evalD(x1);
  const secantSlope = Math.abs(hStep) < 0.001 ? exactSlope(x0) : (y1 - y0) / hStep;
  const tangentSlope = exactSlope(x0);

  const derivCurvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = -5 + (i / 200) * 10;
      const y = derivFunc === 'quad' ? 0.5 * x * x : 0.25 * x * x * x - x;
      const sx = ((x + 5) / 10) * 560;
      const sy = 360 - ((y + 4) / 10) * 360;
      if (sy >= -40 && sy <= 400) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [derivFunc]);

  const toDX = (x: number) => ((x + 5) / 10) * 560;
  const toDY = (y: number) => 360 - ((y + 4) / 10) * 360;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
            یادگیری شهودی و تجربی ریاضیات
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            آزمایشگاه و شبیه‌سازی ریاضی
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            پارامترها را تغییر دهید، تغییر زنده نمودارها و دایره مثلثاتی را مشاهده کنید و گالری
            ویدیوهای شبیه‌سازی ریاضی را تماشا کنید.
          </p>
        </div>

        {/* Main 2-part Switcher */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setMainTab('interactive')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mainTab === 'interactive'
                ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>شبیه‌سازهای تعاملی</span>
          </button>
          <button
            type="button"
            onClick={() => setMainTab('videos')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mainTab === 'videos'
                ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Film className="h-4 w-4" />
            <span>گالری فیلم‌های شبیه‌سازی</span>
          </button>
        </div>
      </div>

      {/* ==================== PART 1: INTERACTIVE VISUALIZERS ==================== */}
      {mainTab === 'interactive' && (
        <div className="space-y-6">
          {/* Tool Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSimTool('parabola_trig');
                onLabInteract();
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                simTool === 'parabola_trig'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Activity className="h-4 w-4" />
              <span>۱. رسم‌کننده سهمی و توابع مثلثاتی</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSimTool('unit_circle');
                onLabInteract();
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                simTool === 'unit_circle'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Compass className="h-4 w-4" />
              <span>۲. دایره مثلثاتی تعاملی</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSimTool('derivative');
                onLabInteract();
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                simTool === 'derivative'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>۳. کاوشگر حد و خط مماس (مشتق)</span>
            </button>
          </div>

          {/* SIMULATOR 1: QUADRATIC & TRIG FUNCTION EXPLORER */}
          {simTool === 'parabola_trig' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Stage (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                    <button
                      type="button"
                      onClick={() => setFuncMode('quadratic')}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        funcMode === 'quadratic'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      تابع درجه دوم (سهمی)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFuncMode('trig')}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        funcMode === 'trig'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      تابع مثلثاتی سینوسی
                    </button>
                  </div>

                  <div className="text-sm font-semibold text-sky-700 dark:text-sky-300">
                    {funcMode === 'quadratic' ? (
                      <MathFormula
                        latex={`f(x) = ${coefA}x^2 ${coefB >= 0 ? '+' : ''} ${coefB}x ${coefC >= 0 ? '+' : ''} ${coefC}`}
                      />
                    ) : (
                      <MathFormula
                        latex={`f(x) = ${trigA}\\sin(${trigB}x ${trigC >= 0 ? '+' : ''} ${trigC}) ${trigD >= 0 ? '+' : ''} ${trigD}`}
                      />
                    )}
                  </div>
                </div>

                {/* Live SVG Coordinate Plane */}
                <div
                  dir="ltr"
                  className="w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                >
                  <svg
                    viewBox={`0 0 ${graphWidth} ${graphHeight}`}
                    className="w-full h-auto block select-none"
                  >
                    {/* Grid lines */}
                    {Array.from({ length: 17 }, (_, i) => i - 8).map((gx) => (
                      <line
                        key={`vx-${gx}`}
                        x1={toSvgX(gx)}
                        y1={0}
                        x2={toSvgX(gx)}
                        y2={graphHeight}
                        stroke="currentColor"
                        className={
                          gx === 0
                            ? 'text-slate-400 dark:text-slate-500'
                            : 'text-slate-200 dark:text-slate-800/80'
                        }
                        strokeWidth={gx === 0 ? 1.5 : 1}
                      />
                    ))}
                    {Array.from({ length: 13 }, (_, i) => i - 6).map((gy) => (
                      <line
                        key={`hy-${gy}`}
                        x1={0}
                        y1={toSvgY(gy)}
                        x2={graphWidth}
                        y2={toSvgY(gy)}
                        stroke="currentColor"
                        className={
                          gy === 0
                            ? 'text-slate-400 dark:text-slate-500'
                            : 'text-slate-200 dark:text-slate-800/80'
                        }
                        strokeWidth={gy === 0 ? 1.5 : 1}
                      />
                    ))}

                    {/* Axis ticks */}
                    {[-6, -4, -2, 2, 4, 6].map((tx) => (
                      <text
                        key={`tx-${tx}`}
                        x={toSvgX(tx)}
                        y={toSvgY(0) + 14}
                        textAnchor="middle"
                        fontSize="10"
                        className="fill-slate-500 font-mono"
                      >
                        {tx}
                      </text>
                    ))}
                    {[-4, -2, 2, 4].map((ty) => (
                      <text
                        key={`ty-${ty}`}
                        x={toSvgX(0) - 10}
                        y={toSvgY(ty) + 4}
                        textAnchor="end"
                        fontSize="10"
                        className="fill-slate-500 font-mono"
                      >
                        {ty}
                      </text>
                    ))}

                    {/* Symmetry Axis for Quadratic */}
                    {funcMode === 'quadratic' && !quadraticAnalysis.isLinear && (
                      <line
                        x1={toSvgX(quadraticAnalysis.vx)}
                        y1={0}
                        x2={toSvgX(quadraticAnalysis.vx)}
                        y2={graphHeight}
                        stroke="#f59e0b"
                        strokeDasharray="5 5"
                        strokeWidth={1.5}
                      />
                    )}

                    {/* Midline for Trig */}
                    {funcMode === 'trig' && (
                      <line
                        x1={0}
                        y1={toSvgY(trigD)}
                        x2={graphWidth}
                        y2={toSvgY(trigD)}
                        stroke="#f59e0b"
                        strokeDasharray="5 5"
                        strokeWidth={1.5}
                      />
                    )}

                    {/* Main Curve */}
                    <path
                      d={curvePath}
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth={2.75}
                      strokeLinecap="round"
                    />

                    {/* Vertex & Roots for Quadratic */}
                    {funcMode === 'quadratic' && !quadraticAnalysis.isLinear && (
                      <>
                        <circle
                          cx={toSvgX(quadraticAnalysis.vx)}
                          cy={toSvgY(quadraticAnalysis.vy)}
                          r={5.5}
                          fill="#f59e0b"
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                        {quadraticAnalysis.roots.map((r, idx) => (
                          <circle
                            key={idx}
                            cx={toSvgX(r)}
                            cy={toSvgY(0)}
                            r={5}
                            fill="#059669"
                            stroke="#ffffff"
                            strokeWidth={2}
                          />
                        ))}
                      </>
                    )}
                  </svg>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                    <span>نمودار تابع</span>
                  </span>
                  {funcMode === 'quadratic' ? (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                        <span>رأس و محور تقارن</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                        <span>ریشه‌های حقیقی (برخورد با محور x)</span>
                      </span>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      <span>خط تعادل عمودی (y = D)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Control Deck (5 cols) */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    کنترل زنده ضرایب
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      if (funcMode === 'quadratic') {
                        setCoefA(1);
                        setCoefB(-2);
                        setCoefC(-3);
                      } else {
                        setTrigA(2);
                        setTrigB(1);
                        setTrigC(0);
                        setTrigD(0);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>بازنشانی</span>
                  </button>
                </div>

                {funcMode === 'quadratic' ? (
                  <div className="space-y-4">
                    <SliderControl
                      label="ضریب a (جهت و گشادی دهانه)"
                      value={coefA}
                      min={-3}
                      max={3}
                      step={0.5}
                      onChange={(v) => {
                        setCoefA(v);
                        onLabInteract();
                      }}
                    />
                    <SliderControl
                      label="ضریب b (جابه‌جایی محور تقارن)"
                      value={coefB}
                      min={-6}
                      max={6}
                      step={0.5}
                      onChange={(v) => {
                        setCoefB(v);
                        onLabInteract();
                      }}
                    />
                    <SliderControl
                      label="ضریب c (عرض از مبدأ)"
                      value={coefC}
                      min={-5}
                      max={5}
                      step={0.5}
                      onChange={(v) => {
                        setCoefC(v);
                        onLabInteract();
                      }}
                    />

                    {/* Live Analysis Readout */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 text-xs">
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        تحلیل لحظه‌ای سهمی:
                      </p>
                      {quadraticAnalysis.isLinear ? (
                        <p className="text-amber-700 dark:text-amber-400">
                          وقتی a = ۰ باشد، تابع خطی می‌شود و دیگر سهمی نیست!
                        </p>
                      ) : (
                        <div className="space-y-1.5 text-slate-600 dark:text-slate-300 tabular-nums">
                          <div className="flex justify-between">
                            <span>مبین دلتا (Δ):</span>
                            <span className="font-mono font-semibold" dir="ltr">
                              {quadraticAnalysis.delta.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>مختصات رأس S:</span>
                            <span className="font-mono font-semibold" dir="ltr">
                              ({quadraticAnalysis.vx.toFixed(2)}, {quadraticAnalysis.vy.toFixed(2)})
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>جهت تقعر:</span>
                            <span className="font-semibold">
                              {coefA > 0 ? 'رو به بالا (مینیمم)' : 'رو به پایین (ماکزیمم)'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>ریشه‌های حقیقی:</span>
                            <span className="font-mono font-semibold" dir="ltr">
                              {quadraticAnalysis.roots.length === 0
                                ? 'بدون ریشه حقیقی'
                                : quadraticAnalysis.roots.map((r) => r.toFixed(2)).join(' , ')}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <SliderControl
                      label="دامنه موج (A)"
                      value={trigA}
                      min={-4}
                      max={4}
                      step={0.5}
                      onChange={(v) => {
                        setTrigA(v);
                        onLabInteract();
                      }}
                    />
                    <SliderControl
                      label="فرکانس زاویه‌ای (B)"
                      value={trigB}
                      min={0.5}
                      max={3}
                      step={0.25}
                      onChange={(v) => {
                        setTrigB(v);
                        onLabInteract();
                      }}
                    />
                    <SliderControl
                      label="اختلاف فاز افقی (C)"
                      value={trigC}
                      min={-3}
                      max={3}
                      step={0.5}
                      onChange={(v) => {
                        setTrigC(v);
                        onLabInteract();
                      }}
                    />
                    <SliderControl
                      label="انتقال عمودی (D)"
                      value={trigD}
                      min={-3}
                      max={3}
                      step={0.5}
                      onChange={(v) => {
                        setTrigD(v);
                        onLabInteract();
                      }}
                    />

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      <p className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                        ویژگی‌های موج سینوسی:
                      </p>
                      <div className="flex justify-between">
                        <span>دامنه نوسان (|A|):</span>
                        <span className="font-mono font-semibold">{Math.abs(trigA).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>دوره تناوب (2π / |B|):</span>
                        <span className="font-mono font-semibold">
                          {((2 * Math.PI) / Math.abs(trigB)).toFixed(2)} rad
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>مقدار بیشینه / کمینه:</span>
                        <span className="font-mono font-semibold" dir="ltr">
                          [{(trigD - Math.abs(trigA)).toFixed(1)}, {(trigD + Math.abs(trigA)).toFixed(1)}]
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SIMULATOR 2: INTERACTIVE UNIT CIRCLE */}
          {simTool === 'unit_circle' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    دایره واحد مثلثاتی و نگاشت موج سینوسی
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayingAngle((p) => !p);
                      onLabInteract();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                  >
                    {isPlayingAngle ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{isPlayingAngle ? 'توقف چرخش' : 'چرخش خودکار زاویه'}</span>
                  </button>
                </div>

                <div
                  dir="ltr"
                  className="w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                >
                  <svg viewBox="0 0 580 280" className="w-full h-auto block select-none">
                    {/* Unit Circle center (135, 140), radius 95 */}
                    <line x1={20} y1={140} x2={250} y2={140} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
                    <line x1={135} y1={25} x2={135} y2={255} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
                    <circle cx={135} cy={140} r={95} fill="none" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth={2} />

                    {/* Cos projection (horizontal, sky) */}
                    <line
                      x1={135}
                      y1={140}
                      x2={135 + cosVal * 95}
                      y2={140}
                      stroke="#0284c7"
                      strokeWidth={3.5}
                    />
                    {/* Sin projection (vertical, rose) */}
                    <line
                      x1={135 + cosVal * 95}
                      y1={140}
                      x2={135 + cosVal * 95}
                      y2={140 - sinVal * 95}
                      stroke="#e11d48"
                      strokeWidth={3.5}
                    />
                    {/* Radius arm */}
                    <line
                      x1={135}
                      y1={140}
                      x2={135 + cosVal * 95}
                      y2={140 - sinVal * 95}
                      stroke="#0f172a"
                      className="dark:stroke-slate-100"
                      strokeWidth={2}
                    />
                    {/* Point on unit circle */}
                    <circle
                      cx={135 + cosVal * 95}
                      cy={140 - sinVal * 95}
                      r={6}
                      fill="#f59e0b"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />

                    {/* Synchronized Sine Wave on Right (x: 280..560) */}
                    <line x1={280} y1={140} x2={560} y2={140} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
                    <line x1={280} y1={35} x2={280} y2={245} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
                    <path
                      d={Array.from({ length: 121 }, (_, i) => {
                        const deg = i * 3;
                        const px = 280 + (deg / 360) * 265;
                        const py = 140 - Math.sin((deg * Math.PI) / 180) * 95;
                        return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth={2.2}
                    />
                    {/* Connecting dashed horizontal projection */}
                    <line
                      x1={135 + cosVal * 95}
                      y1={140 - sinVal * 95}
                      x2={280 + (angleDeg / 360) * 265}
                      y2={140 - sinVal * 95}
                      stroke="#f59e0b"
                      strokeDasharray="4 4"
                      strokeWidth={1.3}
                    />
                    <circle
                      cx={280 + (angleDeg / 360) * 265}
                      cy={140 - sinVal * 95}
                      r={5.5}
                      fill="#e11d48"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                    <text x={410} y={262} textAnchor="middle" fontSize="11" className="fill-slate-500 font-mono">
                      y = sin(θ) [0° .. 360°]
                    </text>
                  </svg>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                    <span>sin(θ) — تصویر عمودی</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                    <span>cos(θ) — تصویر افقی</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
                <SliderControl
                  label="زاویه θ (بر حسب درجه)"
                  value={angleDeg}
                  unit="°"
                  min={0}
                  max={360}
                  step={1}
                  onChange={(v) => {
                    setAngleDeg(v);
                    onLabInteract();
                  }}
                />

                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    انتخاب سریع زوایای معروف:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SPECIAL_ANGLES.map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => {
                          setIsPlayingAngle(false);
                          setAngleDeg(deg);
                          onLabInteract();
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-mono transition-colors ${
                          angleDeg === deg
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 text-xs tabular-nums">
                  <p className="font-bold text-slate-900 dark:text-slate-100">{quadrantLabel}</p>
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>مقدار رادیان:</span>
                    <span className="font-mono font-semibold" dir="ltr">
                      {angleRad.toFixed(3)} rad ({(angleDeg / 180).toFixed(2)}π)
                    </span>
                  </div>
                  <div className="flex justify-between text-rose-700 dark:text-rose-400 font-semibold">
                    <span>sin({angleDeg}°):</span>
                    <span className="font-mono" dir="ltr">{sinVal.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between text-sky-700 dark:text-sky-400 font-semibold">
                    <span>cos({angleDeg}°):</span>
                    <span className="font-mono" dir="ltr">{cosVal.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700 dark:text-slate-300 font-semibold">
                    <span>tan({angleDeg}°):</span>
                    <span className="font-mono" dir="ltr">
                      {tanVal === null ? 'تعریف‌نشده (∞)' : tanVal.toFixed(4)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-emerald-700 dark:text-emerald-400">
                    <span>بررسی sin²θ + cos²θ:</span>
                    <span className="font-mono font-bold">
                      {(sinVal * sinVal + cosVal * cosVal).toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SIMULATOR 3: SECANT -> TANGENT (DERIVATIVE LIMIT) */}
          {simTool === 'derivative' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                    <button
                      type="button"
                      onClick={() => setDerivFunc('quad')}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                        derivFunc === 'quad'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      f(x) = 0.5x²
                    </button>
                    <button
                      type="button"
                      onClick={() => setDerivFunc('cubic')}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                        derivFunc === 'cubic'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      f(x) = 0.25x³ - x
                    </button>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    با نزدیک کردن h به صفر، خط قاطع به خط مماس تبدیل می‌شود
                  </span>
                </div>

                <div
                  dir="ltr"
                  className="w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                >
                  <svg viewBox="0 0 560 360" className="w-full h-auto block select-none">
                    <line x1={0} y1={toDY(0)} x2={560} y2={toDY(0)} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
                    <line x1={toDX(0)} y1={0} x2={toDX(0)} y2={360} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />

                    {/* Function curve */}
                    <path d={derivCurvePath} fill="none" stroke="#0284c7" strokeWidth={2.75} />

                    {/* True Tangent line (emerald dashed) */}
                    <line
                      x1={toDX(-5)}
                      y1={toDY(y0 + tangentSlope * (-5 - x0))}
                      x2={toDX(5)}
                      y2={toDY(y0 + tangentSlope * (5 - x0))}
                      stroke="#059669"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                    />

                    {/* Secant line (amber solid) */}
                    <line
                      x1={toDX(-5)}
                      y1={toDY(y0 + secantSlope * (-5 - x0))}
                      x2={toDX(5)}
                      y2={toDY(y0 + secantSlope * (5 - x0))}
                      stroke="#f59e0b"
                      strokeWidth={2.2}
                    />

                    {/* Points P(x0, y0) and Q(x0+h, y1) */}
                    <circle cx={toDX(x0)} cy={toDY(y0)} r={5.5} fill="#059669" stroke="#fff" strokeWidth={2} />
                    <circle cx={toDX(x1)} cy={toDY(y1)} r={5.5} fill="#f59e0b" stroke="#fff" strokeWidth={2} />
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
                <SliderControl
                  label="نقطه تماس x₀"
                  value={x0}
                  min={-2.5}
                  max={2.5}
                  step={0.1}
                  onChange={(v) => {
                    setX0(v);
                    onLabInteract();
                  }}
                />
                <SliderControl
                  label="فاصله افقی h (به سمت صفر حرکت دهید)"
                  value={hStep}
                  min={0.02}
                  max={2.5}
                  step={0.02}
                  onChange={(v) => {
                    setHStep(v);
                    onLabInteract();
                  }}
                />

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5 text-xs tabular-nums">
                  <div className="flex justify-between text-amber-700 dark:text-amber-400 font-semibold">
                    <span>شیب خط قاطع (متوسط تغییر):</span>
                    <span className="font-mono" dir="ltr">{secantSlope.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span>شیب خط مماس دقیق f'(x₀):</span>
                    <span className="font-mono" dir="ltr">{tangentSlope.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span>خطای تقریب (|m_sec - f'|):</span>
                    <span className="font-mono font-bold" dir="ltr">
                      {Math.abs(secantSlope - tangentSlope).toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== PART 2: SIMULATION VIDEO GALLERY ==================== */}
      {mainTab === 'videos' && (
        <div className="space-y-6">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 w-fit">
            <button
              type="button"
              onClick={() => setVideoCategory('all')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                videoCategory === 'all'
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              همه موضوعات
            </button>
            {(Object.keys(SIMULATION_CATEGORY_LABELS) as SimulationCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setVideoCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  videoCategory === cat
                    ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {SIMULATION_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              {selectedVideo ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                  <div>
                    <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                      {SIMULATION_CATEGORY_LABELS[selectedVideo.category]} · {selectedVideo.gradeTag}{' '}
                      · {toPersianDigits(selectedVideo.durationMinutes)} دقیقه
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                      {selectedVideo.title}
                    </h2>
                  </div>

                  <AparatPlayer aparatUrl={selectedVideo.aparatUrl} title={selectedVideo.title} />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                    <p className="text-xs sm:text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {selectedVideo.description}
                    </p>
                    <div className="shrink-0 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2">
                      <MathFormula latex={selectedVideo.keyFormula} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
                  فیلم شبیه‌سازی در این دسته‌بندی موجود نیست.
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-3">
              {filteredVideos.map((vid) => {
                const active = selectedVideo?.id === vid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveVideoId(vid.id)}
                    className={`w-full rounded-2xl border p-4 text-right transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {SIMULATION_CATEGORY_LABELS[vid.category]} · {toPersianDigits(vid.durationMinutes)}{' '}
                      دقیقه
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {vid.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {vid.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (val: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <label className="font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <span className="font-mono font-bold text-sky-700 dark:text-sky-300 tabular-nums" dir="ltr">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-sky-600 cursor-pointer"
    />
  </div>
);
