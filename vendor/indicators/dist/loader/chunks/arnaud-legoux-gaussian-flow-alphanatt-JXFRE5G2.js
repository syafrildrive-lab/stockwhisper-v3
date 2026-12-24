import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/arnaud-legoux-gaussian-flow-alphanatt.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  almaLength: 21,
  almaOffset: 0.85,
  almaSigma: 6,
  envelopeMode: "Adaptive",
  envelopeMultiplier: 1.5,
  adaptivePeriod: 20,
  gradientDepth: 10,
  momentumLength: 14,
  signalSmoothing: 3
};
var inputConfig = [
  { id: "almaLength", type: "int", title: "ALMA Period", defval: 21, min: 5, max: 100 },
  { id: "almaOffset", type: "float", title: "Gaussian Offset", defval: 0.85, min: 0, max: 1, step: 0.05 },
  { id: "almaSigma", type: "float", title: "Gaussian Sigma", defval: 6, min: 1, max: 10, step: 0.5 },
  { id: "envelopeMode", type: "string", title: "Envelope Mode", defval: "Adaptive", options: ["Fixed", "Adaptive", "Hybrid"] },
  { id: "envelopeMultiplier", type: "float", title: "Envelope Multiplier", defval: 1.5, min: 0.5, max: 3, step: 0.1 },
  { id: "adaptivePeriod", type: "int", title: "Adaptive Period", defval: 20, min: 10, max: 50 },
  { id: "gradientDepth", type: "int", title: "Gradient Depth", defval: 10, min: 5, max: 15 },
  { id: "momentumLength", type: "int", title: "Momentum Length", defval: 14, min: 5, max: 30 },
  { id: "signalSmoothing", type: "int", title: "Signal Smoothing", defval: 3, min: 1, max: 10 }
];
var BULL = "#00F1FF";
var BEAR = "#FF019A";
var LEVEL_TRANSP = [0, 70, 75, 80, 83, 86, 89, 92, 95, 98];
var FILL_TRANSP = [70, 75, 80, 83, 86, 89, 92, 95, 98, 99];
var levelPlots = (side, first, c) => LEVEL_TRANSP.map((t, k) => ({
  id: `plot${first + k}`,
  title: k === 0 ? `${side} Envelope` : `${side === "Upper" ? "UB" : "LB"}${k + 1}`,
  color: String(color.new(c, t)),
  lineWidth: 1,
  display: "none"
}));
var plotConfig = [
  { id: "plot0", title: "ALMA Gaussian", color: BULL, lineWidth: 2 },
  ...levelPlots("Upper", 1, BEAR),
  ...levelPlots("Lower", 11, BULL)
];
var metadata = {
  title: "Arnaud Legoux Gaussian Flow | AlphaNatt",
  shortTitle: "Arnaud Legoux Gaussian Flow | AlphaNatt",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.almaLength;
  const m = cfg.almaOffset * (len - 1);
  const sg = len / cfg.almaSigma;
  const weights = [];
  let weightSum = 0;
  for (let i = 0; i <= len - 1; i++) {
    const weight = Math.exp(-Math.pow(i - m, 2) / (2 * Math.pow(sg, 2)));
    weights.push(weight);
    weightSum = weightSum + weight;
  }
  const prev = (a, i, k = 1) => i - k >= 0 ? a[i - k] : NaN;
  const p = cfg.adaptivePeriod;
  const mult = cfg.envelopeMultiplier;
  const gaussianMult = Math.exp(-Math.pow(0.5, 2) / (2 * Math.pow(0.3, 2)));
  const depth = cfg.gradientDepth;
  const cu = LEVEL_TRANSP.map((tr) => String(color.new(BEAR, tr)));
  const cl = LEVEL_TRANSP.map((tr) => String(color.new(BULL, tr)));
  const pv = (x) => Number.isFinite(x) ? x : NaN;
  return {
    init() {
      const s = {
        ema: taStep.ema(cfg.signalSmoothing),
        atr: taStep.atr(p),
        avgAccel: new WindowSma(p),
        std: new WindowStdev(p),
        momEma: taStep.ema(5),
        trendEma: taStep.ema(5),
        close: [],
        almaSmooth: [],
        strongUp: [],
        strongDown: [],
        plots: Array.from({ length: 21 }, () => []),
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [
        s.ema,
        s.atr,
        ...cfg.envelopeMode === "Adaptive" ? [s.avgAccel] : [],
        ...cfg.envelopeMode === "Hybrid" ? [s.std] : [],
        s.momEma,
        s.trendEma
      ];
      s.lists = s.times;
      s.series = [s.close, s.almaSmooth, s.strongUp, s.strongDown, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, bar, bars) {
      const b = bars[bar];
      const time = b.time;
      const close = s.close;
      const c = b.close;
      close[bar] = c;
      let wtdSum = 0;
      for (let i = 0; i <= len - 1; i++)
        wtdSum = wtdSum + (bar - i >= 0 ? close[bar - i] : NaN) * weights[i];
      const alma = wtdSum / weightSum;
      const almaSmooth = s.ema.step(alma) ?? NaN;
      s.almaSmooth[bar] = almaSmooth;
      const atr = s.atr.step(b.high, b.low, b.close) ?? NaN;
      let baseWidth;
      if (cfg.envelopeMode === "Adaptive") {
        const accel = Math.abs(almaSmooth - prev(s.almaSmooth, bar));
        const avgAccel = s.avgAccel.step(accel);
        baseWidth = atr * mult * (1 + accel / avgAccel);
      } else if (cfg.envelopeMode === "Hybrid") {
        const std = s.std.step(c - almaSmooth);
        baseWidth = (atr + std) / 2 * mult;
      } else {
        baseWidth = atr * mult;
      }
      const momentum = almaSmooth - prev(s.almaSmooth, bar, cfg.momentumLength);
      const momentumNorm = s.momEma.step(momentum) ?? NaN;
      const envelopeWidth = baseWidth * gaussianMult;
      const momentumAdjust = 1 + Math.abs(momentumNorm) / almaSmooth * 10;
      const finalEnvelope = envelopeWidth * momentumAdjust;
      const upper = almaSmooth + 2 * finalEnvelope;
      const lower = almaSmooth - 2 * finalEnvelope;
      const trendMA = s.trendEma.step(momentum / almaSmooth * 100) ?? NaN;
      const strongUp = gt(trendMA, 0.5) && gt(c, almaSmooth);
      const strongDown = lt(trendMA, -0.5) && lt(c, almaSmooth);
      s.strongUp[bar] = strongUp;
      s.strongDown[bar] = strongDown;
      const pc = prev(close, bar);
      const pa = prev(s.almaSmooth, bar);
      const crossUp = c > almaSmooth && pc <= pa;
      const crossDown = c < almaSmooth && pc >= pa;
      const flags = [
        // trendLong = ta.crossover(close, almaSmooth) and strongUptrend / trendShort
        crossUp && strongUp,
        crossDown && strongDown,
        // meanRevLong = close < almaSmooth - finalEnvelope * 0.95 and trendMA > -0.5 / meanRevShort
        lt(c, almaSmooth - finalEnvelope * 0.95) && gt(trendMA, -0.5),
        gt(c, almaSmooth + finalEnvelope * 0.95) && lt(trendMA, 0.5),
        // strongUptrend and not strongUptrend[1] (false before the first bar) / the same for the down trend
        strongUp && !(bar > 0 && s.strongUp[bar - 1]),
        strongDown && !(bar > 0 && s.strongDown[bar - 1])
      ];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][bar] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
      s.plots[0][bar] = { time, value: pv(almaSmooth), color: gt(c, almaSmooth) ? BULL : BEAR };
      const upStep = (upper - almaSmooth) / depth;
      const loStep = (almaSmooth - lower) / depth;
      for (let k = 0; k < LEVEL_TRANSP.length; k++) {
        s.plots[1 + k][bar] = { time, value: pv(k === 0 ? upper : k === 1 ? upper - upStep : upper - upStep * k), color: cu[k] };
        s.plots[11 + k][bar] = { time, value: pv(k === 0 ? lower : k === 1 ? lower + loStep : lower + loStep * k), color: cl[k] };
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      plots.plot0 = s.plots[0].slice();
      for (let k = 0; k < LEVEL_TRANSP.length; k++) {
        plots[`plot${1 + k}`] = s.plots[1 + k].slice();
        plots[`plot${11 + k}`] = s.plots[11 + k].slice();
      }
      const fills = [
        ...FILL_TRANSP.map((tr, k) => ({
          plot1: `plot${1 + k}`,
          plot2: k === 9 ? "plot0" : `plot${2 + k}`,
          options: { color: String(color.new(BEAR, tr)) }
        })),
        ...FILL_TRANSP.map((tr, k) => ({
          plot1: `plot${11 + k}`,
          plot2: k === 9 ? "plot0" : `plot${12 + k}`,
          options: { color: String(color.new(BULL, tr)) }
        }))
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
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
  { id: "alert0", title: "ALMA Trend Long", message: "Price crossed above ALMA in strong uptrend" },
  { id: "alert1", title: "ALMA Trend Short", message: "Price crossed below ALMA in strong downtrend" },
  { id: "alert2", title: "ALMA Mean Reversion Long", message: "Price in lower Gaussian zone - potential bounce" },
  { id: "alert3", title: "ALMA Mean Reversion Short", message: "Price in upper Gaussian zone - potential pullback" },
  { id: "alert4", title: "ALMA Strong Uptrend", message: "Strong uptrend detected" },
  { id: "alert5", title: "ALMA Strong Downtrend", message: "Strong downtrend detected" }
];
var ArnaudLegouxGaussianFlowAlphanatt = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ArnaudLegouxGaussianFlowAlphanatt,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
