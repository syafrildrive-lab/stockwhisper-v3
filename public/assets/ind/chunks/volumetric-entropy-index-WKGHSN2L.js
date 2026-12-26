import {
  WindowExtreme,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volumetric-entropy-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaLen: 20,
  lookback: 2,
  driftSmoothLen: 5,
  showBg: true,
  bgGreen: color.green,
  bgRed: color.red,
  bgAlpha: 30,
  showEMAs: true,
  emaUpColor: color.lime,
  emaDownColor: color.red,
  dnaLineWidth: 2,
  dnaFadeAmount: 70,
  showNetDrift: false,
  netDriftColor: color.orange,
  netDriftWidth: 2,
  netDriftAlpha: 0,
  showDriftStrength: false,
  driftStrengthColor: color.aqua,
  driftStrengthWidth: 2,
  driftStrengthAlpha: 0,
  showBaseline: false,
  baselineColor: color.white,
  baselineWidth: 2,
  bandUpColor: color.green,
  bandDownColor: color.red,
  bandWidth: 2,
  bandAlpha: 20,
  bandMult: 2,
  envelopePercent: 0.2
};
var inputConfig = [
  { id: "emaLen", type: "int", title: "EMA Length", defval: 20, min: 1 },
  { id: "lookback", type: "int", title: "Drift Lookback (bars)", defval: 2, min: 1 },
  { id: "driftSmoothLen", type: "int", title: "Drift Smooth Length", defval: 5, min: 1 },
  { id: "showBg", type: "bool", title: "Show Agreement Background", defval: true },
  { id: "bgGreen", type: "color", title: "Up-Up Background Color", defval: color.green },
  { id: "bgRed", type: "color", title: "Down-Down Background Color", defval: color.red },
  { id: "bgAlpha", type: "int", title: "Background Transparency", defval: 30, min: 0, max: 100 },
  { id: "showEMAs", type: "bool", title: "Show EMA DNA Lines", defval: true },
  { id: "emaUpColor", type: "color", title: "Up EMA Color", defval: color.lime },
  { id: "emaDownColor", type: "color", title: "Down EMA Color", defval: color.red },
  { id: "dnaLineWidth", type: "int", title: "DNA Line Width", defval: 2, min: 1, max: 5 },
  { id: "dnaFadeAmount", type: "int", title: "Fade Inactive EMA (%)", defval: 70, min: 0, max: 100 },
  { id: "showNetDrift", type: "bool", title: "Show Smoothed Net Drift", defval: false },
  { id: "netDriftColor", type: "color", title: "Net Drift Color", defval: color.orange },
  { id: "netDriftWidth", type: "int", title: "Net Drift Line Width", defval: 2, min: 1, max: 5 },
  { id: "netDriftAlpha", type: "int", title: "Net Drift Transparency", defval: 0, min: 0, max: 100 },
  { id: "showDriftStrength", type: "bool", title: "Show Drift Strength", defval: false },
  { id: "driftStrengthColor", type: "color", title: "Drift Strength Color", defval: color.aqua },
  { id: "driftStrengthWidth", type: "int", title: "Drift Strength Width", defval: 2, min: 1, max: 5 },
  { id: "driftStrengthAlpha", type: "int", title: "Drift Strength Transparency", defval: 0, min: 0, max: 100 },
  { id: "showBaseline", type: "bool", title: "Show Drift Baseline + Bands", defval: false },
  { id: "baselineColor", type: "color", title: "Baseline Color", defval: color.white },
  { id: "baselineWidth", type: "int", title: "Baseline Width", defval: 2, min: 1, max: 5 },
  { id: "bandUpColor", type: "color", title: "Up Drift Band Color", defval: color.green },
  { id: "bandDownColor", type: "color", title: "Down Drift Band Color", defval: color.red },
  { id: "bandWidth", type: "int", title: "Band Line Width", defval: 2, min: 1, max: 5 },
  { id: "bandAlpha", type: "int", title: "Band Transparency (%)", defval: 20, min: 0, max: 100 },
  { id: "bandMult", type: "float", title: "Band Width Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "envelopePercent", type: "float", title: "Baseline Envelope Offset (%)", defval: 0.2, min: 1e-3, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA Up", color: color.lime, lineWidth: 2 },
  { id: "plot1", title: "EMA Down", color: color.red, lineWidth: 2 },
  { id: "plot2", title: "Smoothed Net Drift", color: color.orange, lineWidth: 2 },
  { id: "plot3", title: "Drift Strength", color: color.aqua, lineWidth: 2 },
  { id: "plot4", title: "Drift Baseline", color: color.white, lineWidth: 2 },
  { id: "plot5", title: "Envelope Top", color: color.white, lineWidth: 1 },
  { id: "plot6", title: "Envelope Bottom", color: color.white, lineWidth: 1 },
  { id: "plot7", title: "Upper Band", color: String(color.new(color.green, 20)), lineWidth: 2 },
  { id: "plot8", title: "Lower Band", color: String(color.new(color.red, 20)), lineWidth: 2 }
];
var metadata = {
  title: "Volumetric Entropy Index",
  shortTitle: "VEI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lb = cfg.lookback;
  const bgUp = String(color.new(cfg.bgGreen, 100 - cfg.bgAlpha));
  const bgDn = String(color.new(cfg.bgRed, 100 - cfg.bgAlpha));
  const upActive = String(color.new(cfg.emaUpColor, 0));
  const upFaded = String(color.new(cfg.emaUpColor, cfg.dnaFadeAmount));
  const dnActive = String(color.new(cfg.emaDownColor, 0));
  const dnFaded = String(color.new(cfg.emaDownColor, cfg.dnaFadeAmount));
  const netCol = String(color.new(cfg.netDriftColor, cfg.netDriftAlpha));
  const strengthCol = String(color.new(cfg.driftStrengthColor, cfg.driftStrengthAlpha));
  const bandUp = String(color.new(cfg.bandUpColor, cfg.bandAlpha));
  const bandDn = String(color.new(cfg.bandDownColor, cfg.bandAlpha));
  return {
    init() {
      const s = {
        emaUp: taStep.ema(cfg.emaLen),
        emaDown: taStep.ema(cfg.emaLen),
        rmaUp: taStep.rma(cfg.driftSmoothLen),
        rmaDn: taStep.rma(cfg.driftSmoothLen),
        emaDelta: taStep.ema(10),
        emaStrength: taStep.ema(10),
        emaMid: taStep.ema(10),
        stdev: new WindowStdev(10),
        highest: new WindowExtreme(false, 50),
        up: [],
        downF: [],
        delta: [],
        strength: [],
        high50: [],
        plots: Array.from({ length: 9 }, () => []),
        bgColors: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.emaUp, s.emaDown, s.rmaUp, s.rmaDn, s.emaDelta, s.emaStrength, s.emaMid, s.stdev, s.highest];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.up, s.downF, s.delta, s.strength, s.high50, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const upVol = gt(b.close, b.open) ? b.volume ?? NaN : 0;
      const dnVol = lt(b.close, b.open) ? -(b.volume ?? NaN) : 0;
      const emaUp = s.emaUp.step(upVol);
      const emaDownF = -s.emaDown.step(dnVol);
      s.up[i] = emaUp;
      s.downF[i] = emaDownF;
      const rawUpDrift = i >= lb ? emaUp - s.up[i - lb] : NaN;
      const rawDnDrift = i >= lb ? emaDownF - s.downF[i - lb] : NaN;
      const smoothUpDrift = s.rmaUp.step(rawUpDrift);
      const smoothDnDrift = s.rmaDn.step(rawDnDrift);
      const driftDelta = emaUp - emaDownF;
      const smoothedDelta = s.emaDelta.step(driftDelta);
      const smoothedStrength = s.emaStrength.step(Math.abs(driftDelta));
      const mid = s.emaMid.step((emaUp + emaDownF) / 2);
      const stdevDelta = s.stdev.step(driftDelta);
      const high50 = s.highest.step(smoothedStrength);
      s.delta[i] = smoothedDelta;
      s.strength[i] = smoothedStrength;
      s.high50[i] = high50;
      const upR = gt(smoothUpDrift, 0);
      const dnR = gt(smoothDnDrift, 0);
      if (cfg.showBg) {
        if (upR && dnR)
          s.bgColors.push({ time: t, color: bgUp });
        else if (!upR && !dnR)
          s.bgColors.push({ time: t, color: bgDn });
      }
      const p = s.plots;
      const greenDominant = gt(emaUp, emaDownF);
      p[0][i] = { time: t, value: cfg.showEMAs ? emaUp : NaN, color: greenDominant ? upActive : upFaded };
      p[1][i] = { time: t, value: cfg.showEMAs ? emaDownF : NaN, color: greenDominant ? dnFaded : dnActive };
      p[2][i] = { time: t, value: cfg.showNetDrift ? smoothedDelta : NaN, color: netCol };
      p[3][i] = { time: t, value: cfg.showDriftStrength ? smoothedStrength : NaN, color: strengthCol };
      const rangeBand = stdevDelta * cfg.bandMult;
      const envelopeOffset = mid * cfg.envelopePercent;
      const positive = gt(driftDelta, 0);
      p[4][i] = { time: t, value: cfg.showBaseline ? mid : NaN, color: cfg.baselineColor };
      p[5][i] = { time: t, value: cfg.showBaseline ? mid + envelopeOffset : NaN, color: cfg.baselineColor };
      p[6][i] = { time: t, value: cfg.showBaseline ? mid - envelopeOffset : NaN, color: cfg.baselineColor };
      p[7][i] = { time: t, value: cfg.showBaseline ? mid + rangeBand : NaN, color: positive ? bandUp : bandDn };
      p[8][i] = { time: t, value: cfg.showBaseline ? mid - rangeBand : NaN, color: positive ? bandDn : bandUp };
      const prev = (a) => i > 0 ? a[i - 1] : NaN;
      const pu = prev(s.up), pd = prev(s.downF), pDelta = prev(s.delta), pStr = prev(s.strength), pHigh = prev(s.high50);
      const f = s.flags;
      f[0][i] = upR && dnR;
      f[1][i] = !upR && !dnR;
      f[2][i] = emaUp > emaDownF && pu <= pd;
      f[3][i] = emaUp < emaDownF && pu >= pd;
      f[4][i] = smoothedDelta > 0 && pDelta <= 0;
      f[5][i] = smoothedDelta < 0 && pDelta >= 0;
      f[6][i] = smoothedStrength > high50 && pStr <= pHigh;
      for (let k = 0; k < 7; k++)
        if (f[k][i])
          s.times[k].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      for (let k = 0; k < 9; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Drift Agreement Up", message: "Both drift directions rising (Green Background)" },
  { id: "alert1", title: "Drift Agreement Down", message: "Both drift directions falling (Red Background)" },
  { id: "alert2", title: "EMA DNA Bull Cross", message: "EMA Up crossed above EMA Down" },
  { id: "alert3", title: "EMA DNA Bear Cross", message: "EMA Up crossed below EMA Down" },
  { id: "alert4", title: "Net Drift Bullish", message: "Smoothed Net Drift crossed above 0" },
  { id: "alert5", title: "Net Drift Bearish", message: "Smoothed Net Drift crossed below 0" },
  { id: "alert6", title: "Drift Strength Spike", message: "Drift Strength is spiking above 50-bar high" }
];
var VolumetricEntropyIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumetricEntropyIndex,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
