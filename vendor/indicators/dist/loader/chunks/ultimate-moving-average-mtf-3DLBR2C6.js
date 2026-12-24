import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ultimate-moving-average-mtf.ts
import { ta, taStep, Series, color, timeframe, resample, mapToChart } from "oakscriptjs";
var defaultInputs = {
  useCurrentRes: true,
  resCustom: "D",
  len: 20,
  atype: 1,
  cc: true,
  smoothe: 2,
  doma2: false,
  len2: 50,
  atype2: 1,
  cc2: true,
  warn: false,
  warn2: false,
  sd: false
};
var inputConfig = [
  { id: "useCurrentRes", type: "bool", title: "Use Current Chart Resolution?", defval: true },
  { id: "resCustom", type: "timeframe", title: "Use Different Timeframe? Uncheck Box Above", defval: "D" },
  { id: "len", type: "int", title: "Moving Average Length - LookBack Period", defval: 20 },
  { id: "atype", type: "int", title: "1=SMA, 2=EMA, 3=WMA, 4=HullMA, 5=VWMA, 6=RMA, 7=TEMA", defval: 1, min: 1, max: 7 },
  { id: "cc", type: "bool", title: "Change Color Based On Direction?", defval: true },
  { id: "smoothe", type: "int", title: "Color Smoothing - 1 = No Smoothing", defval: 2, min: 1, max: 10 },
  { id: "doma2", type: "bool", title: "Optional 2nd Moving Average", defval: false },
  { id: "len2", type: "int", title: "Moving Average Length - Optional 2nd MA", defval: 50 },
  { id: "atype2", type: "int", title: "1=SMA, 2=EMA, 3=WMA, 4=HullMA, 5=VWMA, 6=RMA, 7=TEMA", defval: 1, min: 1, max: 7 },
  { id: "cc2", type: "bool", title: "Change Color Based On Direction 2nd MA?", defval: true },
  { id: "warn", type: "bool", title: "***You Can Turn On The Show Dots Parameter Below Without Plotting 2nd MA to See Crosses***", defval: false },
  { id: "warn2", type: "bool", title: "***If Using Cross Feature W/O Plotting 2ndMA - Make Sure 2ndMA Parameters are Set Correctly***", defval: false },
  { id: "sd", type: "bool", title: "Show Dots on Cross of Both MA's", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1("#00FF00");
var RED = V1("#FF0000");
var AQUA = V1("#00FFFF");
var YELLOW = V1("#FFFF00");
var plotConfig = [
  { id: "plot0", title: "Multi-Timeframe Moving Avg", color: LIME, lineWidth: 4 },
  { id: "plot1", title: "2nd Multi-TimeFrame Moving Average", color: LIME, lineWidth: 4, style: "circles" },
  { id: "plot2", title: "MA Cross", color: YELLOW, lineWidth: 5, style: "cross" }
];
var metadata = {
  title: "CM_Ultimate_MA_MTF",
  shortTitle: "CM_Ultimate_MA_MTF",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange) {
    return { htf: exchange.htf, toChart: (values) => mapToChart(values, exchange.group, exchange.latest, true, false) };
  }
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, group, true, false) };
}
function maStep(type, len, temaLen) {
  switch (type) {
    case 1: {
      const m = new WindowSma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case 2: {
      const m = taStep.ema(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case 3: {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case 4: {
      const half = taStep.wma();
      const full = taStep.wma();
      const hull = taStep.wma();
      const halfLen = Math.trunc(len / 2);
      const hullLen = Math.round(Math.sqrt(len));
      return {
        step: (v) => {
          const h = half.step(v, halfLen);
          const f = full.step(v, len);
          return hull.step(2 * h - f, hullLen);
        },
        commit: () => {
          half.commit();
          full.commit();
          hull.commit();
        }
      };
    }
    case 5: {
      const m = new WindowVwma(len);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    case 6: {
      const m = taStep.rma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    default: {
      const ema1 = taStep.ema(temaLen);
      const ema2 = taStep.ema(temaLen);
      const ema3 = taStep.ema(temaLen);
      return {
        step: (v) => {
          const e1 = ema1.step(v);
          const e2 = ema2.step(e1);
          const e3 = ema3.step(e2);
          return 3 * (e1 - e2) + e3;
        },
        commit: () => {
          ema1.commit();
          ema2.commit();
          ema3.commit();
        }
      };
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = cfg.useCurrentRes ? "" : cfg.resCustom;
  return {
    // another timeframe: every chart bar of a period shows the value of the period at its end (from the later bars)
    fullRunReason: () => tf.trim() === "" ? null : "another timeframe, calculated on the whole bar set",
    init(bars, chart) {
      const { htf, toChart } = timeframeBars(bars, tf, chart);
      let pre = null;
      if (htf !== bars) {
        const A = (s2) => s2.toArray().map((v) => v ?? NaN);
        const S = (a) => Series.fromArray(htf, a);
        const src = S(htf.map((b) => b.close));
        const volume = S(htf.map((b) => b.volume ?? NaN));
        const tema = () => {
          const ema1 = ta.ema(src, cfg.len);
          const ema2 = ta.ema(ema1, cfg.len);
          const e1 = A(ema1);
          const e2 = A(ema2);
          const e3 = A(ta.ema(ema2, cfg.len));
          return e1.map((v, i) => 3 * (v - e2[i]) + e3[i]);
        };
        const average = (type, len) => {
          switch (type) {
            case 1:
              return A(ta.sma(src, len));
            case 2:
              return A(ta.ema(src, len));
            case 3:
              return A(ta.wma(src, len));
            case 4: {
              const half = A(ta.wma(src, Math.trunc(len / 2)));
              const full = A(ta.wma(src, len));
              return A(ta.wma(S(half.map((v, i) => 2 * v - full[i])), Math.round(Math.sqrt(len))));
            }
            case 5:
              return A(ta.vwma(src, len, volume));
            case 6:
              return A(ta.rma(src, len));
            default:
              return tema();
          }
        };
        pre = { out1: toChart(average(cfg.atype, cfg.len)), out2: toChart(average(cfg.atype2, cfg.len2)) };
      }
      const ma1 = pre ? null : maStep(cfg.atype, cfg.len, cfg.len);
      const ma2 = pre ? null : maStep(cfg.atype2, cfg.len2, cfg.len);
      const s = {
        ma1,
        ma2,
        pre,
        cross: taStep.cross(),
        out1: [],
        plots: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...ma1 ? [ma1, ma2] : [], s.cross];
      s.series = [s.out1, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let out1;
      let out2;
      if (s.pre) {
        out1 = s.pre.out1[i];
        out2 = s.pre.out2[i];
      } else {
        const vol = b.volume ?? NaN;
        out1 = s.ma1.step(b.close, vol);
        out2 = s.ma2.step(b.close, vol);
      }
      s.out1[i] = out1;
      const crossed = s.cross.step(out1, out2);
      const prev = i - cfg.smoothe >= 0 ? s.out1[i - cfg.smoothe] : NaN;
      const maUp = ge(out1, prev);
      const maDown = lt(out1, prev);
      const direction = maUp ? LIME : maDown ? RED : AQUA;
      const time = b.time;
      s.plots[0][i] = { time, value: out1, color: cfg.cc ? direction : AQUA };
      s.plots[1][i] = { time, value: cfg.doma2 && truthy(out2) ? out2 : NaN, color: cfg.cc2 ? direction : AQUA };
      s.plots[2][i] = { time, value: cfg.sd && crossed ? out2 : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var UltimateMovingAverageMtf = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  UltimateMovingAverageMtf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
