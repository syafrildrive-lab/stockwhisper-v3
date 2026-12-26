import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-adaptive-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Adaptive RSI", color: "#9E9E9E", lineWidth: 1 },
  // plot(50, color = na, editable = false, display = display.none): base of the extreme zone fills
  { id: "plot1", title: "Midline Plot", color: "transparent", lineWidth: 1, display: "none" }
];
var OB_LEVEL = 65;
var OS_LEVEL = 35;
var MID_COLOR = String(color.new("#787B86", 50));
var ZONE_FILL = color.rgb(158, 158, 158, 90);
var hlineConfig = [
  { id: "hline_mid", price: 50, title: "Midline", color: MID_COLOR, linestyle: "dashed" },
  { id: "hline_upper", price: OB_LEVEL, title: "Overbought", color: "#787B86", linestyle: "dashed" },
  { id: "hline_lower", price: OS_LEVEL, title: "Oversold", color: "#787B86", linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_zone", plot1: "hline_upper", plot2: "hline_lower", color: ZONE_FILL, title: "Zone Fill" }
];
var metadata = {
  title: "Ehlers Adaptive RSI (Auto)",
  shortTitle: "Ehlers Adaptive RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const green0 = String(color.new(color.green, 0));
  const green100 = String(color.new(color.green, 100));
  const red0 = String(color.new(color.red, 0));
  const red100 = String(color.new(color.red, 100));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        atr: taStep.atr(1),
        priceScale: new WindowSma(20),
        instPeriod: taStep.ema(50),
        periodVal: taStep.ema(10),
        plot0: [],
        plot1: [],
        steps: [],
        vars: { avgGain: NaN, avgLoss: NaN, prev: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.priceScale, s.instPeriod, s.periodVal];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = value(b);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const priceScale = s.priceScale.step(b.close);
      const relativeAtr = gt(priceScale, 0) ? atrValue / priceScale : 0;
      const instArg = 0.33 * (360 / (Math.abs(relativeAtr) * 100 + 1e-5));
      const instPeriod = s.instPeriod.step(instArg);
      const periodVal = s.periodVal.step(instPeriod);
      const len = Math.max(3, Math.min(30, Math.round(periodVal / 2)));
      const prev = v.prev;
      v.prev = src;
      const gain = Math.max(0, src - prev);
      const loss = Math.max(0, prev - src);
      v.avgGain = isNaN(v.avgGain) ? gain : (v.avgGain * (len - 1) + gain) / len;
      v.avgLoss = isNaN(v.avgLoss) ? loss : (v.avgLoss * (len - 1) + loss) / len;
      const rs = eq(v.avgLoss, 0) ? 100 : v.avgGain / v.avgLoss;
      const r = eq(v.avgLoss, 0) ? 100 : 100 - 100 / (1 + rs);
      s.plot0[i] = { time: b.time, value: Number.isFinite(r) ? r : NaN };
      s.plot1[i] = { time: b.time, value: 50 };
    },
    result(s, bars) {
      const n = bars.length;
      const fillArr = (x) => new Array(n).fill(x);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 50, options: { title: "Midline", color: MID_COLOR, linestyle: "dashed" } },
          { value: OB_LEVEL, options: { title: "Overbought", color: "#787B86", linestyle: "dashed" } },
          { value: OS_LEVEL, options: { title: "Oversold", color: "#787B86", linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_upper", plot2: "hline_lower", options: { title: "Zone Fill" }, colors: fillArr(ZONE_FILL) },
          // fill(rsiPlot, midLinePlot, 100, obLevel, top_color = color.new(color.green, 0),
          //      bottom_color = color.new(color.green, 100))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Overbought Fill" },
            gradient: {
              topValue: fillArr(100),
              bottomValue: fillArr(OB_LEVEL),
              topColor: fillArr(green0),
              bottomColor: fillArr(green100)
            }
          },
          // fill(rsiPlot, midLinePlot, osLevel, 0, top_color = color.new(color.red, 100), bottom_color = color.new(color.red, 0))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Oversold Fill" },
            gradient: {
              topValue: fillArr(OS_LEVEL),
              bottomValue: fillArr(0),
              topColor: fillArr(red100),
              bottomColor: fillArr(red0)
            }
          }
        ]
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
var EhlersAdaptiveRsi = {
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
  EhlersAdaptiveRsi,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
