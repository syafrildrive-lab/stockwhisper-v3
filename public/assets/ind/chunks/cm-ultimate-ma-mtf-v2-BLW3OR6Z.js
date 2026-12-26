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

// src/community/cm-ultimate-ma-mtf-v2.ts
import {
  ta,
  taStep,
  Series,
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  useCurrentRes: true,
  resCustom: "D",
  len: 20,
  factorT3: 7,
  atype: 1,
  spc: false,
  cc: true,
  smoothe: 2,
  doma2: false,
  spc2: false,
  len2: 50,
  sfactorT3: 7,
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
  { id: "factorT3", type: "int", title: "Tilson T3 Factor - *.10 - so 7 = .7 etc.", defval: 7, min: 0 },
  { id: "atype", type: "int", title: "1=SMA, 2=EMA, 3=WMA, 4=HullMA, 5=VWMA, 6=RMA, 7=TEMA, 8=Tilson T3", defval: 1, min: 1, max: 8 },
  { id: "spc", type: "bool", title: "Show Price Crossing 1st Mov Avg - Highlight Bar?", defval: false },
  { id: "cc", type: "bool", title: "Change Color Based On Direction?", defval: true },
  { id: "smoothe", type: "int", title: "Color Smoothing - Setting 1 = No Smoothing", defval: 2, min: 1, max: 10 },
  { id: "doma2", type: "bool", title: "Optional 2nd Moving Average", defval: false },
  { id: "spc2", type: "bool", title: "Show Price Crossing 2nd Mov Avg?", defval: false },
  { id: "len2", type: "int", title: "Moving Average Length - Optional 2nd MA", defval: 50 },
  { id: "sfactorT3", type: "int", title: "Tilson T3 Factor - *.10 - so 7 = .7 etc.", defval: 7, min: 0 },
  { id: "atype2", type: "int", title: "1=SMA, 2=EMA, 3=WMA, 4=HullMA, 5=VWMA, 6=RMA, 7=TEMA, 8=Tilson T3", defval: 1, min: 1, max: 8 },
  { id: "cc2", type: "bool", title: "Change Color Based On Direction 2nd MA?", defval: true },
  { id: "warn", type: "bool", title: "***You Can Turn On The Show Dots Parameter Below Without Plotting 2nd MA to See Crosses***", defval: false },
  { id: "warn2", type: "bool", title: "***If Using Cross Feature W/O Plotting 2ndMA - Make Sure 2ndMA Parameters are Set Correctly***", defval: false },
  { id: "sd", type: "bool", title: "Show Dots on Cross of Both MA's", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1("#00FF00");
var RED = V1("#FF0000");
var AQUA = V1("#00FFFF");
var WHITE = V1("#FFFFFF");
var BAR_YELLOW = "#FFFF00";
var plotConfig = [
  { id: "plot0", title: "Multi-Timeframe Moving Avg", color: LIME, lineWidth: 4 },
  { id: "plot1", title: "2nd Multi-TimeFrame Moving Average", color: LIME, lineWidth: 4, style: "circles" },
  { id: "plot2", title: "MA Cross", color: AQUA, lineWidth: 15, style: "cross" }
];
var metadata = {
  title: "CM_Ultimate_MA_MTF_V2",
  shortTitle: "CM_Ultimate_MA_MTF_V2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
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
  const { bars: htf, group } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, [], true, false) };
}
function emaPair(len) {
  return [taStep.ema(len), taStep.ema(len)];
}
function averageStep(type, len, factor, temaLen) {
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
      const outer = taStep.wma();
      const halfLen = Math.trunc(len / 2);
      const sqrtLen = Math.round(Math.sqrt(len));
      return {
        step: (v) => outer.step(2 * half.step(v, halfLen) - full.step(v, len), sqrtLen),
        commit: () => {
          half.commit();
          full.commit();
          outer.commit();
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
    case 7: {
      const m1 = taStep.ema(temaLen);
      const m2 = taStep.ema(temaLen);
      const m3 = taStep.ema(temaLen);
      return {
        step: (v) => {
          const e1 = m1.step(v);
          const e2 = m2.step(e1);
          return 3 * (e1 - e2) + m3.step(e2);
        },
        commit: () => {
          m1.commit();
          m2.commit();
          m3.commit();
        }
      };
    }
    default: {
      const g = [emaPair(len), emaPair(len), emaPair(len)];
      return {
        step: (v) => {
          let x = v;
          for (const [e, ee] of g) {
            const a = e.step(x);
            x = a * (1 + factor) - ee.step(a) * factor;
          }
          return x;
        },
        commit: () => {
          for (const [e, ee] of g) {
            e.commit();
            ee.commit();
          }
        }
      };
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const whole = !cfg.useCurrentRes || cfg.smoothe < 0;
  return {
    fullRunReason: () => !cfg.useCurrentRes ? "another timeframe, calculated on the whole bar set" : cfg.smoothe < 0 ? "negative smoothing reads the next bars" : null,
    init(bars, chart) {
      let pre = null;
      if (whole) {
        pre = precalculated(bars, chart);
      }
      const ma1 = pre ? null : averageStep(cfg.atype, cfg.len, cfg.factorT3 * 0.1, cfg.len);
      const ma2 = pre ? null : averageStep(cfg.atype2, cfg.len2, cfg.sfactorT3 * 0.1, cfg.len);
      const s = {
        ma1,
        ma2,
        pre,
        cross: taStep.cross(),
        out1: [],
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...ma1 ? [ma1, ma2] : [], s.cross];
      s.lists = [s.barColors];
      s.series = [s.out1, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const { open, close } = bar;
      let o1;
      let o2;
      if (s.pre) {
        o1 = s.pre.out1[i];
        o2 = s.pre.out2[i];
      } else {
        o1 = s.ma1.step(close, bar.volume ?? NaN);
        o2 = s.ma2.step(close, bar.volume ?? NaN);
      }
      s.out1[i] = o1;
      const crossed = s.cross.step(o1, o2);
      const prev = i - cfg.smoothe >= 0 ? (s.pre ? s.pre.out1 : s.out1)[i - cfg.smoothe] : NaN;
      const maUp = ge(o1, prev);
      const maDown = lt(o1, prev);
      const direction = maUp ? LIME : maDown ? RED : AQUA;
      const time = bar.time;
      s.plot0[i] = { time, value: o1, color: cfg.cc ? direction : AQUA };
      s.plot1[i] = { time, value: cfg.doma2 && truthy(o2) ? o2 : NaN, color: cfg.cc2 ? direction : WHITE };
      s.plot2[i] = { time, value: cfg.sd && crossed ? o2 : NaN };
      if (cfg.spc && lt(open, o1) && gt(close, o1))
        s.barColors.push({ id: "barcolor0", time, color: BAR_YELLOW });
      if (cfg.spc && gt(open, o1) && lt(close, o1))
        s.barColors.push({ id: "barcolor1", time, color: BAR_YELLOW });
      if (cfg.spc2 && lt(open, o2) && gt(close, o2))
        s.barColors.push({ id: "barcolor2", time, color: BAR_YELLOW });
      if (cfg.spc2 && gt(open, o2) && lt(close, o2))
        s.barColors.push({ id: "barcolor3", time, color: BAR_YELLOW });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        barColors: s.barColors.slice()
      };
    }
  };
  function precalculated(bars, chart) {
    const A = (s) => s.toArray().map((v) => v ?? NaN);
    const { htf, toChart } = timeframeBars(bars, cfg.useCurrentRes ? "" : cfg.resCustom, chart);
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
    const gd = (x, len, factor) => {
      const e = ta.ema(x, len);
      const a = A(e);
      const b = A(ta.ema(e, len));
      return S(a.map((v, i) => v * (1 + factor) - b[i] * factor));
    };
    const t3 = (len, factor) => A(gd(gd(gd(src, len, factor), len, factor), len, factor));
    const average = (type, len, factor) => {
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
        case 7:
          return tema();
        default:
          return t3(len, factor);
      }
    };
    return {
      out1: toChart(average(cfg.atype, cfg.len, cfg.factorT3 * 0.1)),
      out2: toChart(average(cfg.atype2, cfg.len2, cfg.sfactorT3 * 0.1))
    };
  }
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var CmUltimateMaMtfV2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmUltimateMaMtfV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
