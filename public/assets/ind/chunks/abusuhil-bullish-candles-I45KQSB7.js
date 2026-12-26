import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/abusuhil-bullish-candles.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showHammer: true,
  showEngulfing: true,
  showMorningStar: true,
  showPiercing: true,
  showThreeSoldiers: true,
  showThreeInsideUp: true,
  alertHammer: true,
  alertEngulfing: true,
  alertMorningStar: true,
  alertPiercing: true,
  alertThreeSoldiers: true,
  alertThreeInsideUp: true,
  useStoch: false,
  stochKLen: 14,
  stochDLen: 3,
  stochSmooth: 3,
  useVolume: false,
  volumeMultiplier: 1
};
var inputConfig = [
  { id: "showHammer", type: "bool", title: "Enable Hammer", defval: true },
  { id: "showEngulfing", type: "bool", title: "Enable Bullish Engulfing", defval: true },
  { id: "showMorningStar", type: "bool", title: "Enable Morning Star", defval: true },
  { id: "showPiercing", type: "bool", title: "Enable Piercing Line", defval: true },
  { id: "showThreeSoldiers", type: "bool", title: "Enable Three White Soldiers", defval: true },
  { id: "showThreeInsideUp", type: "bool", title: "Enable Three Inside Up", defval: true },
  { id: "alertHammer", type: "bool", title: "Alert Hammer", defval: true, group: "Alert Settings" },
  { id: "alertEngulfing", type: "bool", title: "Alert Bullish Engulfing", defval: true, group: "Alert Settings" },
  { id: "alertMorningStar", type: "bool", title: "Alert Morning Star", defval: true, group: "Alert Settings" },
  { id: "alertPiercing", type: "bool", title: "Alert Piercing Line", defval: true, group: "Alert Settings" },
  { id: "alertThreeSoldiers", type: "bool", title: "Alert Three White Soldiers", defval: true, group: "Alert Settings" },
  { id: "alertThreeInsideUp", type: "bool", title: "Alert Three Inside Up", defval: true, group: "Alert Settings" },
  { id: "useStoch", type: "bool", title: "Enable Stochastic Filter", defval: false, group: "Filters" },
  { id: "stochKLen", type: "int", title: "K Period", defval: 14, group: "Filters" },
  { id: "stochDLen", type: "int", title: "D Period", defval: 3, group: "Filters" },
  { id: "stochSmooth", type: "int", title: "Smooth", defval: 3, group: "Filters" },
  { id: "useVolume", type: "bool", title: "Enable Volume Filter", defval: false, group: "Filters" },
  { id: "volumeMultiplier", type: "float", title: "Volume Multiplier", defval: 1, group: "Filters" }
];
var plotConfig = [];
var metadata = {
  title: "Abusuhil Bullish Candles",
  shortTitle: "Abusuhil Bullish Candles",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PINE_TEXT = "#2962FF";
function label(markers, time, on, col, text, id) {
  if (on)
    markers.push({ time, position: "belowBar", shape: "labelUp", color: col, text, textColor: PINE_TEXT, size: "auto", id });
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const stoch = taStep.stoch(cfg.stochKLen);
      const kSma = new WindowSma(cfg.stochSmooth);
      const dSma = new WindowSma(cfg.stochDLen);
      const volSma = cfg.useVolume ? new WindowSma(20) : null;
      const emaStep = taStep.ema(20);
      const s = {
        stoch,
        kSma,
        dSma,
        volSma,
        emaStep,
        k: [],
        d: [],
        ema: [],
        markers: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [stoch, kSma, dSma, ...volSma ? [volSma] : [], emaStep],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.k, s.d, s.ema, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { open, high, close: c } = b;
      const ki = s.kSma.step(s.stoch.step(c, high, b.low));
      const di = s.dSma.step(ki);
      const volSma = s.volSma ? s.volSma.step(b.volume ?? NaN) : NaN;
      const emai = s.emaStep.step(c);
      const k = s.k;
      const d = s.d;
      const ema = s.ema;
      k[i] = ki;
      d[i] = di;
      ema[i] = emai;
      const p1 = i >= 1 ? bars[i - 1] : null;
      const p2 = i >= 2 ? bars[i - 2] : null;
      const open1 = p1 ? p1.open : NaN;
      const close1 = p1 ? p1.close : NaN;
      const low1 = p1 ? p1.low : NaN;
      const open2 = p2 ? p2.open : NaN;
      const close2 = p2 ? p2.close : NaN;
      const high2 = p2 ? p2.high : NaN;
      const ema1 = i >= 1 ? ema[i - 1] : NaN;
      const ema2 = i >= 2 ? ema[i - 2] : NaN;
      const k1 = i >= 1 ? k[i - 1] : NaN;
      const d1 = i >= 1 ? d[i - 1] : NaN;
      const volPass = !cfg.useVolume || gt(b.volume ?? NaN, volSma * cfg.volumeMultiplier);
      const stochPass = !cfg.useStoch || (gt(ki, di) || lt(k1, d1) && gt(ki, di));
      const allFiltersPass = stochPass && volPass;
      const isDown = lt(c, emai) && lt(close1, ema1) && lt(close2, ema2);
      const markers = s.markers;
      const time = b.time;
      const hammerCond = cfg.showHammer && isDown && gt(c, open) && gt(open - b.low, 2 * Math.abs(c - open)) && lt(high - c, c - open) && allFiltersPass;
      label(markers, time, hammerCond, color.green, "Hammer", "shape0");
      const engulfingCond = cfg.showEngulfing && isDown && lt(close1, open1) && gt(c, open) && lt(open, close1) && gt(c, open1) && gt(c - open, 1.5 * Math.abs(close1 - open1)) && allFiltersPass;
      label(markers, time, engulfingCond, color.lime, "Engulf", "shape1");
      const body2 = Math.abs(close2 - open2);
      const body1 = Math.abs(close1 - open1);
      const morningStarCond = cfg.showMorningStar && isDown && lt(close2, open2) && gt(body2, body1 * 2) && lt(body1, body2 * 0.5) && gt(c, open) && gt(c, (open2 + close2) / 2) && allFiltersPass;
      label(markers, time, morningStarCond, color.navy, "Morning Star", "shape2");
      const piercingCond = cfg.showPiercing && isDown && lt(close1, open1) && gt(c, open) && lt(open, low1) && gt(c, (open1 + close1) / 2) && allFiltersPass;
      label(markers, time, piercingCond, color.orange, "Piercing", "shape3");
      const threeSoldiersCond = cfg.showThreeSoldiers && isDown && gt(close2, open2) && gt(close1, open1) && gt(c, open) && gt(open1, open2) && gt(close1, close2) && gt(open, open1) && gt(c, close1) && allFiltersPass;
      label(markers, time, threeSoldiersCond, color.maroon, "3 Soldiers", "shape4");
      const threeInsideUpCond = cfg.showThreeInsideUp && isDown && lt(close2, open2) && gt(close1, open1) && gt(open1, close2) && lt(close1, open2) && gt(c, open) && gt(c, high2) && allFiltersPass;
      label(markers, time, threeInsideUpCond, color.teal, "Inside Up", "shape5");
      const flags = s.flags;
      flags[0][i] = hammerCond && cfg.alertHammer;
      flags[1][i] = engulfingCond && cfg.alertEngulfing;
      flags[2][i] = morningStarCond && cfg.alertMorningStar;
      flags[3][i] = piercingCond && cfg.alertPiercing;
      flags[4][i] = threeSoldiersCond && cfg.alertThreeSoldiers;
      flags[5][i] = threeInsideUpCond && cfg.alertThreeInsideUp;
      for (let j = 0; j < 6; j++)
        if (flags[j][i])
          s.times[j].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
  { id: "alert0", title: "Hammer Alert", message: "Hammer pattern detected" },
  { id: "alert1", title: "Engulfing Alert", message: "Bullish Engulfing pattern detected" },
  { id: "alert2", title: "Morning Star Alert", message: "Morning Star pattern detected" },
  { id: "alert3", title: "Piercing Line Alert", message: "Piercing Line pattern detected" },
  { id: "alert4", title: "Three White Soldiers Alert", message: "Three White Soldiers pattern detected" },
  { id: "alert5", title: "Three Inside Up Alert", message: "Three Inside Up pattern detected" }
];
var AbusuhilBullishCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AbusuhilBullishCandles,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
