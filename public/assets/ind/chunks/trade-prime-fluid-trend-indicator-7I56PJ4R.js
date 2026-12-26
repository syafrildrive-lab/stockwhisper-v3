import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trade-prime-fluid-trend-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  opMode: "Trend Mode",
  ampLevel: 1,
  smoothLen: 16,
  themeOpt: "Green & Red",
  showLabels: false,
  showArrows: true,
  showChannels: true
};
var inputConfig = [
  { id: "opMode", type: "string", title: "Trading Mode", defval: "Trend Mode", options: ["Signal Mode", "Trend Mode"] },
  { id: "ampLevel", type: "int", title: "Intensity Level", defval: 1, min: 1, max: 3, step: 1 },
  { id: "smoothLen", type: "int", title: "Smoothness Length", defval: 16, min: 10, max: 20 },
  { id: "themeOpt", type: "string", title: "Color Theme", defval: "Green & Red", options: ["Green & Red", "Aqua & Orange"] },
  { id: "showLabels", type: "bool", title: "Show Buy/Sell Labels", defval: false },
  { id: "showArrows", type: "bool", title: "Show Signal Arrows", defval: true },
  { id: "showChannels", type: "bool", title: "Show Trailing Ribbon", defval: true }
];
var GREEN = String(color.rgb(0, 255, 0));
var RED = String(color.rgb(255, 0, 0));
var AQUA = String(color.rgb(131, 238, 255));
var ORANGE = String(color.rgb(255, 95, 31));
var plotConfig = [
  { id: "plot0", title: "HalfTrend Center", color: GREEN, lineWidth: 3 },
  { id: "plot1", title: "Upper Ribbon", color: String(color.new(RED, 50)), lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Lower Ribbon", color: String(color.new(GREEN, 50)), lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Trade Prime - Fluid Trend Indicator",
  shortTitle: "FTI",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ExtremeBars = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = length > 0 ? Math.trunc(length) : 0;
  }
  values = [];
  bars = [];
  pendingV = NaN;
  pendingI = -1;
  stepped = false;
  len;
  step(i, v) {
    const own = Number.isFinite(v);
    this.stepped = own;
    this.pendingV = v;
    this.pendingI = i;
    const kept = this.values.length;
    const count = kept + (own ? 1 : 0);
    if (i < this.len - 1 || count === 0)
      return NaN;
    let best = count - 1;
    let bestV = own ? v : this.values[best];
    for (let j = count - 2; j >= 0 && j > count - 1 - this.len; j--) {
      const x = this.values[j];
      if (this.lowest ? x < bestV : x > bestV) {
        best = j;
        bestV = x;
      }
    }
    const bar = best === kept ? i : this.bars[best];
    return -(i - bar);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pendingV);
    this.bars.push(this.pendingI);
    if (this.values.length > this.len * 2 + 1024) {
      this.values = this.values.slice(-this.len);
      this.bars = this.bars.slice(-this.len);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const amplitude = cfg.ampLevel * (cfg.opMode === "Signal Mode" ? 1 : 5);
  const channelDeviation = 2;
  const greenRed = cfg.themeOpt === "Green & Red";
  const colorBull = greenRed ? GREEN : AQUA;
  const colorBear = greenRed ? RED : ORANGE;
  const bearRibbon = String(color.new(colorBear, 50));
  const bullRibbon = String(color.new(colorBull, 50));
  const bearFill = String(color.new(colorBear, 80));
  const bullFill = String(color.new(colorBull, 80));
  return {
    init() {
      const s = {
        atr: taStep.atr(100),
        hiBars: new ExtremeBars(false, amplitude),
        loBars: new ExtremeBars(true, amplitude),
        highma: new WindowSma(amplitude),
        lowma: new WindowSma(amplitude),
        // HMA smoothing
        htFluid: taStep.hma(cfg.smoothLen),
        atrHighFluid: taStep.hma(cfg.smoothLen),
        atrLowFluid: taStep.hma(cfg.smoothLen),
        trendArr: [],
        upArr: [],
        downArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        upperFill: [],
        lowerFill: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { trend: 0, nextTrend: 0, maxLowPrice: NaN, minHighPrice: NaN, up: 0, down: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.hiBars, s.loBars, s.highma, s.lowma, s.htFluid, s.atrHighFluid, s.atrLowFluid];
      s.lists = [s.markers, ...s.times];
      s.series = [s.trendArr, s.upArr, s.downArr, s.plot0, s.plot1, s.plot2, s.upperFill, s.lowerFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const high = b.high;
      const low = b.low;
      if (i === 0) {
        v.maxLowPrice = low;
        v.minHighPrice = high;
      }
      const atr = s.atr.step(high, low, b.close);
      const hiBars = s.hiBars.step(i, high);
      const loBars = s.loBars.step(i, low);
      const highma = s.highma.step(high);
      const lowma = s.lowma.step(low);
      const atr2 = atr / 2;
      const dev = channelDeviation * atr2;
      const highPrice = isNaN(hiBars) ? high : bars[i - Math.abs(hiBars)].high;
      const lowPrice = isNaN(loBars) ? low : bars[i - Math.abs(loBars)].low;
      const prevLow = i > 0 ? bars[i - 1].low : low;
      const prevHigh = i > 0 ? bars[i - 1].high : high;
      const c = b.close;
      if (v.nextTrend === 1) {
        v.maxLowPrice = Math.max(lowPrice, v.maxLowPrice);
        if (lt(highma, v.maxLowPrice) && lt(c, prevLow)) {
          v.trend = 1;
          v.nextTrend = 0;
          v.minHighPrice = highPrice;
        }
      } else {
        v.minHighPrice = Math.min(highPrice, v.minHighPrice);
        if (gt(lowma, v.minHighPrice) && gt(c, prevHigh)) {
          v.trend = 0;
          v.nextTrend = 1;
          v.maxLowPrice = lowPrice;
        }
      }
      const trend = v.trend;
      const prevTrend = i > 0 ? s.trendArr[i - 1] : NaN;
      const upPrev = i > 0 ? s.upArr[i - 1] : NaN;
      const downPrev = i > 0 ? s.downArr[i - 1] : NaN;
      let arrowUp = NaN;
      let arrowDown = NaN;
      let atrHighRaw;
      let atrLowRaw;
      if (trend === 0) {
        if (!isNaN(prevTrend) && prevTrend !== 0) {
          v.up = isNaN(downPrev) ? v.down : downPrev;
          arrowUp = v.up - atr2;
        } else {
          v.up = isNaN(upPrev) ? v.maxLowPrice : Math.max(v.maxLowPrice, upPrev);
        }
        atrHighRaw = v.up + dev;
        atrLowRaw = v.up - dev;
      } else {
        if (!isNaN(prevTrend) && prevTrend !== 1) {
          v.down = isNaN(upPrev) ? v.up : upPrev;
          arrowDown = v.down + atr2;
        } else {
          v.down = isNaN(downPrev) ? v.minHighPrice : Math.min(v.minHighPrice, downPrev);
        }
        atrHighRaw = v.down + dev;
        atrLowRaw = v.down - dev;
      }
      s.trendArr[i] = trend;
      s.upArr[i] = v.up;
      s.downArr[i] = v.down;
      const htRaw = trend === 0 ? v.up : v.down;
      const htFluid = s.htFluid.step(htRaw);
      const hi = s.atrHighFluid.step(atrHighRaw);
      const lo = s.atrLowFluid.step(atrLowRaw);
      const showUpper = trend === 1 && cfg.showChannels;
      const showLower = trend === 0 && cfg.showChannels;
      s.plot0[i] = { time: t, value: htFluid, color: trend === 0 ? colorBull : colorBear };
      s.plot1[i] = { time: t, value: showUpper ? hi : NaN, color: bearRibbon };
      s.plot2[i] = { time: t, value: showLower ? lo : NaN, color: bullRibbon };
      s.upperFill[i] = showUpper ? bearFill : "transparent";
      s.lowerFill[i] = showLower ? bullFill : "transparent";
      let validBuy = false;
      let validSell = false;
      if (i >= 1) {
        validBuy = !isNaN(arrowUp) && trend === 0 && prevTrend === 1;
        validSell = !isNaN(arrowDown) && trend === 1 && prevTrend === 0;
        if (cfg.showArrows && validBuy && !isNaN(lo)) {
          s.markers.push({ time: t, position: "atPriceMiddle", price: lo, shape: "triangleUp", color: colorBull, size: "small" });
        }
        if (cfg.showArrows && validSell && !isNaN(hi)) {
          s.markers.push({ time: t, position: "atPriceMiddle", price: hi, shape: "triangleDown", color: colorBear, size: "small" });
        }
        if (cfg.showLabels && validBuy && !isNaN(lo)) {
          s.markers.push({
            time: t,
            position: "atPriceBottom",
            price: lo,
            shape: "labelUp",
            color: colorBull,
            text: "BUY",
            textColor: color.black,
            size: "small"
          });
        }
        if (cfg.showLabels && validSell && !isNaN(hi)) {
          s.markers.push({
            time: t,
            position: "atPriceTop",
            price: hi,
            shape: "labelDown",
            color: colorBear,
            text: "SELL",
            textColor: color.black,
            size: "small"
          });
        }
      }
      s.flags[0][i] = validBuy;
      s.flags[1][i] = validSell;
      if (validBuy)
        s.times[0].push(t);
      if (validSell)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Bearish Ribbon Fill" }, colors: s.upperFill.slice() },
          { plot1: "plot0", plot2: "plot2", options: { title: "Bullish Ribbon Fill" }, colors: s.lowerFill.slice() }
        ],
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
  { id: "alert0", title: "TP Fluid Buy", message: "Fluid Buy, {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "TP Fluid Sell", message: "Fluid Sell, {{exchange}}:{{ticker}}" }
];
var TradePrimeFluidTrendIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TradePrimeFluidTrendIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
