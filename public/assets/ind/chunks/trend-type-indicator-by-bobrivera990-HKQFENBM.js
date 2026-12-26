import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-type-indicator-by-bobrivera990.ts
import { taStep, math, compare, color } from "oakscriptjs";
var defaultInputs = {
  useAtr: true,
  atrLen: 14,
  atrMaType: "SMA",
  atrMaLen: 20,
  useAdx: true,
  adxLen: 14,
  diLen: 14,
  adxLim: 25,
  smooth: 3,
  lag: 8
};
var inputConfig = [
  { id: "useAtr", type: "bool", title: "Use ATR to detect Sideways Movements", defval: true },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "atrMaType", type: "string", title: "ATR Moving Average Type", defval: "SMA", options: ["SMA", "EMA"] },
  { id: "atrMaLen", type: "int", title: "ATR MA Length", defval: 20, min: 1 },
  { id: "useAdx", type: "bool", title: "Use ADX to detect Sideways Movements", defval: true },
  { id: "adxLen", type: "int", title: "ADX Smoothing", defval: 14, min: 1, max: 50 },
  { id: "diLen", type: "int", title: "DI Length", defval: 14, min: 1 },
  { id: "adxLim", type: "int", title: "ADX Limit", defval: 25, min: 1 },
  { id: "smooth", type: "int", title: "Smoothing Factor", defval: 3, min: 1, max: 5 },
  { id: "lag", type: "int", title: "Lag", defval: 8, min: 0, max: 15 }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var GRAY = "#787B86";
var WHITE = "#FFFFFF";
var BLUE = "#2196F3";
var BLACK = "#363A45";
var COL_GREEN30 = String(color.new(GREEN, 30));
var COL_GREEN90 = String(color.new(GREEN, 90));
var COL_GRAY = String(color.new(GRAY, 20));
var COL_WHITE90 = String(color.new(WHITE, 90));
var COL_RED30 = String(color.new(RED, 30));
var COL_RED90 = String(color.new(RED, 90));
var plotConfig = [
  { id: "plot0", title: "Band_3", color: BLACK, lineWidth: 1 },
  { id: "plot1", title: "Band_2", color: BLACK, lineWidth: 1 },
  { id: "plot2", title: "Band_1", color: BLACK, lineWidth: 1 },
  { id: "plot3", title: "Band_0", color: BLACK, lineWidth: 1 },
  { id: "plot4", title: "Trend Type Oscillator", color: BLUE, lineWidth: 3, style: "stepline", offset: -8 }
];
var metadata = {
  title: "Trend Type Indicator by BobRivera990",
  shortTitle: "Trend Type Indicator by BobRivera990",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lagged = Number.isInteger(cfg.lag) && cfg.lag >= 0;
  const na = (v) => !Number.isFinite(v);
  const trendCol = (v) => compare.eq(v, 2) ? COL_GREEN30 : compare.eq(v, 0) ? COL_GRAY : COL_RED30;
  return {
    init() {
      const ma = cfg.atrMaType === "EMA" ? taStep.ema(cfg.atrMaLen) : (() => {
        const m = taStep.sma();
        return { step: (v) => m.step(v, cfg.atrMaLen), commit: () => m.commit() };
      })();
      const s = {
        atr: taStep.atr(cfg.atrLen),
        atrMa: ma,
        up: taStep.change(),
        down: taStep.change(),
        tr: taStep.tr(false),
        trur: taStep.rma(cfg.diLen),
        plusRma: taStep.rma(cfg.diLen),
        minusRma: taStep.rma(cfg.diLen),
        adx: taStep.rma(cfg.adxLen),
        sma: taStep.sma(),
        smoothType: [],
        osc: [],
        constants: [[], [], [], []],
        steps: [],
        vars: { lastPlus: NaN, lastMinus: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.atrMa, s.up, s.down, s.tr, s.trur, s.plusRma, s.minusRma, s.adx, s.sma];
      s.series = [s.smoothType, s.osc, ...s.constants];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const atr = s.atr.step(b.high, b.low, b.close);
      const atrMa = s.atrMa.step(atr);
      const up = s.up.step(b.high);
      const down = -s.down.step(b.low);
      const plusDM = isNaN(up) ? NaN : compare.gt(up, down) && compare.gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : compare.gt(down, up) && compare.gt(down, 0) ? down : 0;
      const trur = s.trur.step(s.tr.step(b.high, b.low, b.close));
      const p = 100 * s.plusRma.step(plusDM) / trur;
      const m = 100 * s.minusRma.step(minusDM) / trur;
      if (!Number.isNaN(p))
        v.lastPlus = p;
      if (!Number.isNaN(m))
        v.lastMinus = m;
      const plus = v.lastPlus;
      const minus = v.lastMinus;
      const sum = plus + minus;
      const adx = 100 * s.adx.step(Math.abs(plus - minus) / (compare.eq(sum, 0) ? 1 : sum));
      const cndNa = na(atr) || na(adx) || na(plus) || na(minus);
      const sideways1 = cfg.useAtr && compare.le(atr, atrMa);
      const sideways2 = cfg.useAdx && compare.le(adx, cfg.adxLim);
      const cndUp = compare.gt(plus, minus);
      const trendType = cndNa ? NaN : sideways1 || sideways2 ? 0 : cndUp ? 2 : -2;
      const sma = s.sma.step(trendType, cfg.smooth);
      const smoothType = isNaN(trendType) || isNaN(sma) ? NaN : math.round(sma / 2) * 2;
      s.smoothType[i] = smoothType;
      if (lagged && i >= cfg.lag) {
        s.osc[i] = { time: barTime(bars, i - cfg.lag), value: smoothType, color: trendCol(smoothType) };
      }
      const time = b.time;
      s.constants[0][i] = { time, value: 3 };
      s.constants[1][i] = { time, value: 1 };
      s.constants[2][i] = { time, value: -1 };
      s.constants[3][i] = { time, value: -3 };
    },
    result(s, bars) {
      const n = bars.length;
      let oscillator;
      if (lagged) {
        oscillator = s.osc.slice(cfg.lag);
      } else {
        const interval = barInterval(bars);
        oscillator = [];
        for (let i = cfg.lag; i < n; i++) {
          oscillator.push({ time: barTime(bars, i - cfg.lag, interval), value: s.smoothType[i], color: trendCol(s.smoothType[i]) });
        }
      }
      const labels = [];
      if (n > 0) {
        const time = bars[n - 1].time;
        const hidden = String(color.new(GREEN, 100));
        const zone = (price, text) => ({ time, price, text, color: hidden, textColor: BLACK, style: "label_left", size: "normal", textAlign: "left" });
        labels.push(zone(2, "UP"), zone(0, "SIDEWAYS"), zone(-2, "DOWN"));
        if (!isNaN(s.smoothType[n - 1])) {
          labels.push({ time, price: s.smoothType[n - 1], text: "", color: String(color.new(BLUE, 30)), style: "label_right", size: "small" });
        }
      }
      const c = s.constants;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: c[0].slice(),
          plot1: c[1].slice(),
          plot2: c[2].slice(),
          plot3: c[3].slice(),
          plot4: oscillator
        },
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { color: COL_GREEN90, title: "Uptrend area" } },
          { plot1: "plot2", plot2: "plot1", options: { color: COL_WHITE90, title: "Sideways area" } },
          { plot1: "plot3", plot2: "plot2", options: { color: COL_RED90, title: "Downtrend area" } }
        ],
        labels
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
var TrendTypeIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendTypeIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
