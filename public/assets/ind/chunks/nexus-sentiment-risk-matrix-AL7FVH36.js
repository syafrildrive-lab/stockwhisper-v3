import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/nexus-sentiment-risk-matrix.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Nexus Buy Signal", message: "Risk-On: Bullish Sentiment & Risk metrics aligned." },
  { id: "alert1", title: "Nexus Sell Signal", message: "Risk-Off: Bearish Sentiment & Risk metrics aligned." }
];
var defaultInputs = {
  len: 14,
  atrLen: 22,
  atrMult: 3
};
var inputConfig = [
  { id: "len", type: "int", title: "Oscillator Length", defval: 14, min: 1 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 22, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3, min: 0.1, step: 0.1 }
];
var BULL = "#089981";
var BEAR = "#f23645";
var NEUTRAL = "#787b86";
var plotConfig = [
  { id: "plot0", title: "Equilibrium Level", color: String(color.new(NEUTRAL, 50)), lineWidth: 1 },
  { id: "plot1", title: "Nexus Sentiment", color: BULL, lineWidth: 2 }
];
var metadata = {
  title: "Nexus Sentiment & Risk Matrix [Pineify]",
  shortTitle: "Nexus S&R [Pineify]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fill0Top = String(color.new(BULL, 70));
  const fill0Bottom = String(color.new(BULL, 90));
  const fill1Top = String(color.new(BEAR, 90));
  const fill1Bottom = String(color.new(BEAR, 70));
  const midColor = String(color.new(NEUTRAL, 50));
  return {
    init() {
      const s = {
        rsi: taStep.rsi(cfg.len),
        stochHi: new WindowExtreme(false, cfg.len),
        stochLo: new WindowExtreme(true, cfg.len),
        stochSma: new WindowSma(3),
        cci: taStep.cci(cfg.len),
        atr: taStep.atr(cfg.atrLen),
        highest: new WindowExtreme(false, cfg.atrLen),
        lowest: new WindowExtreme(true, cfg.atrLen),
        sentiment: [],
        riskDir: [],
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { dir: 1, stoch: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.stochHi, s.stochLo, s.stochSma, s.cci, s.atr, s.highest, s.lowest];
      s.lists = [s.markers, ...s.times];
      s.series = [s.sentiment, s.riskDir, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rsiVal = s.rsi.step(b.close);
      const lo = s.stochLo.step(b.low);
      const k = 100 * (b.close - lo) / (s.stochHi.step(b.high) - lo);
      if (!Number.isNaN(k))
        s.vars.stoch = k;
      const stochVal = s.stochSma.step(s.vars.stoch);
      const c = s.cci.step(b.close);
      const cciNorm = gt(c, 100) ? 100 : lt(c, -100) ? 0 : (c + 100) / 2;
      const sent = (rsiVal + stochVal + cciNorm) / 3;
      s.sentiment[i] = sent;
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const chandLong = s.highest.step(b.high) - atrValue * cfg.atrMult;
      const chandShort = s.lowest.step(b.low) + atrValue * cfg.atrMult;
      const shortLvl = isNaN(chandShort) ? b.high : chandShort;
      const longLvl = isNaN(chandLong) ? b.low : chandLong;
      s.vars.dir = gt(b.close, shortLvl) ? 1 : lt(b.close, longLvl) ? -1 : s.vars.dir;
      s.riskDir[i] = s.vars.dir;
      const t = b.time;
      s.plot0[i] = { time: t, value: 50, color: midColor };
      s.plot1[i] = { time: t, value: sent, color: color.from_gradient(sent, 0, 100, BEAR, BULL) };
      const ch = i > 0 ? s.riskDir[i] - s.riskDir[i - 1] : NaN;
      const buy = gt(ch, 0) && gt(sent, 50);
      const sell = lt(ch, 0) && lt(sent, 50);
      if (buy) {
        s.markers.push({ time: t, position: "bottom", shape: "triangleUp", color: BULL, text: "BUY", textColor: BULL, size: "small" });
      }
      if (sell) {
        s.markers.push({ time: t, position: "top", shape: "triangleDown", color: BEAR, text: "SELL", textColor: BEAR, size: "small" });
      }
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(t);
      if (sell)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const sentiment = s.sentiment;
      const fills = [
        {
          plot1: "plot1",
          plot2: "plot0",
          options: { title: "Bullish Zone" },
          gradient: {
            topValue: sentiment.map((v) => Math.max(v, 50)),
            bottomValue: new Array(n).fill(50),
            topColor: new Array(n).fill(fill0Top),
            bottomColor: new Array(n).fill(fill0Bottom)
          }
        },
        {
          plot1: "plot0",
          plot2: "plot1",
          options: { title: "Bearish Zone" },
          gradient: {
            topValue: new Array(n).fill(50),
            bottomValue: sentiment.map((v) => Math.min(v, 50)),
            topColor: new Array(n).fill(fill1Top),
            bottomColor: new Array(n).fill(fill1Bottom)
          }
        }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills,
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
var NexusSentimentRiskMatrix = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  NexusSentimentRiskMatrix,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
