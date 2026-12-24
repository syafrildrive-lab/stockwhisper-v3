import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/matrix-series.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  smoother: 5,
  supResPeriod: 50,
  supResPercentage: 100,
  pricePeriod: 16,
  ob: 200,
  os: -200,
  showOBOS: false,
  dynamic: true
};
var inputConfig = [
  { id: "smoother", type: "int", title: "Smoother", defval: 5, min: 1 },
  { id: "supResPeriod", type: "int", title: "Sup/Res Period", defval: 50, min: 1 },
  { id: "supResPercentage", type: "int", title: "Sup/Res Percentage", defval: 100, min: 1 },
  { id: "pricePeriod", type: "int", title: "Price Period", defval: 16, min: 1 },
  { id: "ob", type: "int", title: "Overbought", defval: 200 },
  { id: "os", type: "int", title: "Oversold", defval: -200 },
  { id: "showOBOS", type: "bool", title: "Show OB/OS", defval: false },
  { id: "dynamic", type: "bool", title: "Dynamic Zones", defval: true }
];
var plotConfig = [
  { id: "resistance", title: "Resistance Line", color: "#008000", lineWidth: 1 },
  { id: "support", title: "Support Line", color: "#FF0000", lineWidth: 1 },
  { id: "obMarker", title: "OB Cross", color: "#00FFFF", lineWidth: 2, style: "cross" },
  { id: "osMarker", title: "OS Cross", color: "#00FFFF", lineWidth: 2, style: "cross" }
];
var metadata = {
  title: "Matrix Series",
  shortTitle: "MTX",
  overlay: false
};
function study(inputs) {
  const { smoother, supResPeriod, supResPercentage, pricePeriod, ob, os, showOBOS, dynamic } = { ...defaultInputs, ...inputs };
  const nn = smoother;
  return {
    init() {
      const s = {
        rk3: taStep.ema(nn),
        rk4: new WindowStdev(nn),
        rk6: taStep.ema(nn),
        up: taStep.ema(nn),
        down: taStep.ema(nn),
        cci: taStep.cci(pricePeriod),
        cciArr: [],
        candles: [],
        resistancePlot: [],
        supportPlot: [],
        obMarkerPlot: [],
        osMarkerPlot: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rk3, s.rk4, s.rk6, s.up, s.down, s.cci];
      s.series = [s.cciArr, s.candles, s.resistancePlot, s.supportPlot, s.obMarkerPlot, s.osMarkerPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const ys1Val = (b.high + b.low + b.close * 2) / 4;
      const r3 = s.rk3.step(ys1Val);
      const r4 = s.rk4.step(ys1Val);
      const rk5 = r4 !== 0 && !isNaN(r4) && !isNaN(r3) ? (ys1Val - r3) * 200 / r4 : NaN;
      const rk6 = s.rk6.step(rk5);
      const up = s.up.step(rk6);
      const dn = s.down.step(up);
      if (isNaN(up) || isNaN(dn)) {
        s.candles[i] = { time, open: NaN, high: NaN, low: NaN, close: NaN };
      } else {
        const Oo = up < dn ? up : dn;
        const Ll = up < dn ? dn : up;
        const color = up > dn ? "#008000" : "#FF0000";
        s.candles[i] = { time, open: Oo, high: Oo, low: Ll, close: Ll, color };
      }
      s.cciArr[i] = s.cci.step(b.close);
      let value2 = NaN;
      let value3 = NaN;
      if (i >= supResPeriod - 1) {
        let hi = NaN, lo = NaN;
        for (let k = i - supResPeriod + 1; k <= i; k++) {
          const v = s.cciArr[k];
          if (v == null || isNaN(v))
            continue;
          if (isNaN(hi) || v > hi)
            hi = v;
          if (isNaN(lo) || v < lo)
            lo = v;
        }
        value2 = hi;
        value3 = lo;
      }
      if (!dynamic || isNaN(value2) || isNaN(value3)) {
        s.resistancePlot[i] = { time, value: NaN };
        s.supportPlot[i] = { time, value: NaN };
      } else {
        const v4 = value2 - value3;
        const v5 = v4 * (supResPercentage / 100);
        s.resistancePlot[i] = { time, value: value3 + v5 };
        s.supportPlot[i] = { time, value: value2 - v5 };
      }
      if (isNaN(up) || isNaN(dn)) {
        s.obMarkerPlot[i] = { time, value: NaN };
        s.osMarkerPlot[i] = { time, value: NaN };
      } else {
        let upVal = NaN;
        if (up > ob && up > dn) {
          upVal = up + 20;
        } else if (up > ob && up < dn) {
          upVal = dn + 20;
        }
        s.obMarkerPlot[i] = { time, value: upVal };
        let dnVal = NaN;
        if (dn < os && up > dn) {
          dnVal = dn - 20;
        } else if (dn < os && up < dn) {
          dnVal = up - 20;
        }
        s.osMarkerPlot[i] = { time, value: dnVal };
      }
    },
    result(s) {
      const hlines = [];
      if (showOBOS) {
        hlines.push({ value: ob, options: { color: "#787B86", linestyle: "dashed", title: "Overbought" } });
        hlines.push({ value: os, options: { color: "#787B86", linestyle: "dashed", title: "Oversold" } });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "resistance": s.resistancePlot.slice(),
          "support": s.supportPlot.slice(),
          "obMarker": s.obMarkerPlot.slice(),
          "osMarker": s.osMarkerPlot.slice()
        },
        hlines,
        plotCandles: { candle0: s.candles.slice() }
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
var MatrixSeries = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MatrixSeries,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
