import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smart-money-volume-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  mode: "Net",
  indexPeriod: 25,
  volumeFlowPeriod: 14,
  normalizationPeriod: 500,
  highInterestThreshold: 0.9,
  upColor: "#00ffbb",
  secondaryUpColor: "#008461",
  downColor: "#ff1100",
  secondaryDownColor: "#840900"
};
var inputConfig = [
  { id: "mode", type: "string", title: "Display Mode", defval: "Net", options: ["Compare", "Net"], group: "Settings" },
  { id: "indexPeriod", type: "int", title: "Index Period", defval: 25, min: 1, group: "Settings" },
  { id: "volumeFlowPeriod", type: "int", title: "Volume Flow Period", defval: 14, min: 1, group: "Settings" },
  { id: "normalizationPeriod", type: "int", title: "Normalization Period", defval: 500, min: 1, group: "Settings" },
  { id: "highInterestThreshold", type: "float", title: "High Interest Threshold", defval: 0.9, min: 0.01, max: 0.99, step: 0.05, group: "Settings" },
  { id: "upColor", type: "color", title: "Up Color", defval: "#00ffbb", group: "Colors" },
  { id: "secondaryUpColor", type: "color", title: "Secondary Up Color", defval: "#008461", group: "Colors" },
  { id: "downColor", type: "color", title: "Down Color", defval: "#ff1100", group: "Colors" },
  { id: "secondaryDownColor", type: "color", title: "Secondary Down Color", defval: "#840900", group: "Colors" }
];
var LAYERS = [[1, 80], [0.8, 75], [0.6, 65], [0.4, 50], [0.2, 45]];
var LAYER_NAMES = ["100", "80", "60", "40", "20"];
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Top Limit", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Bottom Limit", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot3", title: "High Buy Threshold", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot4", title: "High Sell Threshold", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Buy Interest", color: "#00ffbb", lineWidth: 1, style: "linebr" },
  { id: "plot6", title: "Sell Interest", color: "#ff1100", lineWidth: 1, style: "linebr" },
  ...LAYERS.map(([, t], k) => ({
    id: `plot${7 + k}`,
    title: `Net Buy ${LAYER_NAMES[k]}`,
    color: String(color.new("#008461", t)),
    lineWidth: 4,
    style: "columns"
  })),
  { id: "plot12", title: "Net Buy Line", color: String(color.new("#00ffbb", 20)), lineWidth: 1, style: "linebr" },
  ...LAYERS.map(([, t], k) => ({
    id: `plot${13 + k}`,
    title: `Net Sell ${LAYER_NAMES[k]}`,
    color: String(color.new("#840900", t)),
    lineWidth: 4,
    style: "columns"
  })),
  { id: "plot18", title: "Net Sell Line", color: String(color.new("#ff1100", 20)), lineWidth: 1, style: "linebr" },
  { id: "plot19", title: "Price Tracking line", color: String(color.new("#DBDBDB", 85)), lineWidth: 1, forceOverlay: true }
];
var metadata = {
  title: "Smart Money Volume Index [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Smart Money",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function volumeIndex(prevIndex, c, prevC, v, prevV, up) {
  const prev = !prevIndex ? 1 : prevIndex;
  let value = prev;
  if (c && prevC) {
    if (up ? v > prevV : v < prevV)
      value = prev + (c - prevC) / prevC * prev;
  }
  return value;
}
var WindowHighest = class {
  len;
  values = [];
  /** Indices into `values`, their values decreasing (a -0 after a +0 is kept) */
  deque = [];
  head = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  constructor(length) {
    taStep.highest().step(NaN, length);
    this.len = Math.trunc(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const count = this.values.length;
    if (this.bars < this.len - 1 || count + (own ? 1 : 0) === 0)
      return NaN;
    const first = count - (own ? this.len - 1 : this.len);
    let h = this.head;
    if (h < this.deque.length && this.deque[h] < first)
      h++;
    if (h >= this.deque.length)
      return value;
    const best = this.values[this.deque[h]];
    return own ? Math.max(value, best) : best;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const d = this.deque;
    while (d.length > this.head) {
      const last = this.values[d[d.length - 1]];
      if (last < v || last === v && !(Object.is(v, -0) && Object.is(last, 0)))
        d.pop();
      else
        break;
    }
    d.push(this.values.length);
    this.values.push(v);
    const first = this.values.length - this.len;
    while (this.head < d.length && d[this.head] < first)
      this.head++;
    if (this.head > 1024 && this.head * 2 > d.length) {
      const base = d[this.head];
      this.values = this.values.slice(base);
      this.deque = d.slice(this.head).map((k) => k - base);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const compare = cfg.mode === "Compare";
  const net = cfg.mode === "Net";
  const thr = cfg.highInterestThreshold;
  const num = (v) => Number.isFinite(v) ? v : NaN;
  const upLayer = LAYERS.map(([, transparency]) => String(color.new(cfg.secondaryUpColor, transparency)));
  const downLayer = LAYERS.map(([, transparency]) => String(color.new(cfg.secondaryDownColor, transparency)));
  const upLine = String(color.new(cfg.upColor, 20));
  const downLine = String(color.new(cfg.downColor, 20));
  let CHART_FG = "";
  let CHART_BG = "";
  let priceColor = "";
  return {
    init(_bars, chart) {
      CHART_FG = foregroundColorOf(chart);
      CHART_BG = backgroundColorOf(chart);
      priceColor = String(color.new(CHART_FG, 85));
      const s = {
        pviEma: taStep.ema(255),
        nviEma: taStep.ema(255),
        drsiStep: taStep.rsi(cfg.volumeFlowPeriod),
        srsiStep: taStep.rsi(cfg.volumeFlowPeriod),
        sumBuy: taStep.sum(),
        sumSell: taStep.sum(),
        peakStep: new WindowHighest(cfg.normalizationPeriod),
        plots: Array.from({ length: 20 }, () => []),
        buyTop: [],
        sellTop: [],
        topActive: [],
        botActive: [],
        candles: [],
        sigBuy: [],
        sigSell: [],
        flags: Array.from({ length: 10 }, () => []),
        times: Array.from({ length: 10 }, () => []),
        steps: [],
        vars: { pvi: NaN, nvi: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.pviEma, s.nviEma, s.drsiStep, s.srsiStep, s.sumBuy, s.sumSell, s.peakStep];
      s.lists = s.times;
      s.series = [...s.plots, s.buyTop, s.sellTop, s.topActive, s.botActive, s.candles, s.sigBuy, s.sigSell, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const time = b.time;
      const prevC = i === 0 ? NaN : bars[i - 1].close;
      const vol = b.volume ?? NaN;
      const pv = i === 0 ? NaN : bars[i - 1].volume ?? NaN;
      const prevV = i === 0 || Number.isNaN(pv) ? 0 : pv;
      v.pvi = volumeIndex(v.pvi, b.close, prevC, vol, prevV, true);
      v.nvi = volumeIndex(v.nvi, b.close, prevC, vol, prevV, false);
      const drsi = s.drsiStep.step(v.pvi - s.pviEma.step(v.pvi));
      const srsi = s.srsiStep.step(v.nvi - s.nviEma.step(v.nvi));
      const sumsBuy = s.sumBuy.step(srsi / drsi, cfg.indexPeriod);
      const sumsSell = s.sumSell.step((100 - srsi) / (100 - drsi), cfg.indexPeriod);
      const peak = s.peakStep.step(isNaN(sumsBuy) || isNaN(sumsSell) ? NaN : Math.max(sumsBuy, sumsSell));
      const indexBuy = sumsBuy / peak;
      const indexSell = sumsSell / peak;
      const netIndex = indexBuy - indexSell;
      const plotBuy = compare ? indexBuy : NaN;
      const plotSell = compare ? -indexSell : NaN;
      const nUp = net && gt(netIndex, 0) ? netIndex : NaN;
      const nDn = net && lt(netIndex, 0) ? netIndex : NaN;
      const p = s.plots;
      p[0][i] = { time, value: 0 };
      p[1][i] = { time, value: 1 };
      p[2][i] = { time, value: -1 };
      p[3][i] = { time, value: thr };
      p[4][i] = { time, value: -thr };
      p[5][i] = { time, value: num(plotBuy), color: cfg.upColor };
      p[6][i] = { time, value: num(plotSell), color: cfg.downColor };
      for (let k = 0; k < LAYERS.length; k++) {
        const factor = LAYERS[k][0];
        p[7 + k][i] = { time, value: num(nUp * factor), color: upLayer[k] };
        p[13 + k][i] = { time, value: num(nDn * factor), color: downLayer[k] };
      }
      p[12][i] = { time, value: num(nUp), color: upLine };
      p[18][i] = { time, value: num(nDn), color: downLine };
      p[19][i] = { time, value: num(b.close), color: priceColor };
      s.topActive[i] = gt(compare ? indexBuy : netIndex, 0.7);
      s.botActive[i] = lt(compare ? -indexSell : netIndex, -0.7);
      s.buyTop[i] = num(plotBuy);
      s.sellTop[i] = num(plotSell);
      let candleColor;
      if (net) {
        const absNet = Math.abs(netIndex);
        candleColor = isNaN(absNet) ? null : String(color.from_gradient(absNet, 0, 1, CHART_BG, gt(netIndex, 0) ? cfg.upColor : cfg.downColor));
      } else {
        candleColor = gt(indexBuy, thr) ? cfg.upColor : gt(indexSell, thr) ? cfg.downColor : null;
      }
      const c = candleColor ?? "transparent";
      s.candles[i] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: c,
        wickColor: c,
        borderColor: c,
        forceOverlay: true
      };
      const sb = num(compare ? indexBuy : netIndex);
      const ss = num(compare ? indexSell : -netIndex);
      s.sigBuy[i] = sb;
      s.sigSell[i] = ss;
      const pb = i > 0 ? s.sigBuy[i - 1] : NaN;
      const ps = i > 0 ? s.sigSell[i - 1] : NaN;
      const f = s.flags;
      f[0][i] = sb > thr && pb <= thr;
      f[1][i] = ss > thr && ps <= thr;
      f[2][i] = sb < thr && pb >= thr;
      f[3][i] = ss < thr && ps >= thr;
      f[4][i] = sb > 0 && pb <= 0;
      f[5][i] = sb < 0 && pb >= 0;
      f[6][i] = ss > 0 && ps <= 0;
      f[7][i] = ss < 0 && ps >= 0;
      f[8][i] = sb > 0.7 && pb <= 0.7;
      f[9][i] = sb < 0.7 && pb >= 0.7;
      for (let k = 0; k < 10; k++)
        if (f[k][i])
          s.times[k].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (v) => new Array(n).fill(v);
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const fg = (transparency) => String(color.new(CHART_FG, transparency));
      const fg30 = fg(30);
      const fg45 = fg(45);
      const fg60 = fg(60);
      const fg90 = fg(90);
      const fills = [
        // fill(thresh_up, top, 1, thr, top_active ? fg 45 : fg 90, top_active ? fg 30 : fg 60)
        {
          plot1: "plot3",
          plot2: "plot1",
          gradient: {
            topValue: constant(1),
            bottomValue: constant(thr),
            topColor: s.topActive.map((on) => on ? fg45 : fg90),
            bottomColor: s.topActive.map((on) => on ? fg30 : fg60)
          }
        },
        // fill(thresh_down, low_, -thr, -1, bot_active ? fg 30 : fg 60, bot_active ? fg 45 : fg 90)
        {
          plot1: "plot4",
          plot2: "plot2",
          gradient: {
            topValue: constant(-thr),
            bottomValue: constant(-1),
            topColor: s.botActive.map((on) => on ? fg30 : fg60),
            bottomColor: s.botActive.map((on) => on ? fg45 : fg90)
          }
        },
        // fill(bottom, i_buy, plot_buy, 0, green, chart.bg_color)
        {
          plot1: "plot0",
          plot2: "plot5",
          gradient: { topValue: s.buyTop.slice(), bottomValue: constant(0), topColor: constant(cfg.upColor), bottomColor: constant(CHART_BG) }
        },
        // fill(bottom, i_sell, plot_sell, 0, red, chart.bg_color)
        {
          plot1: "plot0",
          plot2: "plot6",
          gradient: { topValue: s.sellTop.slice(), bottomValue: constant(0), topColor: constant(cfg.downColor), bottomColor: constant(CHART_BG) }
        }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        plotCandles: { smartMoneyCandles: s.candles.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "High Smart Money Buy Interest", message: "Alert Fired!" },
  { id: "alert1", title: "High Smart Money Sell Interest", message: "Alert Fired!" },
  { id: "alert2", title: "Smart Money Buy Interest no longer high", message: "Alert Fired!" },
  { id: "alert3", title: "Smart Money Sell Interest no longer high", message: "Alert Fired!" },
  { id: "alert4", title: "Smart Money Buy Interest turned positive", message: "Alert Fired!" },
  { id: "alert5", title: "Smart Money Buy Interest turned negative", message: "Alert Fired!" },
  { id: "alert6", title: "Smart Money Sell Interest turned positive", message: "Alert Fired!" },
  { id: "alert7", title: "Smart Money Sell Interest turned negative", message: "Alert Fired!" },
  { id: "alert8", title: "Smart Money Buy Interest entered high zone", message: "Alert Fired!" },
  { id: "alert9", title: "Smart Money Buy Interest exited high zone", message: "Alert Fired!" }
];
var SmartMoneyVolumeIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmartMoneyVolumeIndex,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
