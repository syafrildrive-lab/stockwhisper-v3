import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/erema-signals.ts
import { taStep, color, math } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  alpha: 0.1,
  maxbars: 500,
  maType: "SMA",
  maLength: 14,
  signalType: "Zero Cross",
  signalSize: "Normal",
  alertsOn: false
};
var inputConfig = [
  { id: "alpha", type: "float", title: "Alpha", defval: 0.1, min: 0.01, max: 1, step: 0.01 },
  { id: "maxbars", type: "int", title: "Max Bars", defval: 500, min: 10 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "VWMA"] },
  { id: "maLength", type: "int", title: "MA Length", defval: 14, min: 1 },
  { id: "signalType", type: "string", title: "Signal Type", defval: "Zero Cross", options: ["Zero Cross", "MA Cross", "Zero & MA Cross"] },
  { id: "signalSize", type: "string", title: "Signal Size", defval: "Normal", options: ["Small", "Normal", "Large"] },
  { id: "alertsOn", type: "bool", title: "Enable Alerts", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "EREMA Signals",
  shortTitle: "EREMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const alpha = cfg.alpha;
  const delta = 1 - alpha;
  const warmupPeriod = 75;
  const p = [2, 4, 8, 16, 32, 64, 128].map((e) => math.pow(delta, e));
  const bullColor = color.rgb(0, 180, 0);
  const bearColor = color.rgb(255, 0, 0);
  const bull = String(bullColor);
  const bear = String(bearColor);
  const bullBg = String(color.new(bullColor, 95));
  const bearBg = String(color.new(bearColor, 95));
  const maStep = () => {
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(cfg.maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, cfg.maLength), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = new WindowVwma(cfg.maLength);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = new WindowSma(cfg.maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  return {
    init() {
      const ma = maStep();
      const s = {
        ma,
        re0: new Array(8),
        reverseEma: [],
        maArr: [],
        markers: [],
        bgColors: [],
        alertCalls: [],
        steps: [ma],
        vars: { re1: new Array(8).fill(0), emaPrev: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, s.alertCalls];
      s.series = [s.reverseEma, s.maArr];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const re1 = v.re1;
      const re0 = s.re0;
      const close = b.close;
      const emaPrev = v.emaPrev;
      const ema = alpha * close + delta * (isNaN(emaPrev) ? close : emaPrev);
      re0[0] = delta * ema + (isNaN(emaPrev) ? ema : emaPrev);
      for (let k = 1; k < 8; k++)
        re0[k] = p[k - 1] * re0[k - 1] + re1[k - 1];
      for (let k = 0; k < 8; k++)
        re1[k] = re0[k];
      v.emaPrev = ema;
      const r = i > warmupPeriod ? ema - alpha * re0[7] : NaN;
      s.reverseEma[i] = r;
      const m = s.ma.step(r, b.volume ?? NaN);
      s.maArr[i] = m;
      let buySignal = false;
      let sellSignal = false;
      if (i > warmupPeriod + 5) {
        const r1 = s.reverseEma[i - 1];
        const m1 = s.maArr[i - 1];
        if (cfg.signalType === "Zero Cross") {
          buySignal = gt(r, 0) && le(r1, 0);
          sellSignal = lt(r, 0) && ge(r1, 0);
        } else if (cfg.signalType === "MA Cross") {
          buySignal = gt(r, m) && le(r1, m1);
          sellSignal = lt(r, m) && ge(r1, m1);
        } else if (cfg.signalType === "Zero & MA Cross") {
          buySignal = gt(r, 0) && gt(r, m) && (le(r1, 0) || le(r1, m1));
          sellSignal = lt(r, 0) && lt(r, m) && (ge(r1, 0) || ge(r1, m1));
        }
      }
      const t = b.time;
      if (cfg.alertsOn) {
        if (buySignal)
          s.alertCalls.push({ time: t, message: "Ehlers Reverse EMA: Buy Signal", freq: "once_per_bar" });
        if (sellSignal)
          s.alertCalls.push({ time: t, message: "Ehlers Reverse EMA: Sell Signal", freq: "once_per_bar" });
      }
      if (buySignal)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: bull, size: "normal" });
      if (sellSignal)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: bear, size: "normal" });
      if (buySignal)
        s.bgColors.push({ time: t, color: bullBg });
      else if (sellSignal)
        s.bgColors.push({ time: t, color: bearBg });
    },
    copyVars: (v) => ({ re1: v.re1.slice(), emaPrev: v.emaPrev }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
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
var EremaSignals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  EremaSignals,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
