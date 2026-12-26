import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/intraday-vs-overnight-obv.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  plotChoice: "Both Intraday and Overnight",
  overnightVol: 20,
  colorByDirection: true,
  blendWeight: 0.5,
  showMA: true,
  maType: "SMA",
  maLen: 20,
  colorMAByPosition: true
};
var inputConfig = [
  {
    id: "plotChoice",
    type: "string",
    title: "Synthetic OBV Type",
    defval: "Both Intraday and Overnight",
    options: ["Both Intraday and Overnight", "Intraday", "Overnight", "Aggregate"]
  },
  { id: "overnightVol", type: "int", title: "Estimated Overnight Volume %", defval: 20, min: 0, max: 100 },
  { id: "colorByDirection", type: "bool", title: "Color OBV Lines by Direction?", defval: true },
  { id: "blendWeight", type: "float", title: "Color blending strength (value from 0 to 1)", defval: 0.5, min: 0, max: 1 },
  { id: "showMA", type: "bool", title: "Show Moving Average?", defval: true },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "maLen", type: "int", title: "MA Length", defval: 20, min: 1 },
  { id: "colorMAByPosition", type: "bool", title: "Color MA Based on Position Relative to OBV?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Intraday OBV", color: color.orange, lineWidth: 2 },
  { id: "plot1", title: "Overnight OBV", color: color.blue, lineWidth: 2 },
  { id: "plot2", title: "Aggregate OBV", color: color.teal, lineWidth: 2 },
  { id: "plot3", title: "Moving Average", color: color.aqua, lineWidth: 1 }
];
var metadata = {
  title: "Intraday vs Overnight OBV [theUltimator5]",
  shortTitle: "Intraday vs Overnight OBV [theUltimator5]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const w = cfg.blendWeight;
  const tintRGB = (baseColor, currentVal, prevVal) => {
    const r = color.r(baseColor);
    const g = color.g(baseColor);
    const bl = color.b(baseColor);
    let newR = r;
    let newG = g;
    let newB = bl;
    if (cfg.colorByDirection) {
      if (gt(currentVal, prevVal)) {
        newR = r * (1 - w) + 0 * w;
        newG = g * (1 - w) + 255 * w;
        newB = bl * (1 - w) + 0 * w;
      } else if (lt(currentVal, prevVal)) {
        newR = r * (1 - w) + 255 * w;
        newG = g * (1 - w) + 0 * w;
        newB = bl * (1 - w) + 0 * w;
      }
    }
    return String(color.rgb(Math.trunc(newR), Math.trunc(newG), Math.trunc(newB)));
  };
  const prev = (arr, i) => i > 0 && !isNaN(arr[i - 1]) ? arr[i - 1] : 0;
  const showIntra = cfg.plotChoice === "Intraday" || cfg.plotChoice === "Both Intraday and Overnight";
  const showOver = cfg.plotChoice === "Overnight" || cfg.plotChoice === "Both Intraday and Overnight";
  const showAgg = cfg.plotChoice === "Aggregate";
  const maStep = () => {
    const len = cfg.maLen;
    switch (cfg.maType) {
      case "SMA":
        return new WindowSma(len);
      case "EMA":
        return taStep.ema(len);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      default:
        return taStep.rma(len);
    }
  };
  return {
    init() {
      const ma = cfg.showMA ? maStep() : null;
      const s = {
        ma,
        intraArr: [],
        overArr: [],
        aggArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        // var float intradayOBV = na (and the two others): reset to 0 while intradayOBV is na
        steps: ma ? [ma] : [],
        vars: { intra: NaN, over: NaN, agg: NaN },
        lists: [],
        series: []
      };
      s.series = [s.intraArr, s.overArr, s.aggArr, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const overnightVolume = volume * cfg.overnightVol / 100;
      const intradayVolume = volume - overnightVolume;
      const intradayChange = b.close - b.open;
      const overnightChange = i > 0 ? b.open - bars[i - 1].close : NaN;
      if (isNaN(v.intra)) {
        v.intra = 0;
        v.over = 0;
        v.agg = 0;
      } else {
        const intradayDelta = gt(intradayChange, 0) ? intradayVolume : lt(intradayChange, 0) ? -intradayVolume : 0;
        const overnightDelta = gt(overnightChange, 0) ? overnightVolume : lt(overnightChange, 0) ? -overnightVolume : 0;
        v.intra += intradayDelta;
        v.over += overnightDelta;
        v.agg += intradayDelta + overnightDelta;
      }
      const intradayOBV = s.intraArr;
      const overnightOBV = s.overArr;
      const aggregateOBV = s.aggArr;
      intradayOBV[i] = v.intra;
      overnightOBV[i] = v.over;
      aggregateOBV[i] = v.agg;
      const maSource = cfg.plotChoice === "Intraday" ? intradayOBV : cfg.plotChoice === "Overnight" ? overnightOBV : aggregateOBV;
      const ma = s.ma ? s.ma.step(maSource[i]) : NaN;
      const maColor = !cfg.colorMAByPosition ? color.aqua : lt(ma, maSource[i]) ? color.green : gt(ma, maSource[i]) ? color.red : color.aqua;
      s.plot0[i] = {
        time: b.time,
        value: showIntra ? intradayOBV[i] : NaN,
        color: tintRGB(color.orange, intradayOBV[i], prev(intradayOBV, i))
      };
      s.plot1[i] = {
        time: b.time,
        value: showOver ? overnightOBV[i] : NaN,
        color: tintRGB(color.blue, overnightOBV[i], prev(overnightOBV, i))
      };
      s.plot2[i] = {
        time: b.time,
        value: showAgg ? aggregateOBV[i] : NaN,
        color: tintRGB(color.teal, aggregateOBV[i], prev(aggregateOBV, i))
      };
      s.plot3[i] = { time: b.time, value: cfg.showMA ? ma : NaN, color: maColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() }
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
var IntradayVsOvernightObv = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IntradayVsOvernightObv,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
