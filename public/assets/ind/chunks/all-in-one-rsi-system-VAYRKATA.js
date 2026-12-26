import {
  PivotStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/all-in-one-rsi-system.ts
import { taStep, color } from "oakscriptjs";
var RSI_COL = String(color.rgb(41, 98, 255));
var BASE_COL = String(color.new(color.gray, 80));
var HIDDEN_BULL_COL = String(color.new(color.green, 80));
var HIDDEN_BEAR_COL = String(color.new(color.red, 80));
var defaultInputs = {
  rsiLen: 14,
  src: "close",
  baseLen: 14,
  osStart: 44,
  osExtreme: 25,
  obStart: 70,
  obExtreme: 85,
  showCloud: true,
  cloudOp: 55,
  showBuySell: true,
  buySellUseStoch: false,
  buyOnExtremeOS: true,
  sellOnExtremeOB: true,
  buyOnPurpleExit: true,
  sellOnBlueExit: true,
  showStoch: true,
  stochLen: 14,
  kLen: 3,
  dLen: 3,
  rsiColor: RSI_COL,
  baseColor: BASE_COL,
  cloudBullColor: color.lime,
  cloudBearColor: color.red,
  cloudExtremeOS: color.purple,
  cloudExtremeOB: color.blue,
  bgBandColor: color.blue,
  bgBandOpacity: 92,
  stochKColor: color.orange,
  stochDColor: color.fuchsia,
  stochLineOpacity: 45,
  buyColor: color.green,
  sellColor: color.red,
  labelTextColor: color.white,
  bullDivColor: color.green,
  bearDivColor: color.red,
  hiddenBullDivColor: HIDDEN_BULL_COL,
  hiddenBearDivColor: HIDDEN_BEAR_COL,
  wvfSpikeColor: color.lime,
  wvfNormalColor: color.gray,
  wvfRangeColor: color.orange,
  wvfBandColor: color.aqua,
  lbR: 5,
  lbL: 5,
  rangeUpper: 60,
  rangeLower: 5,
  plotBull: true,
  plotHiddenBull: false,
  plotBear: true,
  plotHiddenBear: false,
  showWVF: true,
  pd: 22,
  bbl: 20,
  mult: 2,
  lb: 50,
  ph: 0.85,
  pl: 1.01,
  hp: false,
  sd: false,
  wvfBase: -60
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Period", defval: 14, min: 1 },
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "baseLen", type: "int", title: "RSI Base EMA", defval: 14 },
  { id: "osStart", type: "float", title: "OS Start (red \u2264)", defval: 44 },
  { id: "osExtreme", type: "float", title: "OS Extreme (purple \u2264)", defval: 25 },
  { id: "obStart", type: "float", title: "OB Start (green \u2265)", defval: 70 },
  { id: "obExtreme", type: "float", title: "OB Extreme (blue \u2265)", defval: 85 },
  { id: "showCloud", type: "bool", title: "Show Cloud", defval: true },
  { id: "cloudOp", type: "int", title: "Cloud Opacity (0=strong)", defval: 55, min: 0, max: 95 },
  { id: "showBuySell", type: "bool", title: "Show BUY/SELL", defval: true },
  { id: "buySellUseStoch", type: "bool", title: "BUY/SELL require Stoch confirmation", defval: false },
  { id: "buyOnExtremeOS", type: "bool", title: "BUY when crosses UP from OS (44)", defval: true },
  { id: "sellOnExtremeOB", type: "bool", title: "SELL when crosses DOWN from OB (70)", defval: true },
  { id: "buyOnPurpleExit", type: "bool", title: "BUY when exits purple (25)", defval: true },
  { id: "sellOnBlueExit", type: "bool", title: "SELL when exits blue (85)", defval: true },
  { id: "showStoch", type: "bool", title: "Show Stoch RSI", defval: true },
  { id: "stochLen", type: "int", title: "Stoch RSI Length", defval: 14 },
  { id: "kLen", type: "int", title: "Stoch K", defval: 3 },
  { id: "dLen", type: "int", title: "Stoch D", defval: 3 },
  { id: "rsiColor", type: "color", title: "RSI Line Color", defval: RSI_COL },
  { id: "baseColor", type: "color", title: "RSI Base (EMA) Color", defval: BASE_COL },
  { id: "cloudBullColor", type: "color", title: "Cloud: Overbought (70-85)", defval: color.lime },
  { id: "cloudBearColor", type: "color", title: "Cloud: Oversold (25-44)", defval: color.red },
  { id: "cloudExtremeOS", type: "color", title: "Cloud: Extreme Oversold (<=25)", defval: color.purple },
  { id: "cloudExtremeOB", type: "color", title: "Cloud: Extreme Overbought (>=85)", defval: color.blue },
  { id: "bgBandColor", type: "color", title: "OB/OS Background Color", defval: color.blue },
  { id: "bgBandOpacity", type: "int", title: "OB/OS Background Opacity", defval: 92, min: 0, max: 100 },
  { id: "stochKColor", type: "color", title: "Stoch RSI %K Color", defval: color.orange },
  { id: "stochDColor", type: "color", title: "Stoch RSI %D Color", defval: color.fuchsia },
  { id: "stochLineOpacity", type: "int", title: "Stoch Lines Opacity", defval: 45, min: 0, max: 100 },
  { id: "buyColor", type: "color", title: "BUY Label Color", defval: color.green },
  { id: "sellColor", type: "color", title: "SELL Label Color", defval: color.red },
  { id: "labelTextColor", type: "color", title: "Label Text Color", defval: color.white },
  { id: "bullDivColor", type: "color", title: "Bull Div Stroke", defval: color.green },
  { id: "bearDivColor", type: "color", title: "Bear Div Stroke", defval: color.red },
  { id: "hiddenBullDivColor", type: "color", title: "Hidden Bull Div Stroke", defval: HIDDEN_BULL_COL },
  { id: "hiddenBearDivColor", type: "color", title: "Hidden Bear Div Stroke", defval: HIDDEN_BEAR_COL },
  { id: "wvfSpikeColor", type: "color", title: "WVF Spike (Green) Color", defval: color.lime },
  { id: "wvfNormalColor", type: "color", title: "WVF Normal (Gray) Color", defval: color.gray },
  { id: "wvfRangeColor", type: "color", title: "WVF Range Lines Color", defval: color.orange },
  { id: "wvfBandColor", type: "color", title: "WVF Bands Color", defval: color.aqua },
  { id: "lbR", type: "int", title: "Pivot Lookback Right", defval: 5, display: "data_window" },
  { id: "lbL", type: "int", title: "Pivot Lookback Left", defval: 5, display: "data_window" },
  { id: "rangeUpper", type: "int", title: "Max of Lookback Range", defval: 60, display: "data_window" },
  { id: "rangeLower", type: "int", title: "Min of Lookback Range", defval: 5, display: "data_window" },
  { id: "plotBull", type: "bool", title: "Plot Bullish", defval: true, display: "data_window" },
  { id: "plotHiddenBull", type: "bool", title: "Plot Hidden Bullish", defval: false, display: "data_window" },
  { id: "plotBear", type: "bool", title: "Plot Bearish", defval: true, display: "data_window" },
  { id: "plotHiddenBear", type: "bool", title: "Plot Hidden Bearish", defval: false, display: "data_window" },
  { id: "showWVF", type: "bool", title: "Show CM_Williams_Vix_Fix (shifted down, ORIGINAL shape)", defval: true },
  { id: "pd", type: "int", title: "WVF LookBack Period Standard Deviation High", defval: 22 },
  { id: "bbl", type: "int", title: "WVF Bollinger Band Length", defval: 20 },
  { id: "mult", type: "float", title: "WVF Bollinger Band Std Dev Up", defval: 2, min: 1, max: 5 },
  { id: "lb", type: "int", title: "WVF Look Back Period Percentile High", defval: 50 },
  { id: "ph", type: "float", title: "WVF Highest Percentile (e.g. 0.90 = 90%)", defval: 0.85, step: 0.01 },
  { id: "pl", type: "float", title: "WVF Lowest Percentile (e.g. 1.10 = 90%)", defval: 1.01, step: 0.01 },
  { id: "hp", type: "bool", title: "WVF Show High/Low Range (Percentile & LookBack)", defval: false },
  { id: "sd", type: "bool", title: "WVF Show Standard Deviation Line", defval: false },
  { id: "wvfBase", type: "float", title: "WVF Vertical Shift (more negative = lower)", defval: -60 }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: RSI_COL, lineWidth: 2 },
  { id: "plot1", title: "RSI Base (EMA)", color: BASE_COL, lineWidth: 1 },
  { id: "plot2", title: "Stoch K", color: String(color.new(color.orange, 45)), lineWidth: 1 },
  { id: "plot3", title: "Stoch D", color: String(color.new(color.fuchsia, 45)), lineWidth: 1 },
  { id: "plot4", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot5", title: "Hidden Bullish", color: HIDDEN_BULL_COL, lineWidth: 2, display: "pane" },
  { id: "plot6", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" },
  { id: "plot7", title: "Hidden Bearish", color: HIDDEN_BEAR_COL, lineWidth: 2, display: "pane" },
  { id: "plot8", title: "WVF Range High", color: color.orange, lineWidth: 1 },
  { id: "plot9", title: "WVF Range Low", color: color.orange, lineWidth: 1 },
  { id: "plot10", title: "Williams Vix Fix (Shifted)", color: color.gray, lineWidth: 2, style: "histogram", histbase: -60 },
  { id: "plot11", title: "WVF Upper Band", color: color.aqua, lineWidth: 1 },
  { id: "plot12", title: "WVF Lower Band", color: color.aqua, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_mid", price: 50, title: "Middle", color: String(color.new("#787B86", 60)), linestyle: "dotted" },
  { id: "hline_ob", price: 70, title: "Overbought", color: String(color.new("#787B86", 70)), linestyle: "dotted" },
  { id: "hline_os", price: 44, title: "Oversold", color: String(color.new("#787B86", 70)), linestyle: "dotted" }
];
var fillConfig = [
  { id: "fill_obos", plot1: "hline_ob", plot2: "hline_os", color: String(color.new(color.blue, 92)), title: "OB/OS Background" }
];
var metadata = {
  title: "ALL-IN-ONE RSI (Cloud + ORIGINAL Divergence + StochRSI + CM_WVF ORIGINAL + BUY/SELL) [Color Settings]",
  shortTitle: "ALL-IN-ONE RSI (Cloud + ORIGINAL Divergence + StochRSI + CM_WVF ORIGINAL + BUY/SELL) [Color Settings]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var WindowExtreme = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  len;
  /** `b` (newer) replaces `a` in the queue: it is as extreme (the preferred zero is kept) */
  replaces(a, b) {
    if (this.lowest)
      return a > b || a === b && !(Object.is(a, -0) && Object.is(b, 0));
    return a < b || a === b && !(Object.is(a, 0) && Object.is(b, -0));
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (this.bars < this.len - 1 || total === 0)
      return NaN;
    const from = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < from)
      h++;
    if (h >= this.ids.length)
      return value;
    const q = this.vals[h];
    if (!own)
      return q;
    return this.lowest ? Math.min(q, value) : Math.max(q, value);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const id = this.kept++;
    while (this.vals.length > this.head && this.replaces(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.ids.pop();
    }
    this.vals.push(v);
    this.ids.push(id);
    while (this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.head = 0;
    }
  }
};
var WindowSum = class {
  values = [];
  p = new Float64Array(16);
  n = 0;
  q = new Float64Array(16);
  qn = 0;
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    this.len = Math.floor(length);
  }
  /** Adds `x` to the partials of `q` exactly (Shewchuk) */
  add(x) {
    let q = this.q;
    const n = this.qn;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = q[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        q[i++] = lo;
      x = hi;
    }
    if (i === q.length) {
      const grown = new Float64Array(q.length * 2);
      grown.set(q);
      this.q = q = grown;
    }
    q[i] = x;
    this.qn = i + 1;
  }
  /** The exact sum of the partials of `q` rounded once (round half to even) */
  round() {
    const p = this.q;
    let n = this.qn;
    if (n === 0)
      return 0;
    let hi = p[--n];
    while (n > 0) {
      const x = hi;
      const y = p[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && p[n - 1] < 0 || lo > 0 && p[n - 1] > 0)) {
          const y2 = lo * 2;
          const x2 = hi + y2;
          if (y2 === x2 - hi)
            hi = x2;
        }
        break;
      }
    }
    return hi;
  }
  step(value) {
    this.stepped = true;
    if (!(this.len >= 1)) {
      this.pending = NaN;
      this.next = NaN;
      return NaN;
    }
    if (value === void 0 || value === null || !Number.isFinite(value)) {
      this.pending = NaN;
      this.next = this.last;
      return this.last;
    }
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    this.q.set(this.p.subarray(0, this.n));
    this.qn = this.n;
    const count = this.values.length;
    if (count >= this.len)
      this.add(-this.values[count - this.len]);
    this.add(value);
    this.pending = value;
    this.next = count + 1 >= this.len ? this.round() : NaN;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (Number.isNaN(this.pending))
      return;
    const p = this.p;
    this.p = this.q;
    this.n = this.qn;
    this.q = p;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
var WindowSma = class extends WindowSum {
  div;
  constructor(length) {
    super(length);
    this.div = Math.floor(length);
  }
  step(value) {
    return super.step(value) / this.div;
  }
};
var WindowStdev = class {
  sums;
  squares;
  len;
  constructor(length) {
    this.len = Math.floor(length);
    this.sums = new WindowSum(length);
    this.squares = new WindowSum(length);
  }
  /** The biased variance */
  variance(value) {
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
    if (this.len <= 0)
      return NaN;
    const mean = sum / this.len;
    return sq / this.len - mean * mean;
  }
  step(value) {
    const v = this.variance(value);
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const lbR = cfg.lbR;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const rsiCol = String(color.new(cfg.rsiColor, 0));
  const kCol = String(color.new(cfg.stochKColor, cfg.stochLineOpacity));
  const dCol = String(color.new(cfg.stochDColor, cfg.stochLineOpacity));
  const noneColor = String(color.new(color.white, 100));
  const buyCol = String(color.new(cfg.buyColor, 0));
  const sellCol = String(color.new(cfg.sellColor, 0));
  const textColor = cfg.labelTextColor;
  const obosFill = String(color.new(cfg.bgBandColor, cfg.bgBandOpacity));
  const inRange = (bars_) => cfg.rangeLower <= bars_ && bars_ <= cfg.rangeUpper;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLen),
        base: taStep.ema(cfg.baseLen),
        oscMin: new WindowExtreme(true, cfg.stochLen),
        oscMax: new WindowExtreme(false, cfg.stochLen),
        k: new WindowSma(cfg.kLen),
        d: new WindowSma(cfg.dLen),
        kOverD: taStep.crossover(),
        kUnderD: taStep.crossunder(),
        crossUpOS: taStep.crossover(),
        crossDownOB: taStep.crossunder(),
        exitPurpleUp: taStep.crossover(),
        exitBlueDown: taStep.crossunder(),
        pivotLow: new PivotStep(cfg.lbL, lbR, false),
        pivotHigh: new PivotStep(cfg.lbL, lbR, true),
        hc: new WindowExtreme(false, cfg.pd),
        devW: new WindowStdev(cfg.bbl),
        midW: new WindowSma(cfg.bbl),
        rangeHigh: new WindowExtreme(false, cfg.lb),
        rangeLow: new WindowExtreme(true, cfg.lb),
        osc: [],
        plFound: [],
        phFound: [],
        plots: Array.from({ length: 13 }, () => []),
        cloud: [],
        markers: [],
        steps: [],
        vars: {
          sincePl: NaN,
          sincePh: NaN,
          plOscPrev: NaN,
          plOscLast: NaN,
          plLowPrev: NaN,
          plLowLast: NaN,
          phOscPrev: NaN,
          phOscLast: NaN,
          phHighPrev: NaN,
          phHighLast: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [
        s.rsi,
        s.base,
        s.oscMin,
        s.oscMax,
        s.k,
        s.d,
        s.kOverD,
        s.kUnderD,
        s.crossUpOS,
        s.crossDownOB,
        s.exitPurpleUp,
        s.exitBlueDown,
        s.pivotLow,
        s.pivotHigh,
        s.hc,
        s.devW,
        s.midW,
        s.rangeHigh,
        s.rangeLow
      ];
      s.lists = [s.markers];
      s.series = [s.osc, s.plFound, s.phFound, ...s.plots, s.cloud];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const osc = s.rsi.step(value(b));
      s.osc[i] = osc;
      const base = s.base.step(osc);
      const oscMin = s.oscMin.step(osc);
      const oscMax = s.oscMax.step(osc);
      const stoch100 = (ne(oscMax, oscMin) ? (osc - oscMin) / (oscMax - oscMin) : 0) * 100;
      const K = s.k.step(stoch100);
      const D = s.d.step(K);
      const kOverD = s.kOverD.step(K, D);
      const kUnderD = s.kUnderD.step(K, D);
      const crossUpOS = s.crossUpOS.step(osc, cfg.osStart);
      const crossDownOB = s.crossDownOB.step(osc, cfg.obStart);
      const exitPurpleUp = s.exitPurpleUp.step(osc, cfg.osExtreme);
      const exitBlueDown = s.exitBlueDown.step(osc, cfg.obExtreme);
      const pivotLow = s.pivotLow.step(i, osc);
      const pivotHigh = s.pivotHigh.step(i, osc);
      const o = i - lbR >= 0 ? s.osc[i - lbR] : NaN;
      const lowLbr = i - lbR >= 0 ? bars[i - lbR].low : NaN;
      const highLbr = i - lbR >= 0 ? bars[i - lbR].high : NaN;
      if (i > 0 && s.plFound[i - 1])
        v.sincePl = 0;
      else if (!isNaN(v.sincePl))
        v.sincePl++;
      if (i > 0 && s.phFound[i - 1])
        v.sincePh = 0;
      else if (!isNaN(v.sincePh))
        v.sincePh++;
      const plFound = !isNaN(pivotLow);
      const phFound = !isNaN(pivotHigh);
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      if (plFound) {
        v.plOscPrev = v.plOscLast;
        v.plOscLast = o;
        v.plLowPrev = v.plLowLast;
        v.plLowLast = lowLbr;
      }
      if (phFound) {
        v.phOscPrev = v.phOscLast;
        v.phOscLast = o;
        v.phHighPrev = v.phHighLast;
        v.phHighLast = highLbr;
      }
      const inRangePl = inRange(v.sincePl);
      const inRangePh = inRange(v.sincePh);
      const vwPlOsc = v.plOscPrev;
      const vwPlLow = v.plLowPrev;
      const vwPhOsc = v.phOscPrev;
      const vwPhHigh = v.phHighPrev;
      const oscHL = gt(o, vwPlOsc) && inRangePl;
      const priceLL = lt(lowLbr, vwPlLow);
      const bullCond = cfg.plotBull && priceLL && oscHL && plFound;
      const oscLL = lt(o, vwPlOsc) && inRangePl;
      const priceHL = gt(lowLbr, vwPlLow);
      const hiddenBullCond = cfg.plotHiddenBull && priceHL && oscLL && plFound;
      const oscLH = lt(o, vwPhOsc) && inRangePh;
      const priceHH = gt(highLbr, vwPhHigh);
      const bearCond = cfg.plotBear && priceHH && oscLH && phFound;
      const oscHH = gt(o, vwPhOsc) && inRangePh;
      const priceLH = lt(highLbr, vwPhHigh);
      const hiddenBearCond = cfg.plotHiddenBear && priceLH && oscHH && phFound;
      const hc = s.hc.step(b.close);
      const wvf = (hc - b.low) / hc * 100;
      const sDevW = cfg.mult * s.devW.step(wvf);
      const midLineW = s.midW.step(wvf);
      const lowerBandW = midLineW - sDevW;
      const upperBandW = midLineW + sDevW;
      const rangeHighW = s.rangeHigh.step(wvf) * cfg.ph;
      const rangeLowW = s.rangeLow.step(wvf) * cfg.pl;
      const p = s.plots;
      p[0][i] = { time, value: osc, color: rsiCol };
      p[1][i] = { time, value: base, color: cfg.baseColor };
      p[2][i] = { time, value: cfg.showStoch ? K : NaN, color: kCol };
      p[3][i] = { time, value: cfg.showStoch ? D : NaN, color: dCol };
      if (i >= Math.max(lbR, 0)) {
        const at2 = bars[i - lbR].time;
        p[4][i - lbR] = { time: at2, value: plFound ? fin(o) : NaN, color: bullCond ? cfg.bullDivColor : noneColor };
        p[5][i - lbR] = { time: at2, value: plFound ? fin(o) : NaN, color: hiddenBullCond ? cfg.hiddenBullDivColor : noneColor };
        p[6][i - lbR] = { time: at2, value: phFound ? fin(o) : NaN, color: bearCond ? cfg.bearDivColor : noneColor };
        p[7][i - lbR] = { time: at2, value: phFound ? fin(o) : NaN, color: hiddenBearCond ? cfg.hiddenBearDivColor : noneColor };
      }
      const showHp = cfg.showWVF && cfg.hp;
      const showSd = cfg.showWVF && cfg.sd;
      p[8][i] = { time, value: showHp ? fin(cfg.wvfBase + rangeHighW) : NaN, color: cfg.wvfRangeColor };
      p[9][i] = { time, value: showHp ? fin(cfg.wvfBase + rangeLowW) : NaN, color: cfg.wvfRangeColor };
      p[10][i] = {
        time,
        value: cfg.showWVF ? fin(cfg.wvfBase + wvf) : NaN,
        color: ge(wvf, upperBandW) || ge(wvf, rangeHighW) ? cfg.wvfSpikeColor : cfg.wvfNormalColor
      };
      p[11][i] = { time, value: showSd ? fin(cfg.wvfBase + upperBandW) : NaN, color: cfg.wvfBandColor };
      p[12][i] = { time, value: showSd ? fin(cfg.wvfBase + lowerBandW) : NaN, color: cfg.wvfBandColor };
      if (!cfg.showCloud)
        s.cloud[i] = "transparent";
      else {
        const c = le(osc, cfg.osExtreme) ? cfg.cloudExtremeOS : le(osc, cfg.osStart) ? cfg.cloudBearColor : ge(osc, cfg.obExtreme) ? cfg.cloudExtremeOB : ge(osc, cfg.obStart) ? cfg.cloudBullColor : null;
        s.cloud[i] = c === null ? "transparent" : String(color.new(c, cfg.cloudOp));
      }
      const stochBull = kOverD && lt(K, 20);
      const stochBear = kUnderD && gt(K, 80);
      const buyCond = cfg.buyOnExtremeOS && crossUpOS || cfg.buyOnPurpleExit && exitPurpleUp;
      const sellCond = cfg.sellOnExtremeOB && crossDownOB || cfg.sellOnBlueExit && exitBlueDown;
      const buyFinal = cfg.showBuySell && buyCond && (!cfg.buySellUseStoch || stochBull);
      const sellFinal = cfg.showBuySell && sellCond && (!cfg.buySellUseStoch || stochBear);
      if (buyFinal && !isNaN(osc)) {
        s.markers.push({
          id: "shape0",
          time,
          position: "atPriceBottom",
          price: osc,
          shape: "labelUp",
          color: buyCol,
          text: "BUY",
          textColor,
          size: "small"
        });
      }
      if (sellFinal && !isNaN(osc)) {
        s.markers.push({
          id: "shape1",
          time,
          position: "atPriceTop",
          price: osc,
          shape: "labelDown",
          color: sellCol,
          text: "SELL",
          textColor,
          size: "small"
        });
      }
      const price = o;
      if (i - lbR < 0 || isNaN(price))
        return;
      const at = bars[i - lbR].time;
      if (bullCond) {
        s.markers.push({
          id: "shape2",
          time: at,
          position: "atPriceBottom",
          price,
          shape: "labelUp",
          color: cfg.bullDivColor,
          text: " Bull ",
          textColor
        });
      }
      if (hiddenBullCond) {
        s.markers.push({
          id: "shape3",
          time: at,
          position: "atPriceBottom",
          price,
          shape: "labelUp",
          color: cfg.bullDivColor,
          text: " H Bull ",
          textColor
        });
      }
      if (bearCond) {
        s.markers.push({
          id: "shape4",
          time: at,
          position: "atPriceTop",
          price,
          shape: "labelDown",
          color: cfg.bearDivColor,
          text: " Bear ",
          textColor
        });
      }
      if (hiddenBearCond) {
        s.markers.push({
          id: "shape5",
          time: at,
          position: "atPriceTop",
          price,
          shape: "labelDown",
          color: cfg.bearDivColor,
          text: " H Bear ",
          textColor
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      const divCount = Math.max(0, n - Math.max(lbR, 0));
      s.plots.forEach((pts, k) => {
        plots[`plot${k}`] = k >= 4 && k <= 7 ? pts.slice(0, divCount) : pts.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 50, options: { title: "Middle", color: String(color.new("#787B86", 60)), linestyle: "dotted" } },
          { value: cfg.obStart, options: { title: "Overbought", color: String(color.new("#787B86", 70)), linestyle: "dotted" } },
          { value: cfg.osStart, options: { title: "Oversold", color: String(color.new("#787B86", 70)), linestyle: "dotted" } }
        ],
        fills: [
          // fill(pOsc, pBase, color = showCloud ? cloudColor : na)
          { plot1: "plot0", plot2: "plot1", colors: s.cloud.slice() },
          // fill(obLine, osLine, title = "OB/OS Background", color = color.new(bgBandColor, bgBandOpacity))
          { plot1: "hline_ob", plot2: "hline_os", options: { title: "OB/OS Background" }, colors: new Array(n).fill(obosFill) }
        ],
        markers: s.markers.slice()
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
var AllInOneRsiSystem = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  AllInOneRsiSystem,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
