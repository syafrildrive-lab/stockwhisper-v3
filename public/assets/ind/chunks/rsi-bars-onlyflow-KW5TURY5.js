import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-bars-onlyflow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 14,
  ob: 70,
  os: 30,
  useSmooth: true,
  colorByDir: true,
  colSellMin: String(color.rgb(255, 181, 218)),
  colSellMed: String(color.rgb(255, 0, 0)),
  colSellMax: String(color.rgb(128, 0, 0)),
  colBuyMin: String(color.rgb(64, 224, 208)),
  colBuyMed: String(color.rgb(0, 128, 128)),
  colBuyMax: String(color.rgb(0, 64, 64)),
  colNeutralUp: String(color.rgb(50, 54, 69)),
  colNeutralDown: String(color.rgb(67, 73, 84)),
  useCustomCandles: true,
  candleOpacityPct: 0,
  showPane: false
};
var d = defaultInputs;
var inputConfig = [
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "len", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "ob", type: "float", title: "Overbought", defval: 70, min: 50, max: 100 },
  { id: "os", type: "float", title: "Oversold", defval: 30, min: 0, max: 50 },
  { id: "useSmooth", type: "bool", title: "Gradient mode (off = 3-step)", defval: true },
  { id: "colorByDir", type: "bool", title: "Neutral color follows bar direction", defval: true },
  { id: "colSellMin", type: "color", title: "Overbought Min", defval: d.colSellMin },
  { id: "colSellMed", type: "color", title: "Overbought Mid", defval: d.colSellMed },
  { id: "colSellMax", type: "color", title: "Overbought Max", defval: d.colSellMax },
  { id: "colBuyMin", type: "color", title: "Oversold Min", defval: d.colBuyMin },
  { id: "colBuyMed", type: "color", title: "Oversold Mid", defval: d.colBuyMed },
  { id: "colBuyMax", type: "color", title: "Oversold Max", defval: d.colBuyMax },
  { id: "colNeutralUp", type: "color", title: "Neutral Up", defval: d.colNeutralUp },
  { id: "colNeutralDown", type: "color", title: "Neutral Down", defval: d.colNeutralDown },
  { id: "useCustomCandles", type: "bool", title: "Fully color body + wicks + borders", defval: true },
  { id: "candleOpacityPct", type: "int", title: "Extra transparency (0=solid, 100=invisible)", defval: 0, min: 0, max: 100 },
  { id: "showPane", type: "bool", title: "Show RSI pane", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#2962FF", lineWidth: 1, display: "pane" }
];
var metadata = {
  title: "RSI Bars - OnlyFlow",
  shortTitle: "RSI Bars - OnlyFlow",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var clamp01 = (x) => lt(x, 0) ? 0 : gt(x, 1) ? 1 : x;
function lerpColor(c1, c2, t) {
  const tt = clamp01(t);
  const ch = (f) => Math.round(f(c1) + (f(c2) - f(c1)) * tt);
  return String(color.rgb(ch(color.r), ch(color.g), ch(color.b)));
}
function palette3(t, cMin, cMed, cMax) {
  const x = clamp01(t) * 2;
  return le(x, 1) ? lerpColor(cMin, cMed, x) : lerpColor(cMed, cMax, x - 1);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { ob, os } = cfg;
  const value = barSource(cfg.src);
  const gray70 = String(color.new(color.gray, 70));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.len);
      const s = { rsi, plot0: [], candles: [], barColors: [], steps: [rsi], vars: {}, lists: [], series: [] };
      s.lists = [s.candles, s.barColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const r = s.rsi.step(value(b));
      const obInt = ge(r, ob) ? (r - ob) / Math.max(1e-4, 100 - ob) : 0;
      const osInt = le(r, os) ? (os - r) / Math.max(1e-4, os) : 0;
      const isUp = ge(b.close, b.open);
      const baseColor = cfg.colorByDir ? isUp ? cfg.colNeutralUp : cfg.colNeutralDown : gray70;
      let finalColor = baseColor;
      if (ge(r, ob)) {
        if (cfg.useSmooth) {
          finalColor = palette3(obInt, cfg.colSellMin, cfg.colSellMed, cfg.colSellMax);
        } else {
          const step = ge(r, Math.min(100, ob + 20)) ? cfg.colSellMax : ge(r, Math.min(100, ob + 10)) ? cfg.colSellMed : ge(r, ob) ? cfg.colSellMin : null;
          finalColor = step ?? baseColor;
        }
      } else if (le(r, os)) {
        if (cfg.useSmooth) {
          finalColor = palette3(osInt, cfg.colBuyMin, cfg.colBuyMed, cfg.colBuyMax);
        } else {
          const step = le(r, Math.max(0, os - 20)) ? cfg.colBuyMax : le(r, Math.max(0, os - 10)) ? cfg.colBuyMed : le(r, os) ? cfg.colBuyMin : null;
          finalColor = step ?? baseColor;
        }
      }
      const fullCol = String(color.new(finalColor, cfg.candleOpacityPct));
      if (cfg.useCustomCandles) {
        s.candles.push({
          time: b.time,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          color: fullCol,
          wickColor: fullCol,
          borderColor: fullCol
        });
      } else {
        s.barColors.push({ time: b.time, color: fullCol });
      }
      s.plot0[i] = { time: b.time, value: cfg.showPane ? r : NaN };
    },
    result(s) {
      const lvl = (c, t) => cfg.showPane ? String(color.new(c, t)) : "transparent";
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice()
        },
        hlines: [
          { value: ob, options: { title: "OB", color: lvl(color.red, 70), linestyle: "dashed" } },
          { value: os, options: { title: "OS", color: lvl(color.teal, 70), linestyle: "dashed" } },
          { value: 50, options: { title: "Mid", color: lvl(color.gray, 80), linestyle: "dashed" } }
        ],
        plotCandles: { rsiColoredCandles: s.candles.slice() },
        barColors: s.barColors.slice()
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
var RsiBarsOnlyflow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiBarsOnlyflow,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
