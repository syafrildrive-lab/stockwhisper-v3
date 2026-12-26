import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mesa-phase-adaptive-band-trend.ts
import { taStep, math, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Long Signal", message: "Phase-Responsive Band Trend Long Signal on {{ticker}}" },
  { id: "alert1", title: "Short Signal", message: "Phase-Responsive Band Trend Short Signal on {{ticker}}" }
];
var defaultInputs = {
  src: "hl2",
  fastLimit: 0.5,
  slowLimit: 0.05,
  trendLength: 20,
  volLength: 20,
  activeMult: 1.5,
  slowMult: 3,
  showBands: true,
  showFill: true,
  showSignals: true,
  colorBars: true,
  longColor: "rgb(57, 255, 20)",
  shortColor: "rgb(138, 43, 226)"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "fastLimit", type: "float", title: "Fast Limit", defval: 0.5, min: 0.01, max: 1, step: 0.01 },
  { id: "slowLimit", type: "float", title: "Slow Limit", defval: 0.05, min: 1e-3, max: 1, step: 1e-3 },
  { id: "trendLength", type: "int", title: "Trend Length", defval: 20, min: 2 },
  { id: "volLength", type: "int", title: "Volatility Length", defval: 20, min: 2 },
  { id: "activeMult", type: "float", title: "Active Multiplier", defval: 1.5, min: 0.1, step: 0.1 },
  { id: "slowMult", type: "float", title: "Slow Multiplier", defval: 3, min: 0.1, step: 0.1 },
  { id: "showBands", type: "bool", title: "Show Bands", defval: true },
  { id: "showFill", type: "bool", title: "Show Fill", defval: true },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: true },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true },
  { id: "longColor", type: "color", title: "Bullish Color", defval: "rgb(57, 255, 20)" },
  { id: "shortColor", type: "color", title: "Bearish Color", defval: "rgb(138, 43, 226)" }
];
var plotConfig = [
  { id: "plot0", title: "Trend", color: "rgb(57, 255, 20)", lineWidth: 2 },
  { id: "plot1", title: "Upper Phase Band", color: "rgba(57, 255, 20, 0.65)", lineWidth: 1 },
  { id: "plot2", title: "Lower Phase Band", color: "rgba(138, 43, 226, 0.65)", lineWidth: 1 }
];
var metadata = {
  title: "MESA Phase-Adaptive Band Trend",
  shortTitle: "MESA Phase-Adaptive Band Trend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var atan = (x) => math.atan(x);
var at = (a, i, k) => i - k >= 0 && !isNaN(a[i - k]) ? a[i - k] : 0;
var fir = (a, i) => 0.0962 * a[i] + 0.5769 * at(a, i, 2) - 0.5769 * at(a, i, 4) - 0.0962 * at(a, i, 6);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const upperColor = String(color.new(cfg.longColor, 35));
  const lowerColor = String(color.new(cfg.shortColor, 35));
  const longFill = cfg.showFill ? String(color.new(cfg.longColor, 90)) : "transparent";
  const shortFill = cfg.showFill ? String(color.new(cfg.shortColor, 90)) : "transparent";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const ema = taStep.ema(cfg.trendLength);
      const dev = taStep.stdev();
      const s = {
        ema,
        dev,
        src: [],
        smooth: [],
        detrender: [],
        q1: [],
        i1: [],
        i2: [],
        q2: [],
        re: [],
        im: [],
        phase: [],
        stdevRet: [],
        sq: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema, dev],
        vars: { period: 10, SQ: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [
        s.src,
        s.smooth,
        s.detrender,
        s.q1,
        s.i1,
        s.i2,
        s.q2,
        s.re,
        s.im,
        s.phase,
        s.stdevRet,
        s.sq,
        s.plot0,
        s.plot1,
        s.plot2,
        s.fillColors,
        ...s.flags
      ];
      return s;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = st.vars;
      const { src, smooth, detrender, q1, i1, i2, q2, re, im, phase } = st;
      const s = value(b);
      src[i] = s;
      const srcAt = (k) => i - k >= 0 && !isNaN(src[i - k]) ? src[i - k] : s;
      smooth[i] = (4 * s + 3 * srcAt(1) + 2 * srcAt(2) + srcAt(3)) / 10;
      const previousPeriod = i > 0 && !isNaN(v.period) ? v.period : 10;
      const periodFactor = 0.075 * previousPeriod + 0.54;
      detrender[i] = fir(smooth, i) * periodFactor;
      q1[i] = fir(detrender, i) * periodFactor;
      i1[i] = at(detrender, i, 3);
      const jI = fir(i1, i) * periodFactor;
      const jQ = fir(q1, i) * periodFactor;
      const i2Raw = i1[i] - jQ;
      const q2Raw = q1[i] + jI;
      i2[i] = 0.2 * i2Raw + 0.8 * at(i2, i, 1);
      q2[i] = 0.2 * q2Raw + 0.8 * at(q2, i, 1);
      const reRaw = i2[i] * at(i2, i, 1) + q2[i] * at(q2, i, 1);
      const imRaw = i2[i] * at(q2, i, 1) - q2[i] * at(i2, i, 1);
      re[i] = 0.2 * reRaw + 0.8 * at(re, i, 1);
      im[i] = 0.2 * imRaw + 0.8 * at(im, i, 1);
      const angle = ne(re[i], 0) ? atan(im[i] / re[i]) * 180 / Math.PI : 0;
      const rawPeriod = ne(angle, 0) ? Math.abs(360 / angle) : previousPeriod;
      let limitedPeriod = Math.min(rawPeriod, 1.5 * previousPeriod);
      limitedPeriod = Math.max(limitedPeriod, 0.67 * previousPeriod);
      limitedPeriod = Math.max(6, Math.min(50, limitedPeriod));
      v.period = 0.2 * limitedPeriod + 0.8 * previousPeriod;
      phase[i] = ne(i1[i], 0) ? atan(q1[i] / i1[i]) * 180 / Math.PI : at(phase, i, 1);
      let deltaPhase = at(phase, i, 1) - phase[i];
      deltaPhase = Math.max(deltaPhase, 1);
      let alphaPhase = cfg.fastLimit / deltaPhase;
      alphaPhase = Math.max(alphaPhase, cfg.slowLimit);
      const phaseRange = Math.max(cfg.fastLimit - cfg.slowLimit, 1e-4);
      const phaseActivity = Math.max(0, Math.min(1, (alphaPhase - cfg.slowLimit) / phaseRange));
      const trend = st.ema.step(s);
      const priceReturn = i > 0 && ne(src[i - 1], 0) ? (s - src[i - 1]) / src[i - 1] : 0;
      st.stdevRet[i] = st.dev.step(priceReturn, cfg.volLength);
      const volatility = i > 0 ? st.stdevRet[i - 1] : NaN;
      const adaptiveMult = cfg.slowMult - (cfg.slowMult - cfg.activeMult) * phaseActivity;
      const upperBand = trend + adaptiveMult * volatility * trend;
      const lowerBand = trend - adaptiveMult * volatility * trend;
      const close = b.close;
      if (gt(close, upperBand))
        v.SQ = 1;
      else if (lt(close, lowerBand))
        v.SQ = -1;
      const SQ = v.SQ;
      st.sq[i] = SQ;
      const longSignal = SQ === 1 && i > 0 && st.sq[i - 1] !== 1;
      const shortSignal = SQ === -1 && i > 0 && st.sq[i - 1] !== -1;
      const col = SQ === 1 ? cfg.longColor : cfg.shortColor;
      if (cfg.showSignals && longSignal) {
        st.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: cfg.longColor,
          size: "small",
          text: "LONG",
          textColor: color.white
        });
      }
      if (cfg.showSignals && shortSignal) {
        st.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: cfg.shortColor,
          size: "small",
          text: "SHORT",
          textColor: color.white
        });
      }
      if (cfg.colorBars)
        st.barColors.push({ time: t, color: col });
      st.plot0[i] = { time: t, value: trend, color: col };
      st.plot1[i] = { time: t, value: cfg.showBands ? upperBand : NaN, color: upperColor };
      st.plot2[i] = { time: t, value: cfg.showBands ? lowerBand : NaN, color: lowerColor };
      st.fillColors[i] = SQ === 1 ? longFill : shortFill;
      st.flags[0][i] = longSignal;
      st.flags[1][i] = shortSignal;
      if (longSignal)
        st.times[0].push(t);
      if (shortSignal)
        st.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Phase Band Fill" }, colors: s.fillColors.slice() }],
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
var MesaPhaseAdaptiveBandTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MesaPhaseAdaptiveBandTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
