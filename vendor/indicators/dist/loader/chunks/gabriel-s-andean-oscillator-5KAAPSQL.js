import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gabriel-s-andean-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  envelopeType: "Regular",
  length: 50,
  length1: 9,
  length2: 50,
  signalLength: 9,
  breakOn: true,
  hilow: false,
  atrScale: false
};
var inputConfig = [
  { id: "envelopeType", type: "string", title: "Envelope Type", defval: "Regular", options: ["Regular", "Double Smoothed"] },
  { id: "length", type: "int", title: "EMA Envelope Length (Regular)", defval: 50 },
  { id: "length1", type: "int", title: "EMA Envelope Length (Double Smoothed)", defval: 9 },
  { id: "length2", type: "int", title: "EMA Envelope Length Smoothing (Double Smoothed)", defval: 50 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9 },
  { id: "breakOn", type: "bool", title: "Plot Breakes", defval: true },
  { id: "hilow", type: "bool", title: "Use Highs and Lows?", defval: false },
  { id: "atrScale", type: "bool", title: "ATR Normalized?", defval: false }
];
var RED_30 = String(color.rgb(242, 54, 70, 30));
var GREEN_30 = String(color.rgb(8, 153, 129, 30));
var BREAK_COL = String(color.rgb(33, 149, 243, 60));
var plotConfig = [
  { id: "plot0", title: "Bullish Open Component", color: "#089981", lineWidth: 1 },
  { id: "plot1", title: "Bearish Close Component", color: "#f23645", lineWidth: 1 },
  { id: "plot2", title: "Bullish High Component", color: GREEN_30, lineWidth: 1 },
  { id: "plot3", title: "Bearish Low Component", color: GREEN_30, lineWidth: 1 },
  { id: "plot4", title: "Signal", color: color.orange, lineWidth: 1 },
  { id: "plot5", title: "Break", color: BREAK_COL, lineWidth: 1, style: "area" }
];
var metadata = {
  title: "Gabriel's Andean Oscillator",
  shortTitle: "Gabriel's Andean Oscillator",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var nz = (x, y = 0) => Number.isFinite(x) ? x : y;
var max = (...a) => a.some((v) => Number.isNaN(v)) ? NaN : Math.max(...a);
var min = (...a) => a.some((v) => Number.isNaN(v)) ? NaN : Math.min(...a);
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, length1, length2, signalLength, breakOn, hilow, atrScale } = cfg;
  const regular = cfg.envelopeType === "Regular";
  const alpha = 2 / (length + 1);
  const alpha0 = 2 / (length1 + 1);
  const alpha2 = 2 / (length + 1);
  const alpha22 = 2 / (length1 + 1);
  const a = regular ? alpha : alpha0;
  const a2 = regular ? alpha2 : alpha22;
  return {
    init() {
      const s = {
        atr: atrScale ? taStep.atr(regular ? length : length1) : null,
        atrSma: atrScale && !regular ? new WindowSma(length2) : null,
        emas: regular ? [] : [taStep.ema(length2), taStep.ema(length2), taStep.ema(length2), taStep.ema(length2)],
        signal: taStep.ema(signalLength),
        plots: Array.from({ length: 6 }, () => []),
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [],
        // up1[1] ... is na on bar 0 (the var history starts on bar 0), so math.max(...) is na and nz(..., C) gives C;
        // up12[1] ... are read through nz(): 0 on bar 0
        vars: {
          up1: NaN,
          up2: NaN,
          dn1: NaN,
          dn2: NaN,
          up12: NaN,
          up22: NaN,
          dn12: NaN,
          dn22: NaN,
          pBull: NaN,
          pBear: NaN,
          pDriver: NaN,
          pSignal: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [...s.atr ? [s.atr] : [], ...s.atrSma ? [s.atrSma] : [], ...s.emas, s.signal];
      s.lists = [...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const C = bars[i].close;
      const O = bars[i].open;
      const nUp1 = nz(max(C, O, v.up1 - (v.up1 - C) * a), C);
      const nUp2 = nz(max(C * C, O * O, v.up2 - (v.up2 - C * C) * a), C * C);
      const nDn1 = nz(min(C, O, v.dn1 + (C - v.dn1) * a), C);
      const nDn2 = nz(min(C * C, O * O, v.dn2 + (C * C - v.dn2) * a), C * C);
      v.up1 = nUp1;
      v.up2 = nUp2;
      v.dn1 = nDn1;
      v.dn2 = nDn2;
      const C2 = bars[i].high;
      const O2 = bars[i].low;
      const p12 = nz(v.up12);
      const p22 = nz(v.up22);
      const q12 = nz(v.dn12);
      const q22 = nz(v.dn22);
      v.up12 = nz(max(C2, O2, p12 - (p12 - C2) * a2), C2);
      v.up22 = regular ? nz(max(C2 * C2, O2 * O2, p22 - (p22 - C2 * C2) * alpha2), C2 * C2) : nz(max(C2 * C2, O2 * O2, p22 - (p22 - C2 * C2)));
      v.dn12 = nz(min(C2, O2, q12 + (C2 - q12) * a2), C2);
      v.dn22 = nz(min(C2 * C2, O2 * O2, q22 + (C2 * C2 - q22) * a2), C2 * C2);
      const vBull = Math.sqrt(v.dn2 - v.dn1 * v.dn1);
      const vBear = Math.sqrt(v.up2 - v.up1 * v.up1);
      const vBull2 = Math.sqrt(v.dn22 - v.dn12 * v.dn12);
      const vBear2 = Math.sqrt(v.up22 - v.up12 * v.up12);
      let bull;
      let bear;
      let bull2;
      let bear2;
      if (regular) {
        if (s.atr) {
          const atr = s.atr.step(bars[i].high, bars[i].low, C);
          bull = vBull / atr;
          bear = vBear / atr;
          bull2 = vBull2 / atr;
          bear2 = vBear2 / atr;
        } else {
          bull = vBull / 1;
          bear = vBear / 1;
          bull2 = vBull2 / 1;
          bear2 = vBear2 / 1;
        }
      } else {
        const e = s.emas;
        bull = e[0].step(vBull);
        bear = e[1].step(vBear);
        bull2 = e[2].step(vBull2);
        bear2 = e[3].step(vBear2);
        if (s.atr) {
          const den = s.atrSma.step(s.atr.step(bars[i].high, bars[i].low, C));
          bull /= den;
          bear /= den;
          bull2 /= den;
          bear2 /= den;
        } else {
          bull /= 1;
          bear /= 1;
          bull2 /= 1;
          bear2 /= 1;
        }
      }
      const driver = max(bull, bear);
      const signal = s.signal.step(driver);
      const p = s.plots;
      p[0][i] = { time, value: fin(bull) };
      p[1][i] = { time, value: fin(bear) };
      p[2][i] = { time, value: hilow ? fin(bull2) : NaN, color: gt(bull, bull2) ? RED_30 : GREEN_30 };
      p[3][i] = { time, value: hilow ? fin(bear2) : NaN, color: gt(bear, bear2) ? RED_30 : GREEN_30 };
      p[4][i] = { time, value: fin(signal) };
      p[5][i] = { time, value: breakOn ? fin(Math.sqrt(bull - bear)) : NaN };
      const diff = bull - bear;
      const pDiff = v.pBull - v.pBear;
      const bullCrossUp = bull > bear && v.pBull <= v.pBear;
      const bearCrossDn = bull < bear && v.pBull >= v.pBear;
      const fl = s.flags;
      fl[0][i] = bullCrossUp;
      fl[1][i] = bearCrossDn;
      fl[2][i] = driver > signal && v.pDriver <= v.pSignal;
      fl[3][i] = driver < signal && v.pDriver >= v.pSignal;
      fl[4][i] = breakOn && diff > 0 && pDiff <= 0;
      fl[5][i] = breakOn && diff < 0 && pDiff >= 0;
      fl[6][i] = hilow && bullCrossUp && gt(bull, bull2);
      fl[7][i] = hilow && bearCrossDn && gt(bear, bear2);
      v.pBull = bull;
      v.pBear = bear;
      v.pDriver = driver;
      v.pSignal = signal;
      for (let k = 0; k < 8; k++)
        if (fl[k][i])
          s.times[k].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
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
  {
    id: "alert0",
    title: "Andean \u2022 Bullish Regime Flip",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Bull crossed ABOVE Bear (Bullish regime flip)."
  },
  {
    id: "alert1",
    title: "Andean \u2022 Bearish Regime Flip",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Bull crossed BELOW Bear (Bearish regime flip)."
  },
  {
    id: "alert2",
    title: "Andean \u2022 Signal Cross Up",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Driver crossed ABOVE Signal (bullish thrust)."
  },
  {
    id: "alert3",
    title: "Andean \u2022 Signal Cross Down",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Driver crossed BELOW Signal (bearish thrust)."
  },
  {
    id: "alert4",
    title: "Andean \u2022 Break Turned Positive",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Break turned POSITIVE (bull > bear)."
  },
  {
    id: "alert5",
    title: "Andean \u2022 Break Turned Negative",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Break turned NEGATIVE (bear > bull)."
  },
  {
    id: "alert6",
    title: "Andean \u2022 Bullish Regime Flip (Hi/Lo Confirmed)",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Bullish flip CONFIRMED by High/Low envelopes."
  },
  {
    id: "alert7",
    title: "Andean \u2022 Bearish Regime Flip (Hi/Lo Confirmed)",
    message: "{{ticker}} {{interval}} \u2022 Andean Oscillator: Bearish flip CONFIRMED by High/Low envelopes."
  }
];
var GabrielsAndeanOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  GabrielsAndeanOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
