import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wae-sniper-scalp-xauusd-m1-tuned.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  sensitivity: 150,
  fastLength: 12,
  slowLength: 26,
  channelLength: 20,
  mult: 2,
  emaFilterLen: 200,
  atrLength: 14,
  atrMult: 1.5
};
var inputConfig = [
  { id: "sensitivity", type: "int", title: "Sensitivity", defval: 150 },
  { id: "fastLength", type: "int", title: "Fast EMA", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow EMA", defval: 26 },
  { id: "channelLength", type: "int", title: "BB Length", defval: 20 },
  { id: "mult", type: "float", title: "BB Mult", defval: 2 },
  { id: "emaFilterLen", type: "int", title: "Trend EMA Filter", defval: 200 },
  { id: "atrLength", type: "int", title: "ATR DeadZone Len", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR DeadZone Mult", defval: 1.5 }
];
var UP_COL = String(color.new(color.green, 40));
var DOWN_COL = String(color.new(color.red, 40));
var plotConfig = [
  { id: "plot0", title: "Up Trend", color: UP_COL, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Down Trend", color: DOWN_COL, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Explosion Line (BB)", color: color.orange, lineWidth: 2 },
  { id: "plot3", title: "DeadZone (ATR)", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "WAE Sniper Scalp \u2013 XAUUSD M1 (Tuned)",
  shortTitle: "WAE Sniper Scalp \u2013 XAUUSD M1 (Tuned)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        emaFast: taStep.ema(cfg.fastLength),
        emaSlow: taStep.ema(cfg.slowLength),
        basis: new WindowSma(cfg.channelLength),
        sd: new WindowStdev(cfg.channelLength),
        tr: taStep.tr(true),
        rmaTr: taStep.rma(cfg.atrLength),
        emaFilter: taStep.ema(cfg.emaFilterLen),
        trendUp: [],
        trendDown: [],
        plots: [[], [], [], []],
        markers: [],
        steps: [],
        vars: { buyLock: false, sellLock: false, prevMacd: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.emaFast, s.emaSlow, s.basis, s.sd, s.tr, s.rmaTr, s.emaFilter];
      s.lists = [s.markers];
      s.series = [s.trendUp, s.trendDown, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const c = b.close;
      const emaFast = s.emaFast.step(c);
      const emaSlow = s.emaSlow.step(c);
      const basis = s.basis.step(c);
      const sd = s.sd.step(c);
      const rmaTr = s.rmaTr.step(s.tr.step(b.high, b.low, b.close));
      const emaFilter = s.emaFilter.step(c);
      const macd = emaFast - emaSlow;
      const t1 = (macd - v.prevMacd) * cfg.sensitivity;
      v.prevMacd = macd;
      const dev = cfg.mult * sd;
      const bbWidth = basis + dev - (basis - dev);
      const deadZone = rmaTr * cfg.atrMult;
      const trendUp = gt(t1, 0) ? t1 : 0;
      const trendDown = gt(0, t1) ? -t1 : 0;
      s.trendUp[i] = trendUp;
      s.trendDown[i] = trendDown;
      const buySignal = gt(trendUp, deadZone) && gt(trendUp, bbWidth) && gt(c, emaFilter) && i > 0 && gt(trendUp, s.trendUp[i - 1]);
      const sellSignal = gt(trendDown, deadZone) && gt(trendDown, bbWidth) && gt(emaFilter, c) && i > 0 && gt(trendDown, s.trendDown[i - 1]);
      const prevBuyLock = v.buyLock;
      const prevSellLock = v.sellLock;
      if (buySignal) {
        v.buyLock = true;
        v.sellLock = false;
      }
      if (sellSignal) {
        v.sellLock = true;
        v.buyLock = false;
      }
      if (buySignal && !prevBuyLock) {
        s.markers.push({ time: b.time, position: "bottom", shape: "triangleUp", color: color.green, size: "tiny" });
      }
      if (sellSignal && !prevSellLock) {
        s.markers.push({ time: b.time, position: "top", shape: "triangleDown", color: color.red, size: "tiny" });
      }
      s.plots[0][i] = { time: b.time, value: trendUp, color: UP_COL };
      s.plots[1][i] = { time: b.time, value: trendDown, color: DOWN_COL };
      s.plots[2][i] = { time: b.time, value: bbWidth, color: color.orange };
      s.plots[3][i] = { time: b.time, value: deadZone, color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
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
var WaeSniperScalpXauusdM1Tuned = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WaeSniperScalpXauusdM1Tuned,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
