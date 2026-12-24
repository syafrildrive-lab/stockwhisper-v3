import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aura-trend-candlestick-matrix.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLen: 20,
  slowLen: 50,
  colorBars: true,
  showHams: true,
  showEng: true,
  showStars: true,
  pivotLen: 10
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast EMA Length", defval: 20, min: 1, group: "Trend Cloud Settings" },
  { id: "slowLen", type: "int", title: "Slow EMA Length", defval: 50, min: 1, group: "Trend Cloud Settings" },
  { id: "colorBars", type: "bool", title: "Color Candles Based on Trend", defval: true, group: "Trend Cloud Settings" },
  { id: "showHams", type: "bool", title: "Show Hammers / Shooting Stars", defval: true, group: "Candlestick Patterns" },
  { id: "showEng", type: "bool", title: "Show Engulfing Patterns", defval: true, group: "Candlestick Patterns" },
  { id: "showStars", type: "bool", title: "Show Morning / Evening Stars", defval: true, group: "Candlestick Patterns" },
  { id: "pivotLen", type: "int", title: "Pivot Detection Length", defval: 10, min: 3, group: "Support & Resistance" }
];
var GREEN = "#089981";
var RED = "#F23645";
var plotConfig = [
  { id: "plot0", title: "Fast Trend Line", color: GREEN, lineWidth: 2 },
  { id: "plot1", title: "Slow Trend Line", color: String(color.new(GREEN, 50)), lineWidth: 2 },
  { id: "plot2", title: "Dynamic Resistance", color: String(color.new(RED, 40)), lineWidth: 2, style: "circles" },
  { id: "plot3", title: "Dynamic Support", color: String(color.new(GREEN, 40)), lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Aura Trend & Candlestick Matrix [Pineify]",
  shortTitle: "Aura PAT Matrix",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var NaB = { open: NaN, high: NaN, low: NaN, close: NaN };
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const slowGreen = String(color.new(GREEN, 50));
  const slowRed = String(color.new(RED, 50));
  const fillGreen = String(color.new(GREEN, 85));
  const fillRed = String(color.new(RED, 85));
  const msGreen = String(color.new(GREEN, 20));
  const msRed = String(color.new(RED, 20));
  const resCol = String(color.new(RED, 40));
  const supCol = String(color.new(GREEN, 40));
  return {
    init() {
      const fast = taStep.ema(cfg.fastLen);
      const slow = taStep.ema(cfg.slowLen);
      const ph = new PivotStep(cfg.pivotLen, cfg.pivotLen, true);
      const pl = new PivotStep(cfg.pivotLen, cfg.pivotLen, false);
      const s = {
        fast,
        slow,
        ph,
        pl,
        plots: [[], [], [], []],
        fill: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, ph, pl],
        vars: { res: NaN, sup: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [...s.plots, s.fill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const fastEma = s.fast.step(b.close);
      const slowEma = s.slow.step(b.close);
      const trend = gt(fastEma, slowEma) ? 1 : lt(fastEma, slowEma) ? -1 : 0;
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      if (!isNaN(ph))
        v.res = ph;
      if (!isNaN(pl))
        v.sup = pl;
      const b1 = i >= 1 ? bars[i - 1] : NaB;
      const b2 = i >= 2 ? bars[i - 2] : NaB;
      if (cfg.colorBars)
        s.barColors.push({ time: t, color: trend === 1 ? GREEN : RED });
      const rc = lt(b.close, b.open);
      const gc = gt(b.close, b.open);
      const cTop = Math.max(b.open, b.close);
      const cBot = Math.min(b.open, b.close);
      const hlWidth = b.high - b.low;
      const bodWidth = cTop - cBot;
      const prevRc = lt(b1.close, b1.open);
      const prevGc = gt(b1.close, b1.open);
      const prevCTop = Math.max(b1.open, b1.close);
      const prevCBot = Math.min(b1.open, b1.close);
      const prevBodWidth = prevCTop - prevCBot;
      const hwPer = gt(hlWidth, 0) ? (b.high - cTop) / hlWidth : 0;
      const lwPer = gt(hlWidth, 0) ? (cBot - b.low) / hlWidth : 0;
      const bPer = gt(hlWidth, 0) ? bodWidth / hlWidth : 0;
      const doji = lt(bodWidth, hlWidth * 0.1);
      const hammer = gt(lwPer, bPer * 2) && lt(bPer, 0.5) && lt(hwPer, 0.15) && !doji && gc;
      const sstar = gt(hwPer, bPer * 2) && lt(bPer, 0.5) && lt(lwPer, 0.15) && !doji && rc;
      const bullEngulfing = prevRc && gc && gt(bodWidth, prevBodWidth * 1.2) && lt(cBot, prevCBot) && gt(cTop, prevCTop);
      const bearEngulfing = prevGc && rc && gt(bodWidth, prevBodWidth * 1.2) && gt(cTop, prevCTop) && lt(cBot, prevCBot);
      const prev2Rc = lt(b2.close, b2.open);
      const prev2Gc = gt(b2.close, b2.open);
      const prev2CTop = Math.max(b2.open, b2.close);
      const prev2CBot = Math.min(b2.open, b2.close);
      const mid2 = (prev2CTop + prev2CBot) / 2;
      const morningStar = prev2Rc && gc && lt(bodWidth, prevBodWidth * 0.5) && gt(cTop, prev2CTop) && gt(b.close, mid2);
      const eveningStar = prev2Gc && rc && lt(bodWidth, prevBodWidth * 0.5) && lt(cBot, prev2CBot) && lt(b.close, mid2);
      const validBullEng = cfg.showEng && bullEngulfing && trend === 1;
      const validBearEng = cfg.showEng && bearEngulfing && trend === -1;
      const validHammer = cfg.showHams && hammer && trend === 1;
      const validSstar = cfg.showHams && sstar && trend === -1;
      const validMStar = cfg.showStars && morningStar && trend === 1;
      const validEStar = cfg.showStars && eveningStar && trend === -1;
      const bull = validBullEng || validHammer || validMStar;
      const bear = validBearEng || validSstar || validEStar;
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(t);
      if (bear)
        s.times[1].push(t);
      if (validBullEng) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: GREEN, size: "small" });
      }
      if (validBearEng) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: RED, size: "small" });
      }
      if (validHammer) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: GREEN,
          text: "H",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (validSstar) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: RED,
          text: "S",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (validMStar) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: msGreen,
          text: "MS",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (validEStar) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: msRed,
          text: "ES",
          textColor: color.white,
          size: "tiny"
        });
      }
      s.plots[0][i] = { time: t, value: fastEma, color: trend === 1 ? GREEN : RED };
      s.plots[1][i] = { time: t, value: slowEma, color: trend === 1 ? slowGreen : slowRed };
      s.plots[2][i] = { time: t, value: v.res, color: resCol };
      s.plots[3][i] = { time: t, value: v.sup, color: supCol };
      s.fill[i] = trend === 1 ? fillGreen : fillRed;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Aura Cloud" }, colors: s.fill.slice() }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Bullish Setup", message: "Aura Matrix: Bullish Pattern detected aligned with the Trend Cloud!" },
  { id: "alert1", title: "Bearish Setup", message: "Aura Matrix: Bearish Pattern detected aligned with the Trend Cloud!" }
];
var AuraTrendCandlestickMatrix = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AuraTrendCandlestickMatrix,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
