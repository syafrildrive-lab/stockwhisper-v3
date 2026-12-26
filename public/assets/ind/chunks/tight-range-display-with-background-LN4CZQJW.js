// src/community/tight-range-display-with-background.ts
import { ta, math, color, str, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  atrPeriod: 5,
  tightRangePct: "10.0",
  wideRangePct: "10.0"
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "ATR Period for Dynamic Lookback", defval: 5, min: 1 },
  {
    id: "tightRangePct",
    type: "string",
    title: "Tight Range %",
    defval: "10.0",
    options: ["1.0", "1.5", "2.0", "2.5", "3.0", "4.0", "5.0", "6.0", "7.0", "8.0", "10.0", "20.0"]
  },
  {
    id: "wideRangePct",
    type: "string",
    title: "Wide Range %",
    defval: "10.0",
    options: ["8.0", "10.0", "12.0", "15.0", "20.0"]
  }
];
var plotConfig = [];
var metadata = {
  title: "Tight Range Display with Background",
  shortTitle: "Tight Range Display with Background",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x, r) => Number.isFinite(x) ? x : r;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tightRangePct = str.tonumber(cfg.tightRangePct) ?? NaN;
  const wideRangePct = str.tonumber(cfg.wideRangePct) ?? NaN;
  const blue = "#2962FF";
  const bgColors = [];
  if (n === 0) {
    return { metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay }, plots: {}, bgColors };
  }
  const first = [bars[0]];
  const atr0 = ta.atr(first, cfg.atrPeriod).toArray()[0] ?? NaN;
  const avgAtr0 = ta.sma(Series.fromArray(first, [atr0]), cfg.atrPeriod).toArray()[0] ?? NaN;
  const avgAtr = nz(avgAtr0, 1);
  const atr = nz(atr0, 0);
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  let lookback = 10;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (i >= cfg.atrPeriod) {
      lookback = Math.max(10, Math.min(50, math.round(atr / Math.max(avgAtr, 1e-4) * 20)));
    }
    const recentHigh = highestSite(b.high, lookback);
    const recentLow = lowestSite(b.low, lookback);
    const rangePct = (recentHigh - recentLow) / recentLow * 100;
    const tightRange = lt(rangePct, tightRangePct);
    const wideRange = gt(rangePct, wideRangePct);
    const rangeIntensity = rangePct / (wideRange ? wideRangePct : tightRangePct);
    const tightRangeTransp = math.round(92 - rangeIntensity * 20);
    if (tightRange)
      bgColors.push({ time: b.time, color: String(color.new(blue, tightRangeTransp)) });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    bgColors
  };
}
var TightRangeDisplay = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TightRangeDisplay,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
