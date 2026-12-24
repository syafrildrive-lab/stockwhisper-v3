import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/profit-maximizer.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "hl2",
  atrPeriod: 10,
  atrMult: 3,
  maType: "EMA",
  maLength: 10,
  changeATR: true,
  normalize: false,
  showSupport: true,
  showSignalsK: true,
  showSignalsC: false,
  highlighting: true
};
var MA_TYPES = ["SMA", "EMA", "WMA", "TMA", "VAR", "WWMA", "ZLEMA", "TSF"];
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "atrPeriod", type: "int", title: "ATR Length", defval: 10 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3, step: 0.1 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "EMA", options: MA_TYPES },
  { id: "maLength", type: "int", title: "Moving Average Length", defval: 10, min: 1 },
  { id: "changeATR", type: "bool", title: "Change ATR Calculation Method ?", defval: true },
  { id: "normalize", type: "bool", title: "Normalize ATR ?", defval: false },
  { id: "showSupport", type: "bool", title: "Show Moving Average?", defval: true },
  { id: "showSignalsK", type: "bool", title: "Show Crossing Signals?", defval: true },
  { id: "showSignalsC", type: "bool", title: "Show Price/Pmax Crossing Signals?", defval: false },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off ?", defval: true }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLUE_LABEL = "#0F18BF";
