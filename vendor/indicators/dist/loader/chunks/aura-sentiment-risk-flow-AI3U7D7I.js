import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aura-sentiment-risk-flow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  smoothLen: 3,
  atrLen: 22,
  atrMult: 3,
  colBull: "#089981",
  colBear: "#f23645",
  colNeut: "#787b86"
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "Sentiment Length", defval: 14, min: 1 },
  { id: "smoothLen", type: "int", title: "Smoothing Factor", defval: 3, min: 1 },
  { id: "atrLen", type: "int", title: "Risk Lookback", defval: 22, min: 1 },
  { id: "atrMult", type: "float", title: "Risk Multiplier", defval: 3, min: 0.1, step: 0.1 },
  { id: "colBull", type: "color", title: "Bullish Color", defval: "#089981" },
  { id: "colBear", type: "color", title: "Bearish Color", defval: "#f23645" },
  { id: "colNeut", type: "color", title: "Neutral/Risk Color", defval: "#787b86" }
];
var plotConfig = [
  { id: "plot0", title: "Sentiment Aura", color: "#089981", lineWidth: 3, style: "columns" },
  { id: "plot1", title: "Signal Edge", color: String(color.new(color.white, 80)), lineWidth: 1 },
  { id: "plot2", title: "Risk Flow", color: String(color.new("#787b86", 70)), lineWidth: 1, style: "area", histbase: -50, display: "none" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: String(color.new("#787b86", 70)), linestyle: "dotted" }
];
var metadata = {
  title: "Aura Sentiment & Risk Flow [Pineify]",
  shortTitle: "Aura Flow",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const neutFade = String(color.new(cfg.colNeut, 50));
  const bearGrad = String(color.new(cfg.colBear, 20));
  const bullGrad = String(color.new(cfg.colBull, 20));
  const edgeColor = String(color.new(color.white, 80));
  const flowColor = String(color.new(cfg.colNeut, 70));
  const bgExtreme = String(color.new(cfg.colNeut, 90));
  return {
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLen),
        sma: new WindowSma(cfg.smoothLen),
        atr: taStep.atr(cfg.atrLen),
        hi: new WindowExtreme(false, cfg.atrLen),
        lo: new WindowExtreme(true, cfg.atrLen),
        up: taStep.crossover(),
        dn: taStep.crossunder(),
        sentiment: [],
        plots: [[], [], []],
        markers: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.sma, s.atr, s.hi, s.lo, s.up, s.dn];
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.sentiment, ...s.plots, ...s.flags];
      return s;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const t = b.time;
      const rawRSI = st.rsi.step(b.close);
      const s = st.sma.step(rawRSI - 50);
      st.sentiment[i] = s;
      const prev = i > 0 ? st.sentiment[i - 1] : NaN;
      const atrValue = st.atr.step(b.high, b.low, b.close);
      const highestHigh = st.hi.step(b.close);
      const lowestLow = st.lo.step(b.close);
      const crossUp = st.up.step(s, 0);
      const crossDn = st.dn.step(s, 0);
      const chandLong = highestHigh - atrValue * cfg.atrMult;
      const chandShort = lowestLow + atrValue * cfg.atrMult;
      const riskRange = highestHigh - lowestLow;
      const riskOsc = gt(riskRange, 0) ? (b.close - chandShort) / riskRange * 50 : 0;
      const riskOscInv = gt(riskRange, 0) ? (chandLong - b.close) / riskRange * 50 : 0;
      const isUptrend = gt(s, 0);
      const isDowntrend = lt(s, 0);
      const momentumFading = isUptrend && lt(s, prev) || isDowntrend && gt(s, prev);
      const colorAura = momentumFading ? neutFade : color.from_gradient(s, -50, 50, bearGrad, bullGrad);
      st.plots[0][i] = { time: t, value: s, color: colorAura };
      st.plots[1][i] = { time: t, value: s, color: edgeColor };
      const riskFlow = Math.abs(s) - Math.abs(riskOsc - riskOscInv);
      st.plots[2][i] = { time: t, value: Number.isFinite(riskFlow) ? riskFlow : NaN, color: flowColor };
      if (crossUp) {
        st.markers.push({
          time: t,
          position: "atPriceBottom",
          price: -5,
          shape: "labelUp",
          color: cfg.colBull,
          text: "BUY",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (crossDn) {
        st.markers.push({
          time: t,
          position: "atPriceTop",
          price: 5,
          shape: "labelDown",
          color: cfg.colBear,
          text: "SELL",
          textColor: color.white,
          size: "tiny"
        });
      }
      const isExtreme = gt(Math.abs(s), 40);
      if (isExtreme)
        st.bgColors.push({ time: t, color: bgExtreme });
      const f = [crossUp, crossDn, isExtreme];
      for (let k = 0; k < 3; k++) {
        st.flags[k][i] = f[k];
        if (f[k])
          st.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: String(color.new(cfg.colNeut, 70)), linestyle: "dotted" } }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Aura Buy Signal", message: "Aura Flow: BUY Signal - Bullish Sentiment Crossing Up" },
  { id: "alert1", title: "Aura Sell Signal", message: "Aura Flow: SELL Signal - Bearish Sentiment Crossing Down" },
  { id: "alert2", title: "Aura Extreme Risk", message: "Aura Flow: Extreme Risk Zone - Sentiment at extremes" }
];
var AuraSentimentRiskFlow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AuraSentimentRiskFlow,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
