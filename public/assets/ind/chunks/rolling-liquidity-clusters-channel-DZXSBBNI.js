import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rolling-liquidity-clusters-channel.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  upperColor: String(color.new("#f23645", 0)),
  lowerColor: String(color.new("#089981", 0)),
  midColor: String(color.new("#ff5d00", 0))
};
var inputConfig = [
  {
    id: "length",
    type: "int",
    title: "Window Size",
    defval: 20,
    min: 2,
    group: "Settings",
    tooltip: "Number of bars to look back for calculating the levels."
  },
  { id: "upperColor", type: "color", title: "Upper Level", defval: defaultInputs.upperColor, group: "Visuals", inline: "Upper" },
  { id: "lowerColor", type: "color", title: "Lower Level", defval: defaultInputs.lowerColor, group: "Visuals", inline: "Lower" },
  { id: "midColor", type: "color", title: "Mid Level", defval: defaultInputs.midColor, group: "Visuals", inline: "Mid" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Level", color: defaultInputs.upperColor, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Mid Level", color: defaultInputs.midColor, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Lower Level", color: defaultInputs.lowerColor, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "Rolling Liquidity Clusters Channel [LuxAlgo]",
  shortTitle: "LuxAlgo - Rolling Liquidity Clusters Channel",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  return {
    init() {
      const maxBody = new WindowExtreme(false, len);
      const minBody = new WindowExtreme(true, len);
      const s = {
        maxBody,
        minBody,
        upper: [],
        lower: [],
        mid: [],
        upperData: [],
        midData: [],
        lowerData: [],
        steps: [maxBody, minBody],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.upper, s.lower, s.mid, s.upperData, s.midData, s.lowerData];
      return s;
    },
    bar(s, k, bars) {
      const b = bars[k];
      const maxBodyHigh = s.maxBody.step(Math.max(b.open, b.close));
      const minBodyLow = s.minBody.step(Math.min(b.open, b.close));
      let upperLevel = NaN;
      let lowerLevel = NaN;
      for (let i = 0; i <= len - 1; i++) {
        const h = k - i >= 0 ? bars[k - i].high : NaN;
        const l = k - i >= 0 ? bars[k - i].low : NaN;
        if (ge(h, maxBodyHigh)) {
          if (isNaN(upperLevel) || lt(h, upperLevel))
            upperLevel = h;
        }
        if (le(l, minBodyLow)) {
          if (isNaN(lowerLevel) || gt(l, lowerLevel))
            lowerLevel = l;
        }
      }
      const midLevel = (upperLevel + lowerLevel) / 2;
      s.upper[k] = upperLevel;
      s.lower[k] = lowerLevel;
      s.mid[k] = midLevel;
      s.upperData[k] = { time: b.time, value: upperLevel, color: cfg.upperColor };
      s.midData[k] = { time: b.time, value: midLevel, color: cfg.midColor };
      s.lowerData[k] = { time: b.time, value: lowerLevel, color: cfg.lowerColor };
    },
    result(s, bars) {
      const n = bars.length;
      const upperTop = String(color.new(cfg.upperColor, 90));
      const upperMid = String(color.new(cfg.upperColor, 100));
      const lowerMid = String(color.new(cfg.lowerColor, 100));
      const lowerBottom = String(color.new(cfg.lowerColor, 90));
      const constant = (c) => new Array(n).fill(c);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.upperData.slice(), plot1: s.midData.slice(), plot2: s.lowerData.slice() },
        fills: [
          // fill(pUpper, pMid, upperLevel, midLevel, color.new(upperColorInput, 90), color.new(upperColorInput, 100),
          //      "Upper Gradient Fill")
          {
            plot1: "plot0",
            plot2: "plot1",
            gradient: { topValue: s.upper.slice(), bottomValue: s.mid.slice(), topColor: constant(upperTop), bottomColor: constant(upperMid) }
          },
          // fill(pMid, pLower, midLevel, lowerLevel, color.new(lowerColorInput, 100), color.new(lowerColorInput, 90),
          //      "Lower Gradient Fill")
          {
            plot1: "plot1",
            plot2: "plot2",
            gradient: { topValue: s.mid.slice(), bottomValue: s.lower.slice(), topColor: constant(lowerMid), bottomColor: constant(lowerBottom) }
          }
        ]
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
var RollingLiquidityClustersChannel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RollingLiquidityClustersChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