var UP_FILL = "rgba(76, 175, 80, 0.1)";
var DOWN_FILL = "rgba(255, 82, 82, 0.1)";
var NO_FILL = "rgba(0,0,0,0)";
var plotConfig = [
  { id: "plot1", title: "Moving Avg Line", color: "#0585E1", lineWidth: 2 },
  { id: "plot0", title: "PMax", color: RED, lineWidth: 2 },
  { id: "plot2", title: "", color: "#2962FF", lineWidth: 0, style: "circles", display: "none" }
];
var metadata = {
  title: "Profit Maximizer",
  shortTitle: "PMax",
  overlay: true
};
var fin = (v) => v !== void 0 && Number.isFinite(v);
function sourceOf(b, src) {
  switch (src) {
    case "open":
      return b.open;
    case "high":
      return b.high;
    case "low":
      return b.low;
    case "hl2":
      return (b.high + b.low) / 2;
    case "hlc3":
      return (b.high + b.low + b.close) / 3;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    case "hlcc4":
      return (b.high + b.low + b.close + b.close) / 4;
    default:
      return b.close;
  }
}
var RecursiveMa = class {
  prev = NaN;
  pending = NaN;
  stepped = false;
  step(src, i) {
    this.stepped = true;
    this.pending = this.value(src, i);
    return this.pending;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.prev = this.pending;
  }
};
var VarMa = class _VarMa extends RecursiveMa {
  constructor(valpha) {
    super();
    this.valpha = valpha;
  }
  /** vud1 / vdd1 of the bars, indexed by bar */
  vud1 = [];
  vdd1 = [];
  static sum9(a, i) {
    if (i < 8)
      return NaN;
    let s = 0;
    for (let k = i - 8; k <= i; k++)
      s += a[k];
    return s;
  }
  value(src, i) {
    const v = src[i];
    this.vud1[i] = i > 0 && v > src[i - 1] ? v - src[i - 1] : 0;
    this.vdd1[i] = i > 0 && v < src[i - 1] ? src[i - 1] - v : 0;
    const vUD = _VarMa.sum9(this.vud1, i);
    const vDD = _VarMa.sum9(this.vdd1, i);
    const cmoRaw = (vUD - vDD) / (vUD + vDD);
    const cmo = fin(cmoRaw) ? cmoRaw : 0;
    const a = this.valpha * Math.abs(cmo);
    const term = a * v;
    return (fin(term) ? term : 0) + (1 - a) * (fin(this.prev) ? this.prev : 0);
  }
};
var WwmaMa = class extends RecursiveMa {
  constructor(a) {
    super();
    this.a = a;
  }
  value(src, i) {
    return this.a * src[i] + (1 - this.a) * (fin(this.prev) ? this.prev : 0);
  }
};
function movingAverage(length, type) {
  switch (type) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (src, i) => m.step(src[i]), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (src, i) => m.step(src[i], length), commit: () => m.commit() };
    }
    case "TMA": {
      const m1 = new WindowSma(Math.ceil(length / 2));
      const m2 = new WindowSma(Math.floor(length / 2) + 1);
      return { step: (src, i) => m2.step(m1.step(src[i])), commit: () => {
        m1.commit();
        m2.commit();
      } };
    }
    case "VAR":
      return new VarMa(2 / (length + 1));
    case "WWMA":
      return new WwmaMa(1 / length);
    case "ZLEMA": {
      const lag = length / 2 === Math.round(length / 2) ? length / 2 : (length - 1) / 2;
      const m = taStep.ema(length);
      return {
        step: (src, i) => m.step(i - lag >= 0 ? src[i] + (src[i] - src[i - lag]) : NaN),
        commit: () => m.commit()
      };
    }
    case "TSF": {
      const lrc = taStep.linreg(length, 0);
      const lrc1 = taStep.linreg(length, 1);
      return {
        step: (src, i) => {
          const v = lrc.step(src[i]);
          return v + (v - lrc1.step(src[i]));
        },
        commit: () => {
          lrc.commit();
          lrc1.commit();
        }
      };
    }
    default: {
      const m = taStep.ema(length);
      return { step: (src, i) => m.step(src[i]), commit: () => m.commit() };
    }
  }
}
var over = (v, w, pv, pw) => v > w && pv <= pw;
var under = (v, w, pv, pw) => v < w && pv >= pw;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { atrPeriod, atrMult, maLength, normalize } = cfg;
  const maType = String(cfg.maType).toUpperCase();
  const num = (v) => fin(v) ? v : NaN;
  return {
    init() {
      let atr;
      if (cfg.changeATR) {
        atr = taStep.atr(atrPeriod);
      } else {
        const tr = taStep.tr(false);
        const sma = new WindowSma(atrPeriod);
        atr = { step: (h, l, c) => sma.step(tr.step(h, l, c)), commit: () => {
          tr.commit();
          sma.commit();
        } };
      }
      const ma = movingAverage(maLength, maType);
      const s = {
        atr,
        ma,
        src: [],
        maVals: [],
        pmaxVals: [],
        plot0: [],
        plot1: [],
        plot2: [],
        upFillColors: [],
        downFillColors: [],
        markers: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [atr, ma],
        vars: { longStopLast: NaN, shortStopLast: NaN, dir: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.src,
        s.maVals,
        s.pmaxVals,
        s.plot0,
        s.plot1,
        s.plot2,
        s.upFillColors,
        s.downFillColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const srcV = sourceOf(b, cfg.src);
      s.src[i] = srcV;
      const atr = s.atr.step(b.high, b.low, b.close);
      const m = s.ma.step(s.src, i);
      const band = normalize ? atrMult * atr / b.close : atrMult * atr;
      let longStop = m - band;
      const longStopPrev = fin(v.longStopLast) ? v.longStopLast : longStop;
      longStop = m > longStopPrev ? Math.max(longStop, longStopPrev) : longStop;
      let shortStop = m + band;
      const shortStopPrev = fin(v.shortStopLast) ? v.shortStopLast : shortStop;
      shortStop = m < shortStopPrev ? Math.min(shortStop, shortStopPrev) : shortStop;
      v.dir = v.dir === -1 && m > shortStopPrev ? 1 : v.dir === 1 && m < longStopPrev ? -1 : v.dir;
      const pmax = v.dir === 1 ? longStop : shortStop;
      v.longStopLast = longStop;
      v.shortStopLast = shortStop;
      const p = num(pmax);
      const mv = num(m);
      s.pmaxVals[i] = p;
      s.maVals[i] = mv;
      const pm = i > 0 ? s.maVals[i - 1] : NaN;
      const pp = i > 0 ? s.pmaxVals[i - 1] : NaN;
      const ps = i > 0 ? s.src[i - 1] ?? NaN : NaN;
      const sv = srcV ?? NaN;
      const maOver = over(mv, p, pm, pp), maUnder = under(mv, p, pm, pp);
      const pxOver = over(sv, p, ps, pp), pxUnder = under(sv, p, ps, pp);
      if (cfg.showSignalsK && maOver) {
        s.markers.push({ id: "shape0", time: t, position: "atPriceBottom", price: p * 0.995, shape: "labelUp", color: GREEN, text: "Buy", textColor: "#FFFFFF", size: "tiny" });
      }
      if (cfg.showSignalsK && maUnder) {
        s.markers.push({ id: "shape1", time: t, position: "atPriceTop", price: p * 1.005, shape: "labelDown", color: RED, text: "Sell", textColor: "#FFFFFF", size: "tiny" });
      }
      if (cfg.showSignalsC && pxOver) {
        s.markers.push({ id: "shape2", time: t, position: "atPriceBottom", price: p * 0.995, shape: "labelUp", color: BLUE_LABEL, text: "Buy", textColor: "#FFFFFF", size: "tiny" });
      }
      if (cfg.showSignalsC && pxUnder) {
        s.markers.push({ id: "shape3", time: t, position: "atPriceTop", price: p * 1.005, shape: "labelDown", color: BLUE_LABEL, text: "Sell", textColor: "#FFFFFF", size: "tiny" });
      }
      s.upFillColors[i] = cfg.highlighting && mv > p ? UP_FILL : NO_FILL;
      s.downFillColors[i] = cfg.highlighting && mv < p ? DOWN_FILL : NO_FILL;
      s.plot0[i] = { time: t, value: p };
      s.plot1[i] = { time: t, value: cfg.showSupport ? mv : NaN };
      s.plot2[i] = { time: t, value: (b.open + b.high + b.low + b.close) / 4 };
      const flags = [maOver || maUnder, maOver, maUnder, pxOver || pxUnder, pxOver, pxUnder];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot2", plot2: "plot0", options: { title: "UpTrend Highligter", color: UP_FILL }, colors: s.upFillColors.slice() },
          { plot1: "plot2", plot2: "plot0", options: { title: "DownTrend Highligter", color: DOWN_FILL }, colors: s.downFillColors.slice() }
        ],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => !!f[n - 1]))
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
  { id: "alert0", title: "Cross Alert", message: "PMax - Moving Avg Crossing!" },
  { id: "alert1", title: "Crossover Alarm", message: "Moving Avg BUY SIGNAL!" },
  { id: "alert2", title: "Crossunder Alarm", message: "Moving Avg SELL SIGNAL!" },
  { id: "alert3", title: "Price Cross Alert", message: "PMax - Price Crossing!" },
  { id: "alert4", title: "Price Crossover Alarm", message: "PRICE OVER PMax - BUY SIGNAL!" },
  { id: "alert5", title: "Price Crossunder Alarm", message: "PRICE UNDER PMax - SELL SIGNAL!" }
];
var ProfitMaximizer = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ProfitMaximizer,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
