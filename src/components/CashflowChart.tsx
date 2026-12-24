import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { CurrencyCode, MonthlyPoint } from '../types/finance';
import { formatMoney } from '../utils/finance';

interface CashflowChartProps {
  series: MonthlyPoint[];
  currency: CurrencyCode;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cx = (prev.x + curr.x) / 2;
    d += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

export const CashflowChart: React.FC<CashflowChartProps> = ({ series, currency }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const height = 290;
  const pad = { top: 24, right: 24, bottom: 38, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { maxVal, yTicks, histIncPts, histExpPts, foreIncPts, foreExpPts, bandPath, splitX, allX } = useMemo(() => {
    const rawMax = Math.max(
      1000,
      ...series.map((p) => Math.max(p.income, p.expense, p.bandHigh ?? 0))
    );
    const step = rawMax <= 3000 ? 500 : rawMax <= 8000 ? 1500 : 2500;
    const maxV = Math.ceil(rawMax / step) * step;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(maxV * r));

    const xFor = (i: number) =>
      series.length <= 1 ? pad.left + plotW / 2 : pad.left + (i / (series.length - 1)) * plotW;
    const yFor = (v: number) => pad.top + plotH - (v / maxV) * plotH;

    const firstForecastIdx = series.findIndex((p) => p.isForecast);
    const lastHistIdx = firstForecastIdx > 0 ? firstForecastIdx - 1 : series.length - 1;

    const xs = series.map((_, i) => xFor(i));
    const hInc = series.slice(0, lastHistIdx + 1).map((p, i) => ({ x: xFor(i), y: yFor(p.income) }));
    const hExp = series.slice(0, lastHistIdx + 1).map((p, i) => ({ x: xFor(i), y: yFor(p.expense) }));

    const fInc =
      firstForecastIdx > 0
        ? series.slice(lastHistIdx).map((p, idx) => ({
            x: xFor(lastHistIdx + idx),
            y: yFor(p.income),
          }))
        : [];
    const fExp =
      firstForecastIdx > 0
        ? series.slice(lastHistIdx).map((p, idx) => ({
            x: xFor(lastHistIdx + idx),
            y: yFor(p.expense),
          }))
        : [];

    let bPath = '';
    if (firstForecastIdx > 0) {
      const upper = series.slice(lastHistIdx).map((p, idx) => ({
        x: xFor(lastHistIdx + idx),
        y: yFor(p.isForecast ? (p.bandHigh ?? p.income) : p.income),
      }));
      const lower = [...series.slice(lastHistIdx)]
        .reverse()
        .map((p, rIdx) => {
          const idx = series.length - 1 - rIdx;
          return {
            x: xFor(idx),
            y: yFor(p.isForecast ? (p.bandLow ?? p.income) : p.income),
          };
        });
      bPath = `${upper.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} ${lower
        .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ')} Z`;
    }

    return {
      maxVal: maxV,
      yTicks: ticks,
      histIncPts: hInc,
      histExpPts: hExp,
      foreIncPts: fInc,
      foreExpPts: fExp,
      bandPath: bPath,
      splitX: xFor(lastHistIdx),
      allX: xs,
    };
  }, [series, plotW, plotH]);

  const hIncPath = buildSmoothPath(histIncPts);
  const hExpPath = buildSmoothPath(histExpPts);
  const fIncPath = buildSmoothPath(foreIncPts);
  const fExpPath = buildSmoothPath(foreExpPts);
  const hIncArea = histIncPts.length
    ? `${hIncPath} L ${histIncPts[histIncPts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${histIncPts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
    : '';
  const hExpArea = histExpPts.length
    ? `${hExpPath} L ${histExpPts[histExpPts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${histExpPts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
    : '';

  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : null;
  const activeX = hoveredIdx !== null ? allX[hoveredIdx] : 0;
  const yFor = (v: number) => pad.top + plotH - (v / maxVal) * plotH;
  const colW = series.length > 1 ? plotW / (series.length - 1) : plotW;

  return (
    <div className="fin-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Cashflow & AI Forecast
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-3 h-3" />
              +3M Forecast
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Historical income vs. expenses with linear trend + recurring cashflow projection
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded-full bg-emerald-500 inline-block" />
            <span>Income</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded-full bg-rose-500 inline-block" />
            <span>Expenses</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-cyan-400 inline-block" />
            <span>AI Projected</span>
          </div>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label="Income and expenses cashflow chart with 3-month AI forecast"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="incArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="expArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="foreZone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* Forecast zone backdrop */}
          {foreIncPts.length > 0 && (
            <>
              <rect
                x={splitX}
                y={pad.top}
                width={Math.max(0, width - pad.right - splitX)}
                height={plotH}
                fill="url(#foreZone)"
                rx="4"
              />
              <line
                x1={splitX}
                y1={pad.top}
                x2={splitX}
                y2={pad.top + plotH}
                stroke="#6366f1"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <text
                x={splitX + 8}
                y={pad.top + 13}
                className="fill-indigo-500 dark:fill-cyan-400 text-[10px] font-semibold"
              >
                AI FORECAST →
              </text>
            </>
          )}

          {/* Horizontal Grid Lines + Y Labels */}
          {yTicks.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono-num"
                >
                  {formatMoney(tick, currency, { compact: true })}
                </text>
              </g>
            );
          })}

          {/* Areas */}
          {hIncArea && <path d={hIncArea} fill="url(#incArea)" />}
          {hExpArea && <path d={hExpArea} fill="url(#expArea)" />}

          {/* AI Confidence Band */}
          {bandPath && <path d={bandPath} fill="#06b6d4" fillOpacity="0.12" />}

          {/* Historical Lines */}
          {hIncPath && (
            <path d={hIncPath} fill="none" stroke="#10b981" strokeWidth="2.6" strokeLinecap="round" />
          )}
          {hExpPath && (
            <path d={hExpPath} fill="none" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
          )}

          {/* Forecast Dashed Lines */}
          {fIncPath && (
            <path
              d={fIncPath}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.5"
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
          )}
          {fExpPath && (
            <path
              d={fExpPath}
              fill="none"
              stroke="#fb7185"
              strokeWidth="2.2"
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
          )}

          {/* Vertical Hover Guide & Active Dots */}
          {activePoint && (
            <g>
              <line
                x1={activeX}
                y1={pad.top}
                x2={activeX}
                y2={pad.top + plotH}
                className="stroke-slate-400/60 dark:stroke-slate-500/60"
                strokeWidth="1.2"
              />
              <circle
                cx={activeX}
                cy={yFor(activePoint.income)}
                r="5.5"
                fill={activePoint.isForecast ? '#06b6d4' : '#10b981'}
                className="stroke-white dark:stroke-slate-950"
                strokeWidth="2"
              />
              <circle
                cx={activeX}
                cy={yFor(activePoint.expense)}
                r="5.5"
                fill={activePoint.isForecast ? '#fb7185' : '#f43f5e'}
                className="stroke-white dark:stroke-slate-950"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X Axis Labels */}
          {series.map((p, i) => (
            <text
              key={p.key}
              x={allX[i]}
              y={height - 12}
              textAnchor="middle"
              className={`text-[11px] font-semibold transition-colors ${
                hoveredIdx === i
                  ? 'fill-indigo-600 dark:fill-cyan-300'
                  : p.isForecast
                  ? 'fill-cyan-600/80 dark:fill-cyan-400/75'
                  : 'fill-slate-500 dark:fill-slate-400'
              }`}
            >
              {p.label}
              {p.isForecast ? '*' : ''}
            </text>
          ))}

          {/* Invisible Hover Columns */}
          {series.map((p, i) => (
            <rect
              key={`hit-${p.key}`}
              x={allX[i] - colW / 2}
              y={pad.top}
              width={colW}
              height={plotH + 26}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
            />
          ))}
        </svg>

        {/* Floating Tooltip */}
        {activePoint && hoveredIdx !== null && (
          <div
            className="pointer-events-none absolute top-2 z-20 w-56 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 shadow-xl transition-all duration-100"
            style={{
              left:
                hoveredIdx > series.length * 0.6
                  ? `calc(${(activeX / width) * 100}% - 236px)`
                  : `calc(${(activeX / width) * 100}% + 12px)`,
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {activePoint.fullLabel}
              </span>
              {activePoint.isForecast && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                  AI ({activePoint.confidence}%)
                </span>
              )}
            </div>
            <div className="space-y-1 text-xs font-mono-num">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 font-sans">Income</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatMoney(activePoint.income, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 font-sans">Expenses</span>
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  {formatMoney(activePoint.expense, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1 mt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-700 dark:text-slate-200 font-sans font-semibold">Net Cashflow</span>
                <span
                  className={`font-bold ${
                    activePoint.net >= 0
                      ? 'text-indigo-600 dark:text-cyan-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatMoney(activePoint.net, currency, { signed: true })}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
