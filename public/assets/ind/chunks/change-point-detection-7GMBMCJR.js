import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/change-point-detection.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  threshold: 4,
  slack: 0.5
};
var inputConfig = [
  {
    id: "length",
    type: "int",
    title: "Lookback Period",
    defval: 50,
    min: 10,
    group: "Algorithm Settings",
    tooltip: "Period used to calculate the rolling statistics of log-returns."
  },
  {
    id: "threshold",
    type: "float",
    title: "Threshold (h)",
    defval: 4,
    min: 0.1,
    step: 0.1,
    group: "Algorithm Settings",
    tooltip: "Sensitivity of the detection. Higher values require more accumulation to trigger a change."
  },
  {
    id: "slack",
    type: "float",
    title: "Slack (k)",
    defval: 0.5,
    min: 0,
    step: 0.1,
    group: "Algorithm Settings",
    tooltip: "The 'allowable' deviation. Smaller values make the algorithm more sensitive."
  }
];
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var BULL_PRESSURE = String(color.new(BULL_COLOR, 80));
var BEAR_PRESSURE = String(color.new(BEAR_COLOR, 80));
var plotConfig = [
  { id: "plot0", title: "Regime Price", color: BULL_COLOR, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Bullish Pressure", color: BULL_PRESSURE, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Bearish Pressure", color: BEAR_PRESSURE, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Change-Point Detection (CUSUM) [LuxAlgo]",
  shortTitle: "LuxAlgo - Change-Point Detection",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const bullFill = String(color.new(BULL_COLOR, 90));
  const bearFill = String(color.new(BEAR_COLOR, 90));
  return {
    init() {
      const mean = new WindowSma(len);
      const std = new WindowStdev(len);
      const vol = new WindowStdev(len);
      const s = {
        mean,
        std,
        vol,
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        steps: [mean, std, vol],
        vars: { sPos: 0, sNeg: 0, trend: 0, regimePrice: NaN, prevRegimePrice: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const t = bars[i].time;
      const close = bars[i].close;
      const prev = i > 0 ? bars[i - 1].close : NaN;
      const logReturns = Math.log(close / (i > 0 && !isNaN(prev) ? prev : close));
      const rollingMean = s.mean.step(logReturns);
      const rollingStd = s.std.step(logReturns);
      const priceVol = s.vol.step(close);
      const sd = rollingStd;
      const div = !isNaN(sd) && Math.abs(sd) <= EPS ? 1 : sd;
      const z = (logReturns - rollingMean) / div;
      if (!isNaN(z)) {
        v.sPos = Math.max(0, v.sPos + z - cfg.slack);
        v.sNeg = Math.min(0, v.sNeg + z + cfg.slack);
      }
      const changeUp = gt(v.sPos, cfg.threshold);
      const changeDn = lt(v.sNeg, -cfg.threshold);
      if (changeUp || changeDn || i === len) {
        v.trend = changeUp ? 1 : changeDn ? -1 : v.trend;
        v.regimePrice = close;
        v.sPos = 0;
        v.sNeg = 0;
      }
      const trendColor = v.trend === 1 ? BULL_COLOR : v.trend === -1 ? BEAR_COLOR : color.gray;
      const isLevelChange = ne(v.regimePrice, v.prevRegimePrice);
      v.prevRegimePrice = v.regimePrice;
      const regimePrice = v.regimePrice;
      s.plot0[i] = { time: t, value: regimePrice, color: isLevelChange ? "transparent" : trendColor };
      s.plot1[i] = { time: t, value: regimePrice + v.sPos * priceVol, color: isLevelChange ? "transparent" : BULL_PRESSURE };
      s.plot2[i] = { time: t, value: regimePrice + v.sNeg * priceVol, color: isLevelChange ? "transparent" : BEAR_PRESSURE };
      if (changeUp)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: BULL_COLOR, size: "tiny" });
      if (changeDn)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: BEAR_COLOR, size: "tiny" });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          // fill(pRegime, pCusumPos, color.new(BULL_COLOR, 90), 'Bullish CUSUM Fill')
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Bullish CUSUM Fill" },
            colors: new Array(n).fill(bullFill)
          },
          // fill(pRegime, pCusumNeg, color.new(BEAR_COLOR, 90), 'Bearish CUSUM Fill')
          {
            plot1: "plot0",
            plot2: "plot2",
            options: { title: "Bearish CUSUM Fill" },
            colors: new Array(n).fill(bearFill)
          }
        ],
        markers: s.markers.slice()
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
var ChangePointDetection = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ChangePointDetection,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
