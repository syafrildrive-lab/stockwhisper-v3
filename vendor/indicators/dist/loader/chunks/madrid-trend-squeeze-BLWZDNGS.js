import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/madrid-trend-squeeze.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 34,
  ref: 13,
  sqzLen: 5
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 34, min: 1 },
  { id: "ref", type: "int", title: "Reference Length", defval: 13, min: 1 },
  { id: "sqzLen", type: "int", title: "Squeeze Length", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "CMA", color: "#00BCD4", lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "RMA", color: "#26A69A", lineWidth: 4, style: "histogram" },
  { id: "plot2", title: "SMA", color: "#00E676", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "Madrid Trend Squeeze",
  shortTitle: "MTS",
  overlay: false
};
function study(inputs) {
  const { length, ref, sqzLen } = { ...defaultInputs, ...inputs };
  const warmup = length;
  return {
    init() {
      const maMain = taStep.ema(length);
      const maRef = taStep.ema(ref);
      const maSqz = taStep.ema(sqzLen);
      const s = {
        maMain,
        maRef,
        maSqz,
        cmaPlot: [],
        rmaPlot: [],
        smaPlot: [],
        cmaCandles: [],
        rmaCandles: [],
        sqzCandles: [],
        steps: [maMain, maRef, maSqz],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.cmaCandles, s.rmaCandles, s.sqzCandles];
      s.series = [s.cmaPlot, s.rmaPlot, s.smaPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = b.close;
      const main = s.maMain.step(src);
      const refMa = s.maRef.step(src);
      const sqz = s.maSqz.step(src);
      const cmaV = b.close - main;
      const rmaV = refMa - main;
      const smaV = sqz - main;
      if (i < warmup || cmaV == null)
        s.cmaPlot[i] = { time, value: NaN };
      else
        s.cmaPlot[i] = { time, value: cmaV, color: cmaV > 0 ? "#00BCD4" : "#FF00FF" };
      if (i < warmup || rmaV == null) {
        s.rmaPlot[i] = { time, value: NaN };
      } else {
        const c = cmaV ?? 0;
        const yellow = rmaV >= 0 && c < rmaV || rmaV < 0 && c > rmaV;
        const color = yellow ? "#FFEB3B" : rmaV > 0 ? "#26A69A" : "#800000";
        s.rmaPlot[i] = { time, value: rmaV, color };
      }
      if (i < warmup || smaV == null)
        s.smaPlot[i] = { time, value: NaN };
      else
        s.smaPlot[i] = { time, value: smaV, color: smaV > 0 ? "#00E676" : "#FF5252" };
      if (i < warmup)
        return;
      if (cmaV != null) {
        s.cmaCandles.push({
          time,
          open: 0,
          high: Math.max(0, cmaV),
          low: Math.min(0, cmaV),
          close: cmaV,
          color: cmaV >= 0 ? "#00BCD4" : "#E040FB"
        });
      }
      if (rmaV != null) {
        const cmaV2 = cmaV ?? 0;
        const yellow = rmaV >= 0 && cmaV2 < rmaV || rmaV < 0 && cmaV2 > rmaV;
        const rmaColor = yellow ? "#FFEB3B" : rmaV >= 0 ? "#26A69A" : "#880E4F";
        s.rmaCandles.push({
          time,
          open: 0,
          high: Math.max(0, rmaV),
          low: Math.min(0, rmaV),
          close: rmaV,
          color: rmaColor
        });
      }
      if (smaV != null) {
        s.sqzCandles.push({
          time,
          open: 0,
          high: Math.max(0, smaV),
          low: Math.min(0, smaV),
          close: smaV,
          color: smaV >= 0 ? "#00E676" : "#EF5350"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.cmaPlot.slice(), "plot1": s.rmaPlot.slice(), "plot2": s.smaPlot.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } }
        ],
        plotCandles: { candle0: s.cmaCandles.slice(), candle1: s.rmaCandles.slice(), candle2: s.sqzCandles.slice() }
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
var MadridTrendSqueeze = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MadridTrendSqueeze,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
