import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-with-crossings-and-above-below-zero.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  src: "close",
  signalLength: 9,
  smaSource: false,
  smaSignal: false,
  adxLen: 14,
  diLen: 14,
  rsiLen: 14,
  rsiSrc: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50 },
  { id: "smaSource", type: "bool", title: "Simple MA(Oscillator)", defval: false },
  { id: "smaSignal", type: "bool", title: "Simple MA(Signal Line)", defval: false },
  { id: "adxLen", type: "int", title: "ADX Smoothing", defval: 14 },
  { id: "diLen", type: "int", title: "DI Length", defval: 14 },
  { id: "rsiLen", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "rsiSrc", type: "source", title: "Source", defval: "close" }
];
var COL_GROW_ABOVE = "#26A69A";
var COL_GROW_BELOW = "#FFCDD2";
var COL_FALL_ABOVE = "#B2DFDB";
var COL_FALL_BELOW = "#EF5350";
var DERIV_COLOR = String(color.new("#ffff00", 50));
var RSI_COLOR = String(color.new(color.yellow, 0));
var RED = String(color.new(color.red, 0));
var GREEN = String(color.new(color.green, 0));
var BAND_COLOR = "#C0C0C0";
var BAND_FILL = String(color.new("#9915FF", 90));
var BG_75 = String(color.rgb(255, 235, 59, 60));
var BG_50 = String(color.rgb(255, 153, 0, 50));
var BG_25 = String(color.rgb(255, 82, 82, 80));
var BG_12 = String(color.rgb(33, 150, 243, 80));
var BG_LOW = String(color.rgb(33, 150, 243, 100));
var plotConfig = [
  { id: "plot0", title: "ADX", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Histogram", color: COL_GROW_ABOVE, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "MACD", color: "#00f0ff", lineWidth: 1 },
  { id: "plot3", title: "Signal", color: "#ff6a00", lineWidth: 1 },
  { id: "plot4", title: "MACD Derivative", color: DERIV_COLOR, lineWidth: 1 },
  { id: "plot5", title: "RSI", color: RSI_COLOR, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 0.7, title: "Upper Band", color: BAND_COLOR, linestyle: "dashed" },
  { id: "hline_lower", price: 0.3, title: "Lower Band", color: BAND_COLOR, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_bands", plot1: "hline_upper", plot2: "hline_lower", color: BAND_FILL, title: "Background" }
];
var metadata = {
  title: "MACD With Crossings and Above Below Zero",
  shortTitle: "MACD Xs & 0",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var fin = (x) => Number.isFinite(x) ? x : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcOf = barSource(cfg.src);
  const rsiSrcOf = barSource(cfg.rsiSrc);
  const ma = (sma, length) => {
    return sma ? new WindowSma(length) : taStep.ema(length);
  };
  const adxLen = cfg.adxLen;
  return {
    fullRunReason: () => isBarSource(cfg.src) && isBarSource(cfg.rsiSrc) ? null : "source of another study",
    init() {
      const s = {
        fast: ma(cfg.smaSource, cfg.fastLength),
        slow: ma(cfg.smaSource, cfg.slowLength),
        signal: ma(cfg.smaSignal, cfg.signalLength),
        tr: taStep.tr(),
        truerange: taStep.rma(adxLen),
        rmaPlus: taStep.rma(adxLen),
        rmaMinus: taStep.rma(adxLen),
        rmaDx: taStep.rma(adxLen),
        rsiUp: taStep.rma(cfg.rsiLen),
        rsiDown: taStep.rma(cfg.rsiLen),
        xover: taStep.crossover(),
        xunder: taStep.crossunder(),
        plots: Array.from({ length: 6 }, () => []),
        bgColors: [],
        markers: [],
        steps: [],
        vars: { prevHigh: NaN, prevLow: NaN, prevMacd: NaN, prevHist: NaN, prevRsiSrc: NaN, plus: NaN, minus: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.fast,
        s.slow,
        s.signal,
        s.tr,
        s.truerange,
        s.rmaPlus,
        s.rmaMinus,
        s.rmaDx,
        s.rsiUp,
        s.rsiDown,
        s.xover,
        s.xunder
      ];
      s.lists = [s.bgColors, s.markers];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const time = b.time;
      const sv = srcOf(b);
      const macd = s.fast.step(sv) - s.slow.step(sv);
      const signal = s.signal.step(macd);
      const hist = macd - signal;
      const up = i > 0 ? b.high - v.prevHigh : NaN;
      const down = i > 0 ? -(b.low - v.prevLow) : NaN;
      v.prevHigh = b.high;
      v.prevLow = b.low;
      const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
      const truerange = s.truerange.step(s.tr.step(b.high, b.low, b.close));
      const rmaPlus = s.rmaPlus.step(plusDM);
      const rmaMinus = s.rmaMinus.step(minusDM);
      const p = 100 * rmaPlus / truerange;
      const m = 100 * rmaMinus / truerange;
      if (!isNaN(p))
        v.plus = p;
      if (!isNaN(m))
        v.minus = m;
      const plus = v.plus;
      const minus = v.minus;
      const sum = plus + minus;
      const dx = Math.abs(plus - minus) / (eq(sum, 0) ? 1 : sum);
      const sig = 100 * s.rmaDx.step(dx);
      const rs = rsiSrcOf(b);
      const chg = i > 0 ? rs - v.prevRsiSrc : NaN;
      v.prevRsiSrc = rs;
      const u = s.rsiUp.step(Math.max(chg, 0));
      const d = s.rsiDown.step(-Math.min(chg, 0));
      const rsi = (eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d)) / 100;
      const over = s.xover.step(signal, macd);
      const under = s.xunder.step(signal, macd);
      const plots = s.plots;
      plots[0][i] = { time, value: fin(sig) };
      const grow = i > 0 && lt(v.prevHist, hist);
      v.prevHist = hist;
      const c = ge(hist, 0) ? grow ? COL_GROW_ABOVE : COL_FALL_ABOVE : grow ? COL_GROW_BELOW : COL_FALL_BELOW;
      plots[1][i] = { time, value: fin(hist), color: c };
      plots[2][i] = { time, value: fin(macd), color: le(macd, 0) ? "#00477d" : "#00f0ff" };
      plots[3][i] = { time, value: fin(signal), color: le(signal, 0) ? "#ff2600" : "#ff6a00" };
      plots[4][i] = { time, value: fin(i > 0 ? macd - v.prevMacd : NaN), color: DERIV_COLOR };
      v.prevMacd = macd;
      plots[5][i] = { time, value: fin(rsi), color: RSI_COLOR };
      const bg = ge(sig, 75) ? BG_75 : ge(sig, 50) ? BG_50 : ge(sig, 25) ? BG_25 : ge(sig, 12.5) ? BG_12 : lt(sig, 12.5) ? BG_LOW : null;
      if (bg)
        s.bgColors.push({ time, color: bg });
      const markers = s.markers;
      if (gt(macd, 0) && over)
        markers.push({ time, id: "shape0", position: "top", shape: "triangleDown", color: RED, size: "tiny" });
      if (lt(macd, 0) && under)
        markers.push({ time, id: "shape1", position: "bottom", shape: "triangleUp", color: GREEN, size: "tiny" });
      if (ge(macd, 0) && under)
        markers.push({ time, id: "shape2", position: "bottom", shape: "triangleUp", color: GREEN, size: "small" });
      if (le(macd, 0) && over)
        markers.push({ time, id: "shape3", position: "top", shape: "triangleDown", color: RED, size: "small" });
      if (gt(plus, minus))
        markers.push({ time, id: "shape4", position: "bottom", shape: "arrowUp", color: GREEN, size: "auto" });
      if (lt(plus, minus))
        markers.push({ time, id: "shape5", position: "top", shape: "arrowDown", color: RED, size: "auto" });
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2, plot3, plot4, plot5] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5 },
        hlines: [
          { value: 0.7, options: { title: "Upper Band", color: BAND_COLOR, linestyle: "dashed" } },
          { value: 0.3, options: { title: "Lower Band", color: BAND_COLOR, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_upper", plot2: "hline_lower", options: { title: "Background" }, colors: new Array(n).fill(BAND_FILL) }
        ],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var MacdWithCrossingsAndAboveBelowZero = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  MacdWithCrossingsAndAboveBelowZero,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
