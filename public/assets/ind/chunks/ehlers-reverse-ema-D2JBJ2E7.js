import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-reverse-ema.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  alpha: 0.1,
  maxbars: 500,
  showMA: true,
  maType: "SMA",
  maLength: 14,
  showSignals: false,
  signalType: "Zero Cross",
  plotArrows: true,
  alertsOn: false
};
var inputConfig = [
  { id: "alpha", type: "float", title: "Alpha", defval: 0.1, min: 0.01, max: 1, step: 0.01, group: "Main Settings" },
  { id: "maxbars", type: "int", title: "Max Bars", defval: 500, min: 10, group: "Main Settings" },
  { id: "showMA", type: "bool", title: "Show Moving Average", defval: true, group: "Moving Average" },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "VWMA"], group: "Moving Average" },
  { id: "maLength", type: "int", title: "MA Length", defval: 14, min: 1, group: "Moving Average" },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: false, group: "Signal Settings" },
  { id: "signalType", type: "string", title: "Signal Type", defval: "Zero Cross", options: ["Zero Cross", "MA Cross", "Zero & MA Cross"], group: "Signal Settings" },
  { id: "plotArrows", type: "bool", title: "Plot Arrows on Chart", defval: true, group: "Signal Settings" },
  { id: "alertsOn", type: "bool", title: "Enable Alerts", defval: false, group: "Signal Settings" }
];
var bullColor = "rgb(0, 180, 0)";
var bearColor = "rgb(255, 0, 0)";
var maColor = "rgb(255, 165, 0)";
var plotConfig = [
  { id: "plot0", title: "Reverse EMA", color: bullColor, lineWidth: 1 },
  { id: "plot1", title: "MA", color: maColor, lineWidth: 1 }
];
var metadata = {
  title: "Ehlers Reverse EMA",
  shortTitle: "Ehlers Reverse EMA",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { alpha, maLength } = cfg;
  const delta = 1 - alpha;
  const warmupPeriod = 75;
  const pows = [2, 4, 8, 16, 32, 64, 128].map((e) => Math.pow(delta, e));
  const re0 = new Array(8);
  const maStep = () => {
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, maLength), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = new WindowVwma(maLength);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = new WindowSma(maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  return {
    init() {
      const ma = maStep();
      const s = {
        ma,
        reverseEma: [],
        maValue: [],
        plot0: [],
        plot1: [],
        markers: [],
        alertCalls: [],
        steps: [ma],
        vars: { emaPrev: NaN, re1: new Array(8).fill(0) },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.reverseEma, s.maValue, s.plot0, s.plot1];
      return s;
    },
    copyVars: (v) => ({ emaPrev: v.emaPrev, re1: v.re1.slice() }),
    bar(s, i, bars) {
      const v = s.vars;
      const re1 = v.re1;
      const b = bars[i];
      const close = b.close;
      const emaPrev = v.emaPrev;
      const ema = alpha * close + delta * (isNaN(emaPrev) ? close : emaPrev);
      re0[0] = delta * ema + (isNaN(emaPrev) ? ema : emaPrev);
      for (let k = 1; k < 8; k++)
        re0[k] = pows[k - 1] * re0[k - 1] + re1[k - 1];
      for (let k = 0; k < 8; k++)
        re1[k] = re0[k];
      const re = i > warmupPeriod ? ema - alpha * re0[7] : NaN;
      s.reverseEma[i] = re;
      v.emaPrev = ema;
      const maV = s.ma.step(re, b.volume ?? NaN);
      s.maValue[i] = maV;
      const rePrev = i > 0 ? s.reverseEma[i - 1] : NaN;
      const maPrev = i > 0 ? s.maValue[i - 1] : NaN;
      let buySignal = false;
      let sellSignal = false;
      if (cfg.showSignals && i > warmupPeriod + 5) {
        if (cfg.signalType === "Zero Cross") {
          buySignal = gt(re, 0) && le(rePrev, 0);
          sellSignal = lt(re, 0) && ge(rePrev, 0);
        } else if (cfg.signalType === "MA Cross") {
          buySignal = gt(re, maV) && le(rePrev, maPrev);
          sellSignal = lt(re, maV) && ge(rePrev, maPrev);
        } else if (cfg.signalType === "Zero & MA Cross") {
          buySignal = gt(re, 0) && gt(re, maV) && (le(rePrev, 0) || le(rePrev, maPrev));
          sellSignal = lt(re, 0) && lt(re, maV) && (ge(rePrev, 0) || ge(rePrev, maPrev));
        }
      }
      const t = b.time;
      if (cfg.alertsOn) {
        if (buySignal)
          s.alertCalls.push({ time: t, message: "Ehlers Reverse EMA: Buy Signal", freq: "once_per_bar" });
        if (sellSignal)
          s.alertCalls.push({ time: t, message: "Ehlers Reverse EMA: Sell Signal", freq: "once_per_bar" });
      }
      s.plot0[i] = { time: t, value: re, color: gt(re, 0) ? bullColor : bearColor };
      s.plot1[i] = { time: t, value: cfg.showMA ? maV : NaN };
      if (buySignal && cfg.plotArrows && !isNaN(re)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: re, shape: "triangleUp", color: bullColor, size: "small" });
      }
      if (sellSignal && cfg.plotArrows && !isNaN(re)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: re, shape: "triangleDown", color: bearColor, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: String(color.new(color.gray, 0)), linestyle: "solid" } }],
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice()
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
var EhlersReverseEma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  EhlersReverseEma,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
