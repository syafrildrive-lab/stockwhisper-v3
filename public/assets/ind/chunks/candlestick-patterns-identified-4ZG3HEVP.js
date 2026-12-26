import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candlestick-patterns-identified.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  trend: 5,
  dojiSize: 0.05,
  bullColor: color.lime,
  bearColor: color.red,
  dojiColor: color.white,
  bullText: color.lime,
  bearText: color.red,
  dojiText: color.white
};
var inputConfig = [
  { id: "trend", type: "int", title: "Trend in Bars", defval: 5, min: 1 },
  { id: "dojiSize", type: "float", title: "Doji size", defval: 0.05, min: 0.01 },
  { id: "bullColor", type: "color", title: "Bullish Arrow Color", defval: color.lime },
  { id: "bearColor", type: "color", title: "Bearish Arrow Color", defval: color.red },
  { id: "dojiColor", type: "color", title: "Other(i.e. Doji) Symbol Color", defval: color.white },
  { id: "bullText", type: "color", title: "Bullish Text Color", defval: color.lime },
  { id: "bearText", type: "color", title: "Bearish Text Color", defval: color.red },
  { id: "dojiText", type: "color", title: "Other(i.e. Doji) Text Color", defval: color.white }
];
var plotConfig = [];
var metadata = {
  title: "Candlestick Patterns Identified",
  shortTitle: "Candlestick Patterns Identified",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const trend = cfg.trend;
  return {
    init() {
      const s = {
        // ta.lowest(10) = lowest low of 10 bars
        low10: new WindowExtreme(true, 10),
        lowest10: [],
        markers: [],
        // One flag per bar for each pattern, in the order of the plotshape / alertcondition calls (shape<k> / alert<k>)
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.low10];
      s.lists = [s.markers, ...s.times];
      s.series = [s.lowest10, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { open, high, low, close } = b;
      const p1 = i >= 1 ? bars[i - 1] : null;
      const p2 = i >= 2 ? bars[i - 2] : null;
      const open1 = p1 ? p1.open : NaN;
      const close1 = p1 ? p1.close : NaN;
      const high1 = p1 ? p1.high : NaN;
      const low1 = p1 ? p1.low : NaN;
      const open2 = p2 ? p2.open : NaN;
      const close2 = p2 ? p2.close : NaN;
      const high2 = p2 ? p2.high : NaN;
      const openT = i >= trend ? bars[i - trend].open : NaN;
      const t = b.time;
      const mark = (k, on) => {
        s.flags[k][i] = on;
        if (on)
          s.times[k].push(t);
      };
      const bull = (k, text, on) => {
        mark(k, on);
        if (on)
          s.markers.push({ id: `shape${k}`, time: t, position: "belowBar", shape: "arrowUp", color: cfg.bullColor, text, textColor: cfg.bullText, size: "auto" });
      };
      const bear = (k, text, on) => {
        mark(k, on);
        if (on)
          s.markers.push({ id: `shape${k}`, time: t, position: "aboveBar", shape: "arrowDown", color: cfg.bearColor, text, textColor: cfg.bearText, size: "auto" });
      };
      const doji = le(Math.abs(open - close), (high - low) * cfg.dojiSize);
      mark(0, doji);
      if (doji)
        s.markers.push({ id: "shape0", time: t, position: "aboveBar", shape: "cross", color: cfg.dojiColor, text: "Doji", textColor: cfg.dojiText, size: "auto" });
      const bearHarami = gt(close1, open1) && gt(open, close) && le(open, close1) && le(open1, close) && lt(open - close, close1 - open1) && lt(openT, open);
      bear(1, "Bearish\nHarami", bearHarami);
      const bullHarami = gt(open1, close1) && gt(close, open) && le(close, open1) && le(close1, open) && lt(close - open, open1 - close1) && gt(openT, open);
      bull(2, "Bullish\nHarami", bullHarami);
      const bearEng = gt(close1, open1) && gt(open, close) && ge(open, close1) && ge(open1, close) && gt(open - close, close1 - open1) && lt(openT, open);
      bear(3, "Bearish\nEngulfing", bearEng);
      const bullEng = gt(open1, close1) && gt(close, open) && ge(close, open1) && ge(close1, open) && gt(close - open, open1 - close1) && gt(openT, open);
      bull(4, "Bullish\nEngulfling", bullEng);
      const piercing = lt(close1, open1) && lt(open, low1) && gt(close, close1 + (open1 - close1) / 2) && lt(close, open1) && gt(openT, open);
      bull(5, "Piercing\nLine", piercing);
      s.lowest10[i] = s.low10.step(low);
      const lower = i >= 1 ? s.lowest10[i - 1] : NaN;
      const bullBelt = eq(low, open) && lt(open, lower) && lt(open, close) && gt(close, (high1 - low1) / 2 + low1) && gt(openT, open);
      bull(6, "Bullish\nBelt", bullBelt);
      const bullKick = gt(open1, close1) && ge(open, open1) && gt(close, open) && gt(openT, open);
      bull(7, "Bullish\nKicker", bullKick);
      const bearKick = lt(open1, close1) && le(open, open1) && le(close, open) && lt(openT, open);
      bear(8, "Bearish\nKicker", bearKick);
      const hangingMan = gt(high - low, 4 * Math.abs(open - close)) && ge((close - low) / (1e-3 + high - low), 0.75) && ge((open - low) / (1e-3 + high - low), 0.75) && lt(openT, open) && lt(high1, open) && lt(high2, open);
      bear(9, "Hanging\nMan", hangingMan);
      const eveningStar = gt(close2, open2) && gt(Math.min(open1, close1), close2) && lt(open, Math.min(open1, close1)) && lt(close, open);
      bear(10, "Evening\nStar", eveningStar);
      const morningStar = lt(close2, open2) && lt(Math.max(open1, close1), close2) && gt(open, Math.max(open1, close1)) && gt(close, open);
      bull(11, "Morning\nStar", morningStar);
      const shootingStar = lt(open1, close1) && gt(open, close1) && ge(high - Math.max(open, close), Math.abs(open - close) * 3) && le(Math.min(close, open) - low, Math.abs(open - close));
      bear(12, "Shooting\nStar", shootingStar);
      const hammer = gt(high - low, 3 * Math.abs(open - close)) && gt((close - low) / (1e-3 + high - low), 0.6) && gt((open - low) / (1e-3 + high - low), 0.6);
      mark(13, hammer);
      if (hammer)
        s.markers.push({ id: "shape13", time: t, position: "belowBar", shape: "diamond", color: cfg.dojiColor, text: "H", textColor: cfg.dojiText, size: "auto" });
      const invHammer = gt(high - low, 3 * Math.abs(open - close)) && gt((high - close) / (1e-3 + high - low), 0.6) && gt((high - open) / (1e-3 + high - low), 0.6);
      mark(14, invHammer);
      if (invHammer)
        s.markers.push({ id: "shape14", time: t, position: "belowBar", shape: "diamond", color: cfg.dojiColor, text: "IH", textColor: cfg.dojiText, size: "auto" });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        // alertcondition(<pattern>, "<name>", "<name> detected") for each of the 15 patterns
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
  "Doji",
  "Bearish Harami",
  "Bullish Harami",
  "Bearish Engulfing",
  "Bullish Engulfing",
  "Piercing Line",
  "Bullish Belt",
  "Bullish Kicker",
  "Bearish Kicker",
  "Hanging Man",
  "Evening Star",
  "Morning Star",
  "Shooting Star",
  "Hammer",
  "Inverted Hammer"
].map((title, k) => ({ id: `alert${k}`, title, message: `${title} detected` }));
var CandlestickPatternsIdentified = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  CandlestickPatternsIdentified,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
