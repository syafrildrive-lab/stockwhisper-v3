import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-action-bands-trend-volatility.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  maType: "HMA",
  maPeriod: 200,
  trendSmoothing: 21,
  bandMethod: "Standard Deviation",
  atrPeriod: 21,
  sdPeriod: 200,
  bandSmoothing: 200,
  innerMult: 2.5,
  outerMult: 3.5
};
var inputConfig = [
  { id: "maType", type: "string", title: "Moving Average Type", defval: "HMA", options: ["SMA", "EMA", "HMA", "RMA", "WMA", "SWMA", "VWMA"] },
  { id: "maPeriod", type: "int", title: "Moving Average Period", defval: 200 },
  { id: "trendSmoothing", type: "int", title: "Trend Smoothing Period", defval: 21 },
  { id: "bandMethod", type: "string", title: "Band Method", defval: "Standard Deviation", options: ["ATR", "Standard Deviation"] },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 21 },
  { id: "sdPeriod", type: "int", title: "Standard Deviation Period", defval: 200 },
  { id: "bandSmoothing", type: "int", title: "Band Smoothing Period", defval: 200 },
  { id: "innerMult", type: "float", title: "Inner Band Multiplier", defval: 2.5, step: 0.1 },
  { id: "outerMult", type: "float", title: "Outer Band Multiplier", defval: 3.5, step: 0.1 }
];
var BULL = "#00e5ff";
var BEAR = "#ffae00";
var GREEN = "#39FF14";
var RED = "#ff0055";
var plotConfig = [
  { id: "plot0", title: "Trend Baseline", color: BULL, lineWidth: 2 },
  { id: "plot1", title: "Trend Signal", color: BULL, lineWidth: 2 },
  { id: "plot2", title: "Lower Inner Band", color: GREEN, lineWidth: 2 },
  { id: "plot3", title: "Lower Outer Band", color: GREEN, lineWidth: 2 },
  { id: "plot4", title: "Upper Inner Band", color: RED, lineWidth: 2 },
  { id: "plot5", title: "Upper Outer Band", color: RED, lineWidth: 2 },
  { id: "plot6", title: "Upper Band Midline", color: "transparent", lineWidth: 1 },
  { id: "plot7", title: "Lower Band Midline", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Price Action Bands | Trend & Volatility [RadixAlgo]",
  shortTitle: "RadixAlgo | PAB",
  overlay: true
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const MAP = cfg.maPeriod;
  const baseStep = () => {
    switch (cfg.maType) {
      case "SMA": {
        const m = taStep.sma();
        return { step: (v) => m.step(v, MAP), commit: () => m.commit() };
      }
      case "EMA":
        return taStep.ema(MAP);
      case "HMA":
        return taStep.hma(MAP);
      case "RMA":
        return taStep.rma(MAP);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, MAP), commit: () => m.commit() };
      }
      case "VWMA":
        return taStep.vwma(MAP);
      default:
        return null;
    }
  };
  const isSwma = cfg.maType === "SWMA";
  const isSd = cfg.bandMethod === "Standard Deviation";
  const outer = cfg.outerMult;
  const inner = cfg.innerMult;
  return {
    init() {
      const baseMa = baseStep();
      const sd = isSd ? taStep.stdev() : null;
      const atr = isSd ? null : taStep.atr(cfg.atrPeriod);
      const emaBase = taStep.ema(MAP);
      const bands = [0, 1, 2, 3].map(() => taStep.ema(cfg.bandSmoothing));
      const signalMa = taStep.ema(cfg.trendSmoothing);
      const signal21Ma = taStep.ema(21);
      const steps = [...baseMa ? [baseMa] : [], ...sd ? [sd] : [], ...atr ? [atr] : [], emaBase, ...bands, signalMa, signal21Ma];
      const s = {
        baseMa,
        sd,
        atr,
        emaBase,
        bands,
        signalMa,
        signal21Ma,
        vals: Array.from({ length: 6 }, () => []),
        lines: Array.from({ length: 8 }, () => []),
        trendFill: [],
        steps,
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.vals, ...s.lines, s.trendFill];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      let base;
      if (s.baseMa)
        base = s.baseMa.step(b.close, b.volume ?? NaN);
      else if (isSwma)
        base = i < 3 ? NaN : (b.close + 2 * bars[i - 1].close + 2 * bars[i - 2].close + bars[i - 3].close) / 6;
      else
        base = NaN;
      const width = s.sd ? s.sd.step(base, cfg.sdPeriod) : s.atr.step(b.high, b.low, b.close);
      const emaBase = s.emaBase.step(base);
      const highUp = s.bands[0].step(emaBase + 1 * width * outer);
      const lowUp = s.bands[1].step(emaBase + 1 * width * inner);
      const highDown = s.bands[2].step(emaBase + -1 * width * outer);
      const lowDown = s.bands[3].step(emaBase + -1 * width * inner);
      const upAvg = (lowUp + highUp) / 2;
      const downAvg = (lowDown + highDown) / 2;
      const v = s.vals;
      v[0][i] = highUp;
      v[1][i] = lowUp;
      v[2][i] = highDown;
      v[3][i] = lowDown;
      v[4][i] = upAvg;
      v[5][i] = downAvg;
      const signal = s.signalMa.step(base);
      const signal21 = s.signal21Ma.step(base);
      const trendColor = ge(base, signal) ? BULL : BEAR;
      const l = s.lines;
      l[0][i] = { time, value: base, color: trendColor };
      l[1][i] = { time, value: signal, color: trendColor };
      l[2][i] = { time, value: lowDown, color: GREEN };
      l[3][i] = { time, value: highDown, color: GREEN };
      l[4][i] = { time, value: lowUp, color: RED };
      l[5][i] = { time, value: highUp, color: RED };
      l[6][i] = { time, value: upAvg, color: "transparent" };
      l[7][i] = { time, value: downAvg, color: "transparent" };
      s.trendFill[i] = ge(base, signal21) ? "#00e5ff4f" : "#ffae0052";
    },
    result(s, bars) {
      const n = bars.length;
      const [highUp, lowUp, highDown, lowDown, upAvg, downAvg] = s.vals;
      const gradient = (top, bottom, topColor, bottomColor) => ({
        topValue: top.slice(),
        bottomValue: bottom.slice(),
        topColor: new Array(n).fill(topColor),
        bottomColor: new Array(n).fill(bottomColor)
      });
      const plots = {};
      s.lines.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          // fill(Lvl_High_Down, Lvl_Down_Avg, High_Down, math.avg(Low_Down, High_Down), #37ff1449, #37ff141a)
          {
            plot1: "plot3",
            plot2: "plot7",
            options: { title: "Lower Outer Zone" },
            gradient: gradient(highDown, downAvg, "#37ff1449", "#37ff141a")
          },
          {
            plot1: "plot2",
            plot2: "plot7",
            options: { title: "Lower Inner Zone" },
            gradient: gradient(lowDown, downAvg, "#37ff1449", "#37ff141a")
          },
          {
            plot1: "plot5",
            plot2: "plot6",
            options: { title: "Upper Outer Zone" },
            gradient: gradient(highUp, upAvg, "#ff005565", "#ff005518")
          },
          {
            plot1: "plot4",
            plot2: "plot6",
            options: { title: "Upper Inner Zone" },
            gradient: gradient(lowUp, upAvg, "#ff005565", "#ff005518")
          },
          { plot1: "plot0", plot2: "plot1", options: { title: "Trend State" }, colors: s.trendFill.slice() }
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
var PriceActionBandsTrendVolatility = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceActionBandsTrendVolatility,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
