import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/average-bullish-bearish-percentage-change.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "Net Move",
  avgType: "Exponential",
  bullCount: 10,
  bearCount: 10,
  colbars: false
};
var inputConfig = [
  { id: "src", type: "string", title: "Bar Metrics", defval: "Net Move", options: ["Net Move", "Full Capacity"] },
  { id: "avgType", type: "string", title: "Averaging Type", defval: "Exponential", options: ["Simple", "Exponential", "Weighted"] },
  { id: "bullCount", type: "int", title: "Past Bullish Bars Count", defval: 10, min: 1 },
  { id: "bearCount", type: "int", title: "Past Bearish Bars Count", defval: 10, min: 1 },
  { id: "colbars", type: "bool", title: "Color Bars", defval: false }
];
var BULL_UP = String(color.rgb(107, 165, 131, 10));
var BULL_DOWN = String(color.rgb(107, 165, 131, 50));
var BEAR_UP = String(color.rgb(215, 84, 66, 10));
var BEAR_DOWN = String(color.rgb(215, 84, 66, 50));
var BAR_BULL = String(color.rgb(155, 0, 255));
var BAR_BEAR = String(color.rgb(245, 127, 30));
var plotConfig = [
  { id: "plot0", title: "Bullish \u{1D71F}", color: BULL_DOWN, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Bearish \u{1D71F}", color: BEAR_DOWN, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Average Bullish & Bearish Percentage Change",
  shortTitle: "Bullish & Bearish %\u{1D71F}",
  overlay: false,
  format: "percent"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var simpleAvg = (data) => data.reduce((acc, v) => acc + v, 0) / data.length;
var weightedAvg = (data) => {
  let sumWeights = 0;
  let weightedSum = 0;
  for (let i = 0; i < data.length; i++) {
    const weight = i + 1;
    sumWeights += weight;
    weightedSum += data[i] * weight;
  }
  return weightedSum / sumWeights;
};
var expAvg = (data, length, ema) => {
  const alpha = 2 / (length + 1);
  for (let i = 0; i < data.length; i++) {
    const v = data[i];
    ema = isNaN(ema) ? v : (v - ema) * alpha + ema;
  }
  return ema;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const net = cfg.src === "Net Move";
  return {
    init() {
      const s = {
        bavgs: [],
        savgs: [],
        plot0: [],
        plot1: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { bull: [], bear: [], bullEma: NaN, bearEma: NaN, bullVw0: NaN, bullVw1: NaN, bearVw0: NaN, bearVw1: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, ...s.times];
      s.series = [s.bavgs, s.savgs, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ ...v, bull: v.bull.slice(), bear: v.bear.slice() }),
    bar(s, i, bars) {
      const v = s.vars;
      const { bull, bear } = v;
      const b = bars[i];
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const lowRef = Math.min(b.low, prevClose);
      const highRef = Math.max(b.high, prevClose);
      const bp = b.close - lowRef;
      const sp = highRef - b.close;
      const delta = b.close - prevClose;
      const deltaPos = ge(delta, 0);
      const deltaNeg = lt(delta, 0);
      const bulldelta = deltaPos ? delta : NaN;
      const beardelta = deltaNeg ? Math.abs(delta) : NaN;
      const brng = (net ? bulldelta / prevClose : bp / lowRef) * 100;
      const srng = (net ? beardelta / prevClose : sp / highRef) * 100;
      const bl = deltaPos;
      const br = deltaNeg;
      if (bl && Number.isFinite(brng)) {
        bull.push(brng);
        if (bull.length > cfg.bullCount)
          bull.shift();
      }
      if (br && Number.isFinite(srng)) {
        bear.push(srng);
        if (bear.length > cfg.bearCount)
          bear.shift();
      }
      let bavg = NaN;
      let savg = NaN;
      if (bull.length > 0) {
        if (cfg.avgType === "Simple")
          bavg = simpleAvg(bull);
        else if (cfg.avgType === "Exponential")
          bavg = v.bullEma = expAvg(bull, cfg.bullCount, v.bullEma);
        else if (cfg.avgType === "Weighted")
          bavg = weightedAvg(bull);
      }
      if (bear.length > 0) {
        if (cfg.avgType === "Simple")
          savg = simpleAvg(bear);
        else if (cfg.avgType === "Exponential")
          savg = v.bearEma = expAvg(bear, cfg.bearCount, v.bearEma);
        else if (cfg.avgType === "Weighted")
          savg = weightedAvg(bear);
      }
      s.bavgs[i] = bavg;
      s.savgs[i] = savg;
      if (bl) {
        v.bullVw1 = v.bullVw0;
        v.bullVw0 = bavg;
      }
      if (br) {
        v.bearVw1 = v.bearVw0;
        v.bearVw0 = savg;
      }
      const gr = gt(v.bullVw0, v.bullVw1);
      const fl = gt(v.bearVw0, v.bearVw1);
      s.plot0[i] = { time: b.time, value: bl && Number.isFinite(bavg) ? bavg : NaN, color: gr ? BULL_UP : BULL_DOWN };
      s.plot1[i] = { time: b.time, value: br && Number.isFinite(savg) ? savg : NaN, color: fl ? BEAR_UP : BEAR_DOWN };
      if (cfg.colbars && bl && lt(v.bullVw0, v.bullVw1))
        s.barColors.push({ time: b.time, color: BAR_BULL });
      if (cfg.colbars && br && lt(v.bearVw0, v.bearVw1))
        s.barColors.push({ time: b.time, color: BAR_BEAR });
      const pb = i > 0 ? s.bavgs[i - 1] : NaN;
      const ps = i > 0 ? s.savgs[i - 1] : NaN;
      const flags = [bavg > savg && pb <= ps, savg > bavg && ps <= pb];
      flags.forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Bullish %\u{1D71F} > Bearish %\u{1D71F}", message: "Alert Fired!" },
  { id: "alert1", title: "Bearish %\u{1D71F} > Bullish %\u{1D71F}", message: "Alert Fired!" }
];
var AverageBullishBearishPercentageChange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AverageBullishBearishPercentageChange,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
