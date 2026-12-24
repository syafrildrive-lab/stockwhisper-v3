import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/spira-alligator.ts
import { taStep, color } from "oakscriptjs";
var MA_TYPES = [
  "SMA",
  "EMA",
  "SMMA (RMA)",
  "WMA",
  "VWMA",
  "HullMA",
  "TMA",
  "HybridMA",
  "ZeroLagEMA",
  "SuperEMA",
  "TrendMA",
  "HMA",
  "THMA",
  "EHMA",
  "DEMA",
  "TEMA",
  "TDEMA",
  "TTEMA",
  "ZLEMA",
  "ZLDEMA",
  "ZLTEMA",
  "DZLEMA",
  "TZLEMA",
  "LLEMA",
  "NMA",
  "SmoothedMA"
];
var defaultInputs = {
  showAli: true,
  aliType: "SMMA (RMA)",
  aliSrc: "hl2",
  lipsLength: 5,
  lipsOffset: 3,
  lipsColor: "#00E676",
  teethLength: 8,
  teethOffset: 5,
  teethColor: "#F44336",
  jawLength: 13,
  jawOffset: 8,
  jawColor: "#2196F3",
  showTrend: true,
  trendType: "EMA",
  trendLength: 144,
  trendColor: color.yellow,
  showSignals: true,
  showBg: true
};
var G_ALI = "\u{1F40A} Williams Alligator";
var G_TREND = "\u{1F7E1} Trendlinje \u2014 EMA 144";
var G_SIG = "\u{1F514} Signalinnstillinger";
var inputConfig = [
  { id: "showAli", type: "bool", title: "Vis Alligator", defval: true, group: G_ALI },
  { id: "aliType", type: "string", title: "MA Type", defval: "SMMA (RMA)", options: MA_TYPES, group: G_ALI },
  { id: "aliSrc", type: "source", title: "Kilde (standard: HL2)", defval: "hl2", group: G_ALI },
  { id: "lipsLength", type: "int", title: "Lips \u2014 Lengde", defval: 5, min: 1, group: G_ALI },
  { id: "lipsOffset", type: "int", title: "Lips \u2014 Offset (kun visuelt)", defval: 3, min: 0, group: G_ALI },
  { id: "lipsColor", type: "color", title: "Lips \u2014 Farge", defval: "#00E676", group: G_ALI },
  { id: "teethLength", type: "int", title: "Teeth \u2014 Lengde", defval: 8, min: 1, group: G_ALI },
  { id: "teethOffset", type: "int", title: "Teeth \u2014 Offset (kun visuelt)", defval: 5, min: 0, group: G_ALI },
  { id: "teethColor", type: "color", title: "Teeth \u2014 Farge", defval: "#F44336", group: G_ALI },
  { id: "jawLength", type: "int", title: "Jaw \u2014 Lengde", defval: 13, min: 1, group: G_ALI },
  { id: "jawOffset", type: "int", title: "Jaw \u2014 Offset (kun visuelt)", defval: 8, min: 0, group: G_ALI },
  { id: "jawColor", type: "color", title: "Jaw \u2014 Farge", defval: "#2196F3", group: G_ALI },
  { id: "showTrend", type: "bool", title: "Vis trendlinje", defval: true, group: G_TREND },
  { id: "trendType", type: "string", title: "MA Type", defval: "EMA", options: MA_TYPES, group: G_TREND },
  { id: "trendLength", type: "int", title: "Lengde (Fibonacci)", defval: 144, min: 1, group: G_TREND },
  { id: "trendColor", type: "color", title: "Farge", defval: color.yellow, group: G_TREND },
  { id: "showSignals", type: "bool", title: "Vis BUY/SELL signaler", defval: true, group: G_SIG },
  { id: "showBg", type: "bool", title: "Bakgrunnsfarge ved signal", defval: true, group: G_SIG }
];
var plotConfig = [
  { id: "plot0", title: "Trendlinje EMA 144", color: color.yellow, lineWidth: 3 },
  { id: "plot1", title: "Lips (Gr\xF8nn)", color: "#00E676", lineWidth: 1 },
  { id: "plot2", title: "Teeth (R\xF8d)", color: "#F44336", lineWidth: 1 },
  { id: "plot3", title: "Jaw (Bl\xE5)", color: "#2196F3", lineWidth: 1 },
  { id: "plot4", title: "SPKOA Lips", color: "#2962FF", lineWidth: 1, display: "data_window" },
  { id: "plot5", title: "SPKOA Teeth", color: "#2962FF", lineWidth: 1, display: "data_window" },
  { id: "plot6", title: "SPKOA Jaw", color: "#2962FF", lineWidth: 1, display: "data_window" },
  { id: "plot7", title: "SPKOA Trend MA", color: "#2962FF", lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "Spira Alligator",
  shortTitle: "Spira Alligator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var hist = (x, i, k) => i - k >= 0 ? x[i - k] : NaN;
var History = class {
  constructor(keep) {
    this.keep = keep;
  }
  values = [];
  pending = NaN;
  stepped = false;
  push(v) {
    this.pending = v;
    this.stepped = true;
  }
  /** x[k]: na before the first bar */
  back(k) {
    if (k === 0)
      return this.pending;
    const j = this.values.length - k;
    return j >= 0 ? this.values[j] : NaN;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
    if (this.values.length > this.keep * 2 + 1024)
      this.values = this.values.slice(-this.keep);
  }
};
var Prev = class {
  value = NaN;
  next = NaN;
  stepped = false;
  set(v) {
    this.next = v;
    this.stepped = true;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.value = this.next;
  }
};
function makeMa(steps, bar) {
  const add = (m) => {
    steps.push(m);
    return m;
  };
  const sma = (len) => {
    const m = add(new WindowSma(len));
    return (v) => m.step(v);
  };
  const ema = (len) => {
    const m = add(taStep.ema(len));
    return (v) => m.step(v);
  };
  const rma = (len) => {
    const m = add(taStep.rma(len));
    return (v) => m.step(v);
  };
  const wma = (len) => {
    const m = add(taStep.wma());
    return (v) => m.step(v, len);
  };
  const vwma = (len) => {
    const m = add(new WindowVwma(len));
    return (v) => m.step(v, bar.volume);
  };
  const wmaCustom = (length) => {
    const x = add(new History(Math.ceil(Math.abs(length)) + 2));
    const end = length - 1;
    const step = end >= 0 ? 1 : -1;
    return (v) => {
      x.push(v);
      let sum = 0;
      let norm = 0;
      for (let i = 0; step > 0 ? i <= end : i >= end; i += step) {
        const weight = length - i;
        sum += x.back(i) * weight;
        norm += weight;
      }
      return sum / norm;
    };
  };
  const zlema = (length) => {
    const lag = Math.round((length - 1) / 2);
    const x = add(new History(Math.abs(lag) + 2));
    const e = ema(length);
    return (v) => {
      x.push(v);
      return e(v + (v - x.back(lag)));
    };
  };
  const hma = (length) => {
    const half = wmaCustom(length / 2);
    const full = wmaCustom(length);
    const out = wmaCustom(Math.round(Math.sqrt(length)));
    return (v) => out(2 * half(v) - full(v));
  };
  const dema = (length) => {
    const e1 = ema(length);
    const e2 = ema(length);
    return (v) => {
      const a = e1(v);
      return 2 * a - e2(a);
    };
  };
  const tema = (length) => {
    const e1 = ema(length);
    const e2 = ema(length);
    const e3 = ema(length);
    return (v) => {
      const a = e1(v);
      const b = e2(a);
      return 3 * (a - b) + e3(b);
    };
  };
  const triple = (f, length) => {
    const f1 = f(length);
    const f2 = f(length);
    const f3 = f(length);
    return (v) => {
      const a = f1(v);
      const b = f2(a);
      return 3 * (a - b) + f3(b);
    };
  };
  const hybrid = (length) => {
    const basic = sma(length);
    const prev = add(new Prev());
    return (v) => {
      const p = prev.value;
      const b = basic(v);
      const out = isNaN(p) ? b : (p * (length - 1) + b) / length;
      prev.set(out);
      return out;
    };
  };
  const smoothed = (length) => {
    const received = sma(length);
    const prev = add(new Prev());
    return (v) => {
      const p = prev.value;
      const out = isNaN(p) ? received(v) : (p * (length - 1) + v) / length;
      prev.set(out);
      return out;
    };
  };
  return (type, length) => {
    switch (type) {
      case "SMA":
        return sma(length);
      case "EMA":
        return ema(length);
      case "SMMA (RMA)":
        return rma(length);
      case "WMA":
        return wma(length);
      case "VWMA":
        return vwma(length);
      case "HullMA":
      case "HMA":
        return hma(length);
      case "TMA": {
        const s1 = sma(length);
        const s2 = sma(length);
        return (v) => s2(s1(v));
      }
      case "HybridMA":
        return hybrid(length);
      case "ZeroLagEMA": {
        const e1 = ema(length);
        const e2 = ema(length);
        return (v) => {
          const a = e1(v);
          return a + (a - e2(a));
        };
      }
      case "SuperEMA":
      case "TEMA":
        return tema(length);
      case "TrendMA": {
        const e = ema(length);
        const s = sma(length);
        const atrSma = sma(length);
        return (v) => {
          const ev = e(v);
          const sv = s(v);
          const a = bar.atr;
          const trend = a / atrSma(a);
          return ev * trend + sv * (1 - trend);
        };
      }
      case "THMA": {
        const w1 = wmaCustom(length / 3);
        const w2 = wmaCustom(length / 2);
        const w3 = wmaCustom(length);
        const out = wmaCustom(length);
        return (v) => out(w1(v) * 3 - w2(v) - w3(v));
      }
      case "EHMA": {
        const half = ema(length / 2);
        const full = ema(length);
        const out = ema(Math.round(Math.sqrt(length)));
        return (v) => out(2 * half(v) - full(v));
      }
      case "DEMA":
        return dema(length);
      case "TDEMA":
        return triple(dema, length);
      case "TTEMA":
        return triple(tema, length);
      case "ZLEMA":
        return zlema(length);
      case "ZLDEMA":
      case "DZLEMA": {
        const z1 = zlema(length);
        const z2 = zlema(length);
        return (v) => {
          const a = z1(v);
          return 2 * a - z2(a);
        };
      }
      case "ZLTEMA":
      case "TZLEMA":
        return triple(zlema, length);
      case "LLEMA": {
        const x = add(new History(3));
        const e = ema(length);
        return (v) => {
          x.push(v);
          return e(0.25 * v + 0.5 * x.back(1) + 0.25 * x.back(2));
        };
      }
      case "NMA": {
        const lambda = length / 26;
        const alpha = lambda * (length - 1) / (length - lambda);
        const e1 = ema(length);
        const e2 = ema(26);
        return (v) => {
          const a = e1(v);
          return (1 + alpha) * a - alpha * e2(a);
        };
      }
      case "SmoothedMA":
        return smoothed(length);
      default:
        return () => NaN;
    }
  };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcOf = barSource(cfg.aliSrc);
  const buyBg = String(color.new(color.lime, 88));
  const sellBg = String(color.new(color.red, 88));
  const shifts = [
    { show: cfg.showTrend, col: cfg.trendColor, k: 0, value: 3 },
    { show: cfg.showAli, col: cfg.lipsColor, k: cfg.lipsOffset, value: 0 },
    { show: cfg.showAli, col: cfg.teethColor, k: cfg.teethOffset, value: 1 },
    { show: cfg.showAli, col: cfg.jawColor, k: cfg.jawOffset, value: 2 }
  ];
  const direct = shifts.map(({ k }) => Number.isInteger(k) && k >= 0);
  return {
    fullRunReason: () => isBarSource(cfg.aliSrc) ? null : "source of another study",
    init() {
      const atr = taStep.atr(14);
      const steps = [atr];
      const bar = { volume: NaN, atr: NaN };
      const ma = makeMa(steps, bar);
      const lipsMa = ma(cfg.aliType, cfg.lipsLength);
      const teethMa = ma(cfg.aliType, cfg.teethLength);
      const jawMa = ma(cfg.aliType, cfg.jawLength);
      const trendMa = ma(cfg.trendType, cfg.trendLength);
      const s = {
        atr,
        bar,
        lipsMa,
        teethMa,
        jawMa,
        trendMa,
        values: [[], [], [], []],
        shiftedPlots: [[], [], [], []],
        plainPlots: [[], [], [], []],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps,
        vars: { bearPullbackSeen: false, bullPullbackSeen: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [...s.values, ...s.shiftedPlots, ...s.plainPlots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const c = b.close;
      s.bar.volume = b.volume ?? NaN;
      s.bar.atr = s.atr.step(b.high, b.low, c);
      const src = srcOf(b);
      const [lips, teeth, jaw, trend] = s.values;
      lips[i] = s.lipsMa(src);
      teeth[i] = s.teethMa(src);
      jaw[i] = s.jawMa(src);
      trend[i] = s.trendMa(c);
      const crossUp = gt(lips[i], teeth[i]) && le(hist(lips, i, 1), hist(teeth, i, 1));
      const crossDown = lt(lips[i], teeth[i]) && ge(hist(lips, i, 1), hist(teeth, i, 1));
      if (crossUp && lt(c, trend[i]))
        v.bearPullbackSeen = true;
      if (gt(c, trend[i]))
        v.bearPullbackSeen = false;
      if (crossDown)
        v.bullPullbackSeen = true;
      if (lt(c, trend[i]))
        v.bullPullbackSeen = false;
      const sell = v.bearPullbackSeen && crossDown && lt(c, trend[i]);
      const buy = v.bullPullbackSeen && crossUp && gt(c, trend[i]);
      if (sell)
        v.bearPullbackSeen = false;
      if (buy)
        v.bullPullbackSeen = false;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      const time = b.time;
      if (buy)
        s.times[0].push(time);
      if (sell)
        s.times[1].push(time);
      if (cfg.showSignals && buy) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "alligator",
          textColor: color.black,
          size: "tiny"
        });
      }
      if (cfg.showSignals && sell) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "alligator",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (cfg.showBg && buy)
        s.bgColors.push({ time, color: buyBg });
      if (cfg.showBg && sell)
        s.bgColors.push({ time, color: sellBg });
      for (let p = 0; p < 4; p++) {
        const { show, col, k, value } = shifts[p];
        if (direct[p] && i - k >= 0) {
          const x = s.values[value][i - k];
          s.shiftedPlots[p][i - k] = { time, value: show && Number.isFinite(x) ? x : NaN, color: col };
        }
        const y = s.values[p][i];
        s.plainPlots[p][i] = { time, value: Number.isFinite(y) ? y : NaN };
      }
    },
    result(s, bars) {
      const n = bars.length;
      let interval;
      const shifted = (p) => {
        const { show, col, k, value } = shifts[p];
        const known = direct[p] ? Math.max(0, n - k) : 0;
        const out = s.shiftedPlots[p].slice(0, known);
        for (let i = known; i < n; i++) {
          if (interval === void 0)
            interval = barInterval(bars);
          const x = s.values[value][i];
          out.push({ time: barTime(bars, i + k, interval), value: show && Number.isFinite(x) ? x : NaN, color: col });
        }
        return out;
      };
      const [plot4, plot5, plot6, plot7] = s.plainPlots.map((x) => x.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: shifted(0),
          plot1: shifted(1),
          plot2: shifted(2),
          plot3: shifted(3),
          plot4,
          plot5,
          plot6,
          plot7
        },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(buy_signal, "BUY Signal") / alertcondition(sell_signal, "SELL Signal")
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "BUY Signal", message: "\u{1F7E2} SPKOA BUY  \u2014 Lips krysset over Teeth, pris over EMA 144" },
  { id: "alert1", title: "SELL Signal", message: "\u{1F534} SPKOA SELL \u2014 Lips krysset under Teeth, pris under EMA 144" }
];
var SpiraAlligator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SpiraAlligator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
