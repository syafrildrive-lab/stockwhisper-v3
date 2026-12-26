import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-flow-zones.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  pivotLen: 5,
  atrLen: 14,
  atrMult: 0.2,
  showZones: true
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Swing Length", defval: 5, min: 2 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMult", type: "float", title: "Sweep Filter (ATR)", defval: 0.2, step: 0.05 },
  { id: "showZones", type: "bool", title: "Show Liquidity Levels", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Buy Side Liquidity", color: color.red, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Sell Side Liquidity", color: color.lime, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "Liquidity Flow Zones (LFZ)",
  shortTitle: "Liquidity Flow Zones (LFZ)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PINE_TEXT = "#2962FF";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullBg = String(color.new(color.green, 90));
  const bearBg = String(color.new(color.red, 90));
  return {
    init() {
      const atr = taStep.atr(cfg.atrLen);
      const ph = new PivotStep(cfg.pivotLen, cfg.pivotLen, true);
      const pl = new PivotStep(cfg.pivotLen, cfg.pivotLen, false);
      const s = {
        atr,
        ph,
        pl,
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        bgColors: [],
        steps: [atr, ph, pl],
        vars: { lastHigh: NaN, lastLow: NaN },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.bgColors];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const atr = s.atr.step(b.high, b.low, b.close);
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      if (!isNaN(ph))
        v.lastHigh = ph;
      if (!isNaN(pl))
        v.lastLow = pl;
      const lastHigh = v.lastHigh;
      const lastLow = v.lastLow;
      s.plot0[i] = { time, value: cfg.showZones ? lastHigh : NaN, color: color.red };
      s.plot1[i] = { time, value: cfg.showZones ? lastLow : NaN, color: color.lime };
      const bearSweep = !isNaN(lastHigh) && gt(b.high, lastHigh + atr * cfg.atrMult) && lt(b.close, lastHigh);
      const bullSweep = !isNaN(lastLow) && lt(b.low, lastLow - atr * cfg.atrMult) && gt(b.close, lastLow);
      s.flags[0][i] = bullSweep;
      s.flags[1][i] = bearSweep;
      if (bullSweep)
        s.times[0].push(time);
      if (bearSweep)
        s.times[1].push(time);
      if (bullSweep) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          size: "small",
          text: "BUY",
          textColor: PINE_TEXT
        });
      }
      if (bearSweep) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          size: "small",
          text: "SELL",
          textColor: PINE_TEXT
        });
      }
      if (bullSweep)
        s.bgColors.push({ time, color: bullBg });
      else if (bearSweep)
        s.bgColors.push({ time, color: bearBg });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(bullSweep, "Bullish Liquidity Sweep") / alertcondition(bearSweep, "Bearish Liquidity Sweep")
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
  { id: "alert0", title: "Bullish Liquidity Sweep", message: "Bullish Liquidity Sweep detected" },
  { id: "alert1", title: "Bearish Liquidity Sweep", message: "Bearish Liquidity Sweep detected" }
];
var LiquidityFlowZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LiquidityFlowZones,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
