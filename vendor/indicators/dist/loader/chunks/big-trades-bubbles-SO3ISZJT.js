import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/big-trades-bubbles.ts
import { taStep, color } from "oakscriptjs";
var BUY_COLOR = String(color.new(color.lime, 51));
var SELL_COLOR = String(color.new(color.red, 51));
var ABS_BUY_COLOR = String(color.new(color.aqua, 0));
var ABS_SELL_COLOR = String(color.new(color.orange, 0));
var DP_BUY_COLOR = String(color.new(color.green, 0));
var DP_SELL_COLOR = String(color.new(color.maroon, 0));
var defaultInputs = {
  lookback: 2,
  sigmaBase: 1.5,
  showWeak: true,
  buyColor: BUY_COLOR,
  sellColor: SELL_COLOR,
  posMode: "Inside Candle",
  minBodyRatio: 0.15,
  useVolFilter: false,
  showAbsorption: true,
  absBodyMax: 0.55,
  absBuyColor: ABS_BUY_COLOR,
  absSellColor: ABS_SELL_COLOR,
  showDeepPressure: true,
  dpLen: 10,
  dpEmaLen: 20,
  dpBuyColor: DP_BUY_COLOR,
  dpSellColor: DP_SELL_COLOR
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback", defval: 2, min: 1 },
  { id: "sigmaBase", type: "float", title: "Base Sigma Threshold", defval: 1.5, min: 0.5, step: 0.1 },
  { id: "showWeak", type: "bool", title: "Show Weak Signals", defval: true },
  { id: "buyColor", type: "color", title: "Buy Bubble", defval: BUY_COLOR },
  { id: "sellColor", type: "color", title: "Sell Bubble", defval: SELL_COLOR },
  { id: "posMode", type: "string", title: "Bubble Position", defval: "Inside Candle", options: ["Inside Candle", "Above/Below Candle"] },
  { id: "minBodyRatio", type: "float", title: "Min Body/Range Filter", defval: 0.15, min: 0, max: 1, step: 0.01 },
  { id: "useVolFilter", type: "bool", title: "Require Volume > Average", defval: false },
  { id: "showAbsorption", type: "bool", title: "Show Absorption Bars", defval: true },
  { id: "absBodyMax", type: "float", title: "Max Body/Range For Absorption", defval: 0.55, min: 0.05, max: 1, step: 0.01 },
  { id: "absBuyColor", type: "color", title: "Bull Absorption Color", defval: ABS_BUY_COLOR },
  { id: "absSellColor", type: "color", title: "Bear Absorption Color", defval: ABS_SELL_COLOR },
  { id: "showDeepPressure", type: "bool", title: "Show Deep Pressure", defval: true },
  { id: "dpLen", type: "int", title: "Deep Pressure Length", defval: 10, min: 2, max: 20 },
  { id: "dpEmaLen", type: "int", title: "Pressure EMA Length", defval: 20, min: 1, max: 20 },
  { id: "dpBuyColor", type: "color", title: "Deep Buy Color", defval: DP_BUY_COLOR },
  { id: "dpSellColor", type: "color", title: "Deep Sell Color", defval: DP_SELL_COLOR }
];
var plotConfig = [
  { id: "plot0", title: "Close", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Real-Time Big Trades Bubbles & Absorbtions & Deep Pressure",
  shortTitle: "BigTrades & Absorption & Presure",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var Partials = class {
  p = new Float64Array(32);
  n = 0;
  copyFrom(o) {
    if (this.p.length < o.p.length)
      this.p = new Float64Array(o.p.length);
    this.p.set(o.p.subarray(0, o.n));
    this.n = o.n;
  }
  add(x) {
    const p = this.p;
    const n = this.n;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = p[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        p[i++] = lo;
      x = hi;
    }
    if (i === p.length) {
      const grown = new Float64Array(p.length * 2);
      grown.set(p);
      this.p = grown;
    }
    this.p[i] = x;
    this.n = i + 1;
  }
  /** The exact sum rounded once (round half to even) */
  round() {
    const p = this.p;
    let n = this.n;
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
};
var WindowSum = class {
  constructor(length) {
    this.length = length;
  }
  values = [];
  kept = new Partials();
  next = new Partials();
  last = NaN;
  pendingX = NaN;
  pendingSum = NaN;
  stepped = false;
  step(x) {
    this.stepped = true;
    this.pendingX = x;
    if (!Number.isFinite(x))
      return this.pendingSum = this.last;
    const q = this.next;
    q.copyFrom(this.kept);
    const count = this.values.length;
    if (count >= this.length)
      q.add(-this.values[count - this.length]);
    q.add(x);
    return this.pendingSum = count + 1 >= this.length ? q.round() : NaN;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.pendingSum;
    if (!Number.isFinite(this.pendingX))
      return;
    const k = this.kept;
    this.kept = this.next;
    this.next = k;
    this.values.push(this.pendingX);
    if (this.values.length > this.length + 4096)
      this.values = this.values.slice(-this.length);
  }
};
function stdev(sum, sq, len) {
  const mean = sum / len;
  const v = sq / len - mean * mean;
  return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const inside = cfg.posMode === "Inside Candle";
  const strong = cfg.sigmaBase + 1.5;
  const large = cfg.sigmaBase + 3;
  return {
    init() {
      const sumBuy = new WindowSum(cfg.lookback);
      const sqBuy = new WindowSum(cfg.lookback);
      const sumSell = new WindowSum(cfg.lookback);
      const sqSell = new WindowSum(cfg.lookback);
      const sumVol = new WindowSum(cfg.lookback);
      const atr = taStep.atr(14);
      const pMean = new WindowSum(cfg.dpLen);
      const pEma = taStep.ema(cfg.dpEmaLen);
      const s = {
        sumBuy,
        sqBuy,
        sumSell,
        sqSell,
        sumVol,
        atr,
        pMean,
        pEma,
        smaBuy: [],
        sdBuy: [],
        smaSell: [],
        sdSell: [],
        smaVol: [],
        plot0: [],
        markers: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [sumBuy, sqBuy, sumSell, sqSell, sumVol, atr, pMean, pEma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.smaBuy, s.sdBuy, s.smaSell, s.sdSell, s.smaVol, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const prev = (a) => i > 0 ? a[i - 1] : NaN;
      const shape = (id, price, sh, c, size) => {
        if (!isNaN(price))
          s.markers.push({ id, time: t, position: "atPriceMiddle", price, shape: sh, color: c, size });
      };
      const rng = b.high - b.low;
      const bodyRatio = gt(rng, 0) ? Math.abs(b.close - b.open) / rng : 0;
      const closeLoc = gt(rng, 0) ? (b.close - b.low) / rng : 0.5;
      const volume = b.volume ?? NaN;
      const buyProxy = gt(rng, 0) ? (b.close - b.low) / rng * volume : 0;
      const sellProxy = gt(rng, 0) ? (b.high - b.close) / rng * volume : 0;
      const netPressure = buyProxy - sellProxy;
      const len = cfg.lookback;
      const sumBuy = s.sumBuy.step(buyProxy);
      s.smaBuy[i] = sumBuy / len;
      s.sdBuy[i] = stdev(sumBuy, s.sqBuy.step(buyProxy * buyProxy), len);
      const sumSell = s.sumSell.step(sellProxy);
      s.smaSell[i] = sumSell / len;
      s.sdSell[i] = stdev(sumSell, s.sqSell.step(sellProxy * sellProxy), len);
      s.smaVol[i] = s.sumVol.step(volume) / len;
      const atrVal = s.atr.step(b.high, b.low, b.close);
      const pressureMean = s.pMean.step(netPressure) / cfg.dpLen;
      const pressureEma = s.pEma.step(netPressure);
      const avgBuy = prev(s.smaBuy);
      const stdBuy = prev(s.sdBuy);
      const avgSell = prev(s.smaSell);
      const stdSell = prev(s.sdSell);
      const avgVol = prev(s.smaVol);
      const buyZ = !isNaN(stdBuy) && gt(stdBuy, 0) ? (buyProxy - avgBuy) / stdBuy : 0;
      const sellZ = !isNaN(stdSell) && gt(stdSell, 0) ? (sellProxy - avgSell) / stdSell : 0;
      const buyAnomaly = gt(buyZ, cfg.sigmaBase);
      const sellAnomaly = gt(sellZ, cfg.sigmaBase);
      const buyQuality = gt(closeLoc, 0.55) && ge(bodyRatio, cfg.minBodyRatio);
      const sellQuality = lt(closeLoc, 0.45) && ge(bodyRatio, cfg.minBodyRatio);
      const volPass = !cfg.useVolFilter || gt(volume, avgVol);
      const finalBuy = buyAnomaly && buyQuality && volPass;
      const finalSell = sellAnomaly && sellQuality && volPass;
      const buyPlot = finalBuy && (cfg.showWeak || gt(buyZ, strong));
      const sellPlot = finalSell && (cfg.showWeak || gt(sellZ, strong));
      const buyY = inside ? (b.low + b.close) / 2 : b.low - atrVal * 0.15;
      const sellY = inside ? (b.high + b.close) / 2 : b.high + atrVal * 0.15;
      const buySmall = buyPlot && le(buyZ, strong);
      const buyMedium = finalBuy && gt(buyZ, strong) && le(buyZ, large);
      const buyLarge = finalBuy && gt(buyZ, large);
      const sellSmall = sellPlot && le(sellZ, strong);
      const sellMedium = finalSell && gt(sellZ, strong) && le(sellZ, large);
      const sellLarge = finalSell && gt(sellZ, large);
      const bullAbsorption = cfg.showAbsorption && buyAnomaly && volPass && le(bodyRatio, cfg.absBodyMax) && lt(closeLoc, 0.7);
      const bearAbsorption = cfg.showAbsorption && sellAnomaly && volPass && le(bodyRatio, cfg.absBodyMax) && gt(closeLoc, 0.3);
      const deepBuy = cfg.showDeepPressure && gt(pressureMean, 0) && gt(pressureEma, 0) && gt(closeLoc, 0.45) && !finalSell;
      const deepSell = cfg.showDeepPressure && lt(pressureMean, 0) && lt(pressureEma, 0) && lt(closeLoc, 0.55) && !finalBuy;
      if (buySmall)
        shape("shape0", buyY, "circle", cfg.buyColor, "small");
      if (buyMedium)
        shape("shape1", buyY, "circle", cfg.buyColor, "normal");
      if (buyLarge)
        shape("shape2", buyY, "circle", cfg.buyColor, "large");
      if (sellSmall)
        shape("shape3", sellY, "circle", cfg.sellColor, "small");
      if (sellMedium)
        shape("shape4", sellY, "circle", cfg.sellColor, "normal");
      if (sellLarge)
        shape("shape5", sellY, "circle", cfg.sellColor, "large");
      if (bullAbsorption)
        shape("shape6", b.low - atrVal * 0.08, "diamond", cfg.absBuyColor, "tiny");
      if (bearAbsorption)
        shape("shape7", b.high + atrVal * 0.08, "diamond", cfg.absSellColor, "tiny");
      if (deepBuy)
        shape("shape8", b.low - atrVal * 0.03, "circle", cfg.dpBuyColor, "tiny");
      if (deepSell)
        shape("shape9", b.high + atrVal * 0.03, "circle", cfg.dpSellColor, "tiny");
      s.plot0[i] = { time: t, value: b.close, color: "#2962FF" };
      const f = s.flags;
      f[0][i] = finalBuy;
      f[1][i] = finalSell;
      f[2][i] = bullAbsorption;
      f[3][i] = bearAbsorption;
      f[4][i] = deepBuy;
      f[5][i] = deepSell;
      for (let k = 0; k < 6; k++)
        if (f[k][i])
          s.times[k].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Big Buy", message: "Big Buy pressure detected" },
  { id: "alert1", title: "Big Sell", message: "Big Sell pressure detected" },
  { id: "alert2", title: "Bull Absorption", message: "Bull absorption detected" },
  { id: "alert3", title: "Bear Absorption", message: "Bear absorption detected" },
  { id: "alert4", title: "Deep Buy Pressure", message: "Deep buy pressure detected" },
  { id: "alert5", title: "Deep Sell Pressure", message: "Deep sell pressure detected" }
];
var BigTradesBubbles = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BigTradesBubbles,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
