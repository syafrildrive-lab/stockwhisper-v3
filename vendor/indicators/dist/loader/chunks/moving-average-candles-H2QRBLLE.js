import {
  WindowSma,
  WindowSum,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-average-candles.ts
import { taStep, math, color } from "oakscriptjs";
var defaultInputs = {
  maType: "SMA",
  maLength: 14
};
var inputConfig = [
  {
    id: "maType",
    type: "string",
    title: "MA Type",
    defval: "SMA",
    options: ["SMA", "EMA", "RMA", "WMA", "VWMA", "HMA", "T3", "DEMA", "TEMA", "KAMA", "ZLEMA", "McGinley", "EPMA"]
  },
  { id: "maLength", type: "int", title: "MA Length", defval: 14, min: 1, max: 1e3 }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "maCandles", title: "MA Candles" }
];
var metadata = {
  title: "Moving Average Candles",
  shortTitle: "MA Candles",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.maLength;
  const emaChain = (count) => Array.from({ length: count }, () => taStep.ema(len));
  const makeMa = (p) => {
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(len);
        return { steps: [m], step: (_s, _i, v) => m.step(v) };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { steps: [m], step: (_s, _i, v) => m.step(v) };
      }
      case "WMA": {
        const m = taStep.wma();
        return { steps: [m], step: (_s, _i, v) => m.step(v, len) };
      }
      case "VWMA": {
        const m = new WindowVwma(len);
        return { steps: [m], step: (_s, _i, v, vol) => m.step(v, vol) };
      }
      case "HMA": {
        const m = taStep.hma(len);
        return { steps: [m], step: (_s, _i, v) => m.step(v) };
      }
      case "T3": {
        const [m1, m2, m3, m4, m5, m6] = emaChain(6);
        const b = 0.7;
        const c1 = -b * b * b;
        const c2 = 3 * b * b + 3 * b * b * b;
        const c3 = -6 * b * b - 3 * b - 3 * b * b * b;
        const c4 = 1 + 3 * b + b * b * b + 3 * b * b;
        return {
          steps: [m1, m2, m3, m4, m5, m6],
          step: (_s, _i, v) => {
            const xe1 = m1.step(v);
            const xe2 = m2.step(xe1);
            const xe3 = m3.step(xe2);
            const xe4 = m4.step(xe3);
            const xe5 = m5.step(xe4);
            const xe6 = m6.step(xe5);
            return c1 * xe6 + c2 * xe5 + c3 * xe4 + c4 * xe3;
          }
        };
      }
      case "DEMA": {
        const [m1, m2] = emaChain(2);
        return {
          steps: [m1, m2],
          step: (_s, _i, v) => {
            const e1 = m1.step(v);
            const e2 = m2.step(e1);
            return 2 * e1 - e2;
          }
        };
      }
      case "TEMA": {
        const [m1, m2, m3] = emaChain(3);
        return {
          steps: [m1, m2, m3],
          step: (_s, _i, v) => {
            const e1 = m1.step(v);
            const e2 = m2.step(e1);
            const e3 = m3.step(e2);
            return 3 * (e1 - e2) + e3;
          }
        };
      }
      case "KAMA": {
        const sum = new WindowSum(len);
        const fastSC = 2 / (2 + 1);
        const slowSC = 2 / (30 + 1);
        return {
          steps: [sum],
          step: (s, i, v) => {
            const absChange = i > 0 ? Math.abs(v - s.src[p][i - 1]) : NaN;
            const volatility = sum.step(absChange);
            const er = ne(volatility, 0) ? absChange / volatility : 0;
            const sc = er * (fastSC - slowSC) + slowSC;
            const sc2 = sc * sc;
            const k = s.vars.kama[p];
            const next = isNaN(k) ? v : k + sc2 * (v - k);
            s.vars.kama[p] = next;
            return next;
          }
        };
      }
      case "ZLEMA": {
        const lag = Math.trunc((len - 1) / 2);
        const m = taStep.ema(len);
        return {
          steps: [m],
          step: (s, i, v) => m.step(i - lag >= 0 ? v + (v - s.src[p][i - lag]) : NaN)
        };
      }
      case "McGinley":
        return {
          steps: [],
          step: (s, _i, v) => {
            const mg = s.vars.mg[p];
            const next = !Number.isFinite(mg) ? v : mg + (v - mg) / (len * math.pow(v / mg, 4));
            s.vars.mg[p] = next;
            return next;
          }
        };
      case "EPMA": {
        const alpha = 2 / (len + 1);
        const sum = new WindowSum(len - 1);
        return {
          steps: [sum],
          step: (s, i, v) => v * alpha + sum.step(i > 0 ? s.src[p][i - 1] : NaN) * (1 - alpha) / (len - 1)
        };
      }
      default: {
        const m = new WindowSma(len);
        return { steps: [m], step: (_s, _i, v) => m.step(v) };
      }
    }
  };
  return {
    init() {
      if (cfg.maType === "EPMA" && len - 1 <= 0) {
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'sum' function. It must be > 0.");
      }
      if (cfg.maType === "HMA" && Math.floor(len / 2) < 1) {
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      const mas = [0, 1, 2, 3].map(makeMa);
      const s = {
        mas,
        src: [[], [], [], []],
        candles: [],
        steps: mas.flatMap((m) => m.steps),
        vars: { kama: [NaN, NaN, NaN, NaN], mg: [NaN, NaN, NaN, NaN] },
        lists: [],
        series: []
      };
      s.lists = [s.candles];
      s.series = s.src;
      return s;
    },
    copyVars: (v) => ({ kama: v.kama.slice(), mg: v.mg.slice() }),
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      s.src[0][i] = b.open;
      s.src[1][i] = b.high;
      s.src[2][i] = b.low;
      s.src[3][i] = b.close;
      const o = s.mas[0].step(s, i, b.open, vol);
      const h = s.mas[1].step(s, i, b.high, vol);
      const l = s.mas[2].step(s, i, b.low, vol);
      const c = s.mas[3].step(s, i, b.close, vol);
      if (!Number.isFinite(o) || !Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(c))
        return;
      const col = ge(c, o) ? color.green : color.red;
      s.candles.push({ time: b.time, open: o, high: h, low: l, close: c, color: col, wickColor: col, borderColor: col });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { maCandles: s.candles.slice() }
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
var MovingAverageCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  MovingAverageCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
