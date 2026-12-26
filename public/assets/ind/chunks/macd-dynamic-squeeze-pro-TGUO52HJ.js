// src/community/macd-dynamic-squeeze-pro.ts
import { ta, Series, callsite, color } from "oakscriptjs";
var defaultInputs = {
  fastLen: 12,
  slowLen: 26,
  sigLen: 9,
  sqzLen: 20,
  sqzMult: 0.5,
  sqzLookback: 3,
  colMacd: "#FFFFFF",
  colSig: "#FDD835"
};
var GRP_MACD = "MACD Settings";
var GRP_SQZ = "Squeeze & Explosion Logic";
var GRP_UI = "ZynAlgo UI & Colors";
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast Length", defval: 12, group: GRP_MACD },
  { id: "slowLen", type: "int", title: "Slow Length", defval: 26, group: GRP_MACD },
  { id: "sigLen", type: "int", title: "Signal Length", defval: 9, group: GRP_MACD },
  { id: "sqzLen", type: "int", title: "Momentum Average Length", defval: 20, group: GRP_SQZ },
  { id: "sqzMult", type: "float", title: "Squeeze Compression Ratio", defval: 0.5, step: 0.1, max: 1, group: GRP_SQZ },
  { id: "sqzLookback", type: "int", title: "Squeeze Valid Lookback (Bars)", defval: 3, min: 1, group: GRP_SQZ },
  { id: "colMacd", type: "color", title: "MACD Line", defval: "#FFFFFF", group: GRP_UI },
  { id: "colSig", type: "color", title: "Signal Line", defval: "#FDD835", group: GRP_UI }
];
var C_BULL = String(color.rgb(57, 255, 20));
var C_BEAR = String(color.rgb(191, 0, 255));
var C_FALL_ABOVE = String(color.new(C_BULL, 60));
var C_FALL_BELOW = String(color.new(C_BEAR, 60));
var C_RIBBON_BULL = String(color.new(C_BULL, 85));
var C_RIBBON_BEAR = String(color.new(C_BEAR, 85));
var C_CROSS_UP = String(color.new(C_BULL, 50));
var C_CROSS_DOWN = String(color.new(C_BEAR, 50));
var plotConfig = [
  { id: "plot0", title: "Histogram", color: C_BULL, lineWidth: 2, style: "columns" },
  { id: "plot1", title: "MACD Line", color: "#FFFFFF", lineWidth: 2 },
  { id: "plot2", title: "Signal Line", color: "#FDD835", lineWidth: 1 },
  { id: "plot3", title: "Cross Up", color: C_CROSS_UP, lineWidth: 2, style: "circles" },
  { id: "plot4", title: "Cross Down", color: C_CROSS_DOWN, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "MACD Dynamic Squeeze Pro [ZynAlgo]",
  shortTitle: "MACD Squeeze [ZynAlgo]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = S(bars.map((b) => b.close));
  const fastMa = A(ta.ema(close, cfg.fastLen));
  const slowMa = A(ta.ema(close, cfg.slowLen));
  const macd = fastMa.map((f, i) => f - slowMa[i]);
  const macdS = S(macd);
  const signal = A(ta.sma(macdS, cfg.sigLen));
  const signalS = S(signal);
  const hist = macd.map((m, i) => m - signal[i]);
  const histColor = hist.map((h, i) => {
    const prev = i > 0 ? hist[i - 1] : NaN;
    if (gt(h, 0) && gt(h, prev))
      return C_BULL;
    if (gt(h, 0) && lt(h, prev))
      return C_FALL_ABOVE;
    if (lt(h, 0) && lt(h, prev))
      return C_BEAR;
    return C_FALL_BELOW;
  });
  const crossUp = A(ta.crossover(macdS, signalS));
  const crossDown = A(ta.crossunder(macdS, signalS));
  const histAbs = hist.map((h) => Math.abs(h));
  const histAvg = A(ta.sma(S(histAbs), cfg.sqzLen));
  const since = callsite.barssince();
  const bullCross = callsite.crossover();
  const bearCross = callsite.crossunder();
  const markers = [];
  for (let i = 0; i < n; i++) {
    const isSqueezed = lt(histAbs[i], histAvg[i] * cfg.sqzMult);
    const bs = since(isSqueezed);
    const wasSqueezed = !isNaN(bs) && bs <= cfg.sqzLookback;
    const bullTrend = gt(macd[i], 0) && gt(signal[i], 0);
    const bearTrend = lt(macd[i], 0) && lt(signal[i], 0);
    const bullExplosion = bullTrend && bullCross(macd[i], signal[i]) && wasSqueezed;
    const bearExplosion = bearTrend && bearCross(macd[i], signal[i]) && wasSqueezed;
    if (bullExplosion && !isNaN(bars[i].low)) {
      markers.push({ time: bars[i].time, position: "belowBar", shape: "diamond", color: C_BULL, size: "small", forceOverlay: true });
    }
    if (bearExplosion && !isNaN(bars[i].high)) {
      markers.push({ time: bars[i].time, position: "aboveBar", shape: "diamond", color: C_BEAR, size: "small", forceOverlay: true });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: hist[i], color: histColor[i] })),
      plot1: bars.map((b, i) => ({ time: b.time, value: macd[i], color: cfg.colMacd })),
      plot2: bars.map((b, i) => ({ time: b.time, value: signal[i], color: cfg.colSig })),
      // plot(ta.crossover(macd, signal) ? macd : na, 'Cross Up', style = plot.style_circles, ...)
      plot3: bars.map((b, i) => ({ time: b.time, value: crossUp[i] ? macd[i] : NaN, color: C_CROSS_UP })),
      plot4: bars.map((b, i) => ({ time: b.time, value: crossDown[i] ? macd[i] : NaN, color: C_CROSS_DOWN }))
    },
    hlines: [
      { value: 0, options: { title: "Zero Line", color: String(color.new(color.white, 50)), linestyle: "dashed" } }
    ],
    fills: [
      // fill(p_macd, p_sig, color = macd > signal ? color.new(c_bull, 85) : color.new(c_bear, 85))
      {
        plot1: "plot1",
        plot2: "plot2",
        options: { title: "Momentum Ribbon" },
        colors: macd.map((m, i) => gt(m, signal[i]) ? C_RIBBON_BULL : C_RIBBON_BEAR)
      }
    ],
    markers
  };
}
var MacdDynamicSqueezePro = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MacdDynamicSqueezePro,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
