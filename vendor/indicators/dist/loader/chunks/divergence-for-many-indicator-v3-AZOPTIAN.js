import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/divergence-for-many-indicator-v3.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  lb: 5,
  rb: 5,
  showHidden: false,
  checkCut: true,
  showNumber: true,
  showNames: false,
  showPivot: false,
  changeWidth: true,
  showLimit: 1,
  calcMacd: true,
  calcMacdHist: true,
  calcRsi: true,
  calcStoch: true,
  calcCci: true,
  calcMom: true,
  calcObv: true,
  calcDiosc: true,
  calcVwmacd: true,
  calcCmf: true,
  calcMfi: true
};
var inputConfig = [
  { id: "lb", type: "int", title: "Left Bars", defval: 5, min: 1 },
  { id: "rb", type: "int", title: "Right Bars", defval: 5, min: 1 },
  { id: "showHidden", type: "bool", title: "Show Hidden Divergences", defval: false },
  { id: "checkCut", type: "bool", title: "Check Cut-Through in indicators !", defval: true },
  { id: "showNumber", type: "bool", title: "Show Divergence Number", defval: true },
  { id: "showNames", type: "bool", title: "Show Indicator Names", defval: false },
  { id: "showPivot", type: "bool", title: "Show Pivot Points", defval: false },
  { id: "changeWidth", type: "bool", title: "Change Width by Number of Divergence", defval: true },
  { id: "showLimit", type: "int", title: "Minimum Number of Divergence", defval: 1, min: 1, max: 11 },
  { id: "calcMacd", type: "bool", title: "MACD", defval: true },
  { id: "calcMacdHist", type: "bool", title: "MACD Histogram", defval: true },
  { id: "calcRsi", type: "bool", title: "RSI", defval: true },
  { id: "calcStoch", type: "bool", title: "Stochastic", defval: true },
  { id: "calcCci", type: "bool", title: "CCI", defval: true },
  { id: "calcMom", type: "bool", title: "Momentum", defval: true },
  { id: "calcObv", type: "bool", title: "OBV", defval: true },
  { id: "calcDiosc", type: "bool", title: "Diosc", defval: true },
  { id: "calcVwmacd", type: "bool", title: "VWmacd", defval: true },
  { id: "calcCmf", type: "bool", title: "Chaikin Money Flow", defval: true },
  { id: "calcMfi", type: "bool", title: "Money Flow Index", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Divergence for many indicator v3",
  shortTitle: "Divergence for many indicator v3",
  overlay: true
};
var MAX_LINES = 50;
var MAX_LABELS = 50;
var RED = "#FF5252";
var LIME = "#00E676";
var WHITE = "#FFFFFF";
var BLACK = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
var truthy = (x) => !Number.isNaN(x) && x !== 0;
function range(from, to) {
  const out = [];
  if (to >= from)
    for (let x = from; x <= to; x++)
      out.push(x);
  else
    for (let x = from; x >= to; x--)
      out.push(x);
  return out;
}
var Registry = class {
  constructor(max, held) {
    this.max = max;
    this.held = held;
  }
  live = [];
  create(data) {
    const obj = { data, deleted: false };
    this.live.push(obj);
    if (this.live.length > this.max + 5) {
      let excess = this.live.length - this.max;
      this.live = this.live.filter((o) => {
        if (excess <= 0 || o === obj || this.held(o))
          return true;
        excess--;
        o.deleted = true;
        return false;
      });
    }
    return obj;
  }
  delete(obj) {
    if (!obj || obj.deleted)
      return;
    obj.deleted = true;
    this.live.splice(this.live.indexOf(obj), 1);
  }
};
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { lb, rb, showHidden, checkCut } = cfg;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const closeSeries = new Series(bars, (b) => b.close);
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const volumeSeries = new Series(bars, (b) => b.volume ?? NaN);
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const volume = bars.map((b) => b.volume ?? NaN);
  const rsi = A(ta.rsi(closeSeries, 14));
  const [macdS, , histS] = ta.macd(closeSeries, 12, 26, 9);
  const macd = A(macdS);
  const deltamacd = A(histS);
  const moment = A(ta.mom(closeSeries, 10));
  const cci = A(ta.cci(closeSeries, 10));
  const obv = A(ta.obv(bars));
  const stk = A(ta.sma(ta.stoch(closeSeries, highSeries, lowSeries, 14), 3));
  const di = bars.map((_b, i) => i > 0 ? high[i] - high[i - 1] - -(low[i] - low[i - 1]) : NaN);
  const trur = A(ta.rma(ta.tr(bars, false), 14));
  const diRma = A(ta.rma(S(di), 14));
  const diosc = new Array(n);
  for (let i = 0; i < n; i++) {
    const v = 100 * diRma[i] / trur[i];
    diosc[i] = !Number.isNaN(v) ? v : i > 0 ? diosc[i - 1] : NaN;
  }
  const maFast = A(ta.vwma(closeSeries, 12, volumeSeries));
  const maSlow = A(ta.vwma(closeSeries, 26, volumeSeries));
  const vwmacd = maFast.map((v, i) => v - maSlow[i]);
  const cmfv = bars.map((_b, i) => (close[i] - low[i] - (high[i] - close[i])) / (high[i] - low[i]) * volume[i]);
  const cmfNum = A(ta.sma(S(cmfv), 21));
  const cmfDen = A(ta.sma(volumeSeries, 21));
  const cmf = cmfNum.map((v, i) => v / cmfDen[i]);
  const mfi = A(ta.mfi(closeSeries, 14, volumeSeries));
  const indicators = [
    { on: cfg.calcRsi, values: rsi, name: "RSI" },
    { on: cfg.calcMacd, values: macd, name: "MACD" },
    { on: cfg.calcMacdHist, values: deltamacd, name: "MACD Hist" },
    { on: cfg.calcMom, values: moment, name: "Momentum" },
    { on: cfg.calcCci, values: cci, name: "CCI" },
    { on: cfg.calcObv, values: obv, name: "OBV" },
    { on: cfg.calcStoch, values: stk, name: "Stoch" },
    { on: cfg.calcDiosc, values: diosc, name: "Diosc" },
    { on: cfg.calcVwmacd, values: vwmacd, name: "VWMacd" },
    { on: cfg.calcCmf, values: cmf, name: "CMF" },
    { on: cfg.calcMfi, values: mfi, name: "MFI" }
  ];
  const top = A(ta.pivothigh(highSeries, lb, rb));
  const bot = A(ta.pivotlow(lowSeries, lb, rb));
  const newTop = A(ta.pivothigh(highSeries, lb, 0));
  const newBot = A(ta.pivotlow(lowSeries, lb, 0));
  const at = (a, i, k) => i - k >= 0 && k >= 0 ? a[i - k] : NaN;
  const noCut = (indi, i, len, side) => {
    const diff = (indi[i] - nz(at(indi, i, len))) / len;
    let ln = indi[i] - diff;
    for (const x of range(1, len - 1)) {
      const v = nz(at(indi, i, x));
      if (side === 1 ? gt(v, ln) : lt(v, ln))
        return false;
      ln -= diff;
    }
    return true;
  };
  const divergences = (i, count, side) => {
    const names = [];
    for (const { on, values, name } of indicators) {
      if (!on)
        continue;
      const then = at(values, i, count);
      const now = values[i];
      const regular = side === 1 ? gt(then, now) : lt(then, now);
      const hidden = side === 1 ? lt(then, now) : gt(then, now);
      if (!(showHidden ? hidden : regular))
        continue;
      if (checkCut && !noCut(values, i, count, side))
        continue;
      names.push(name);
    }
    return names;
  };
  const textOf = (names) => names.map((name) => name + "\n").join("");
  const shown = (count) => count >= cfg.showLimit || 0 >= cfg.showLimit;
  let divLineHigh = null;
  let divLabelHigh = null;
  let divLineLow = null;
  let divLabelLow = null;
  const lineRegistry = new Registry(MAX_LINES, (o) => o === divLineHigh || o === divLineLow);
  const labelRegistry = new Registry(MAX_LABELS, (o) => o === divLabelHigh || o === divLabelLow);
  const widthOf = (count) => !cfg.changeWidth ? 2 : count <= 2 ? 2 : count <= 5 ? 3 : count <= 8 ? 4 : 5;
  const markers = [];
  const posFlags = [], negFlags = [], hposFlags = [], hnegFlags = [];
  let topc = 0;
  let botc = 0;
  let newAreaHigh = false;
  let newAreaLow = false;
  for (let i = 0; i < n; i++) {
    const isTop = truthy(top[i]);
    const isBot = truthy(bot[i]);
    if (cfg.showPivot && i - rb >= 0) {
      if (isTop) {
        markers.push({ time: bars[i - rb].time, position: "aboveBar", shape: "labelDown", color: WHITE, text: "[PH]", textColor: BLACK });
      }
      if (isBot) {
        markers.push({ time: bars[i - rb].time, position: "belowBar", shape: "labelDown", color: WHITE, text: "[PL]", textColor: BLACK });
      }
    }
    topc = isTop ? lb : topc + 1;
    botc = isBot ? lb : botc + 1;
    const nt = newTop[i];
    const highThen = at(high, i, topc);
    let emptyHigh = true;
    if (!Number.isNaN(nt) && (gt(nt, highThen) && !showHidden || lt(nt, highThen) && showHidden)) {
      const diff = (nt - highThen) / topc;
      let hline = nt - diff;
      for (const x of range(1, topc - 1)) {
        if (gt(at(close, i, x), hline)) {
          emptyHigh = false;
          break;
        }
        hline -= diff;
      }
    } else {
      emptyHigh = false;
    }
    const negNames = emptyHigh && !Number.isNaN(nt) ? divergences(i, topc, 1) : [];
    const negText = textOf(negNames);
    negFlags.push(!showHidden && negNames.length >= cfg.showLimit);
    hnegFlags.push(showHidden && negNames.length >= cfg.showLimit);
    if (isTop)
      newAreaHigh = false;
    if (shown(negNames.length)) {
      if (newAreaHigh) {
        lineRegistry.delete(divLineHigh);
        labelRegistry.delete(divLabelHigh);
      }
      const count = negNames.length;
      divLineHigh = lineRegistry.create({
        time1: bars[i - topc]?.time ?? NaN,
        price1: highThen,
        time2: bars[i].time,
        price2: high[i],
        color: RED,
        width: widthOf(count)
      });
      if (cfg.showNumber || cfg.showNames) {
        const text = (cfg.showNames ? negText : "") + (cfg.showNumber ? String(count) : "");
        divLabelHigh = labelRegistry.create({
          time: bars[i].time,
          price: high[i],
          text,
          color: RED,
          textColor: WHITE,
          style: "label_down",
          yloc: "abovebar"
        });
      }
      newAreaHigh = true;
    }
    const nb = newBot[i];
    const lowThen = at(low, i, botc);
    let emptyLow = true;
    if (!Number.isNaN(nb) && (lt(nb, lowThen) && !showHidden || gt(nb, lowThen) && showHidden)) {
      const diff = (nb - lowThen) / botc;
      let lline = nb - diff;
      for (const x of range(1, botc - 1)) {
        if (lt(at(close, i, x), lline)) {
          emptyLow = false;
          break;
        }
        lline -= diff;
      }
    } else {
      emptyLow = false;
    }
    const posNames = emptyLow && !Number.isNaN(nb) ? divergences(i, botc, -1) : [];
    posFlags.push(!showHidden && posNames.length >= cfg.showLimit);
    hposFlags.push(showHidden && posNames.length >= cfg.showLimit);
    let posText = "";
    for (const name of posNames) {
      posText = (showHidden && name === "CMF" ? negText : posText) + name + "\n";
    }
    if (isBot)
      newAreaLow = false;
    if (shown(posNames.length)) {
      if (newAreaLow) {
        lineRegistry.delete(divLineLow);
        labelRegistry.delete(divLabelLow);
      }
      const count = posNames.length;
      divLineLow = lineRegistry.create({
        time1: bars[i - botc]?.time ?? NaN,
        price1: lowThen,
        time2: bars[i].time,
        price2: low[i],
        color: LIME,
        width: widthOf(count)
      });
      if (cfg.showNumber || cfg.showNames) {
        const text = (cfg.showNames ? posText : "") + (cfg.showNumber ? String(count) : "");
        divLabelLow = labelRegistry.create({
          time: bars[i].time,
          price: low[i],
          text,
          color: LIME,
          textColor: BLACK,
          style: "label_up",
          yloc: "belowbar"
        });
      }
      newAreaLow = true;
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines: lineRegistry.live.map((l) => l.data),
    labels: labelRegistry.live.map((l) => l.data),
    alerts: alertStates(alertConditions, bars, [posFlags, negFlags, hposFlags, hnegFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Positive Divergence", message: "Positive Divergence" },
  { id: "alert1", title: "Negative Divergence", message: "Negative Divergence" },
  { id: "alert2", title: "Positive Hidden Divergence", message: "Positive Hidden Divergence" },
  { id: "alert3", title: "Negative Hidden Divergence", message: "Negative Hidden Divergence" }
];
var DivergenceForManyIndicatorV3 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DivergenceForManyIndicatorV3,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
