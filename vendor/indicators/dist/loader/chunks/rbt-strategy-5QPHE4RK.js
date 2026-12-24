import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rbt-strategy.ts
var defaultInputs = {
  enablePrevCandles: true,
  samePrevCandles: 2,
  enableBodyPercent: true,
  bodyPercentMin: 0.3,
  bodyPercentMax: 3,
  ignoreDoji: true,
  enableMeanRange: true,
  meanLength: 5,
  ignoreEngulf: true,
  enableWickCompare: false
};
var inputConfig = [
  { id: "enablePrevCandles", type: "bool", title: "Check: Prev Candles Same Dir?", defval: true },
  { id: "samePrevCandles", type: "int", title: "Prev Candles Same (0\u20134)", defval: 2, min: 0, max: 4 },
  { id: "enableBodyPercent", type: "bool", title: "Check: Cur > % Prev Body?", defval: true },
  { id: "bodyPercentMin", type: "float", title: "Body % Min (0.3)", defval: 0.3, min: 0.3, max: 2, step: 0.05 },
  { id: "bodyPercentMax", type: "float", title: "Body % Max (3.0)", defval: 3, min: 0.3, max: 3, step: 0.05 },
  { id: "ignoreDoji", type: "bool", title: "Ignore if Prev is Doji", defval: true },
  { id: "enableMeanRange", type: "bool", title: "Check: Cur >= Mean Full Candle?", defval: true },
  { id: "meanLength", type: "int", title: "Mean Candle Range (2-50)", defval: 5, min: 2, max: 50 },
  { id: "ignoreEngulf", type: "bool", title: "Ignore if Engulfing (Body Size)", defval: true },
  { id: "enableWickCompare", type: "bool", title: "Check: Cur wick > Prev wick (on/off)", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "LuckyFX RBtrader strategy",
  shortTitle: "LuckyFX RBtrader strategy",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullColor = "rgb(38, 129, 11)";
  const bearColor = "rgb(226, 10, 10)";
  return {
    init() {
      const s = { markers: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const O = (j) => j >= 0 ? bars[j].open : NaN;
      const H = (j) => j >= 0 ? bars[j].high : NaN;
      const L = (j) => j >= 0 ? bars[j].low : NaN;
      const C = (j) => j >= 0 ? bars[j].close : NaN;
      const dir = (j) => gt(C(j), O(j)) ? 1 : lt(C(j), O(j)) ? -1 : 0;
      const { open, high, low, close } = bars[i];
      const prevOpen = O(i - 1);
      const prevClose = C(i - 1);
      const prevBody = Math.abs(prevClose - prevOpen);
      const prevUpperWick = H(i - 1) - Math.max(prevOpen, prevClose);
      const prevLowerWick = Math.min(prevOpen, prevClose) - L(i - 1);
      const prevIsDoji = ge(prevUpperWick + prevLowerWick, 2 * prevBody);
      const prevIsBull = gt(prevClose, prevOpen);
      const prevIsBear = lt(prevClose, prevOpen);
      const curBody = Math.abs(close - open);
      const curRange = high - low;
      const isBull = gt(close, open);
      const isBear = lt(close, open);
      const isBullishEngulf = gt(curBody, prevBody + prevUpperWick);
      const isBearishEngulf = gt(curBody, prevBody + prevLowerWick);
      const curUpperWick = high - Math.max(open, close);
      const curLowerWick = Math.min(open, close) - low;
      let sumRange = 0;
      for (let k = 1; k <= cfg.meanLength; k++)
        sumRange += H(i - k) - L(i - k);
      const meanPrevRange = sumRange / cfg.meanLength;
      const isCurRangeBigEnough = !cfg.enableMeanRange || ge(curRange, meanPrevRange);
      const prevDir = prevIsBull ? 1 : prevIsBear ? -1 : 0;
      let match = true;
      if (cfg.samePrevCandles > 0) {
        for (let k = 2; k <= cfg.samePrevCandles + 1; k++)
          match = match && dir(i - k) === prevDir;
      }
      const lastNSameAsPrev = !cfg.enablePrevCandles || prevDir !== 0 && match;
      const bodyPercentOk = !cfg.enableBodyPercent || gt(curBody, cfg.bodyPercentMin * prevBody) && lt(curBody, cfg.bodyPercentMax * prevBody);
      const wickCondition = !cfg.enableWickCompare || isBull && gt(curLowerWick, prevLowerWick) || isBear && gt(curUpperWick, prevUpperWick);
      const dojiOk = !cfg.ignoreDoji || !prevIsDoji;
      const bull = isBull && prevIsBear && bodyPercentOk && dojiOk && (!cfg.ignoreEngulf || !isBullishEngulf) && lastNSameAsPrev && isCurRangeBigEnough && wickCondition;
      const bear = isBear && prevIsBull && bodyPercentOk && dojiOk && (!cfg.ignoreEngulf || !isBearishEngulf) && lastNSameAsPrev && isCurRangeBigEnough && wickCondition;
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(bars[i].time);
      if (bear)
        s.times[1].push(bars[i].time);
      const t = bars[i].time;
      if (bull)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: bullColor, size: "small" });
      if (bear)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: bearColor, size: "small" });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        // alertcondition(bull_bigger_than_bear, "Bullish Signal") / alertcondition(bear_bigger_than_bull, "Bearish Signal")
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
  { id: "alert0", title: "Bullish Signal", message: "Bullish > Bearish Setup" },
  { id: "alert1", title: "Bearish Signal", message: "Bearish > Bullish Setup" }
];
var RbtStrategy = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RbtStrategy,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
