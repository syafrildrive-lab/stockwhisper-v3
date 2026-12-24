import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ichimoku-w-heikin-ashi.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  conversionPeriods: 9,
  basePeriods: 26,
  laggingSpan2Periods: 52,
  displacement: 26
};
var inputConfig = [
  { id: "conversionPeriods", type: "int", title: "Conversion Line Length", defval: 9, min: 1 },
  { id: "basePeriods", type: "int", title: "Base Line Length", defval: 26, min: 1 },
  { id: "laggingSpan2Periods", type: "int", title: "Leading Span B Length", defval: 52, min: 1 },
  { id: "displacement", type: "int", title: "Displacement", defval: 26, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Conversion Line", color: "#0000FF", lineWidth: 1 },
  { id: "plot1", title: "Base Line", color: "#FF0000", lineWidth: 1 },
  { id: "plot2", title: "Leading Lagging Span", color: "#800080", lineWidth: 1 },
  { id: "plot3", title: "Leading Span A", color: "#00FF00", lineWidth: 1 },
  { id: "plot4", title: "Leading Span B", color: "#008000", lineWidth: 1 }
];
var metadata = {
  title: "IchimokuHeikinAshi",
  shortTitle: "Ichimoku2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var CANDLE_BORDER = "#000000";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lengths = [cfg.conversionPeriods, cfg.basePeriods, cfg.laggingSpan2Periods];
  const bull = String(color.rgb(67, 160, 71, 90));
  const bear = String(color.rgb(67, 60, 71, 90));
  return {
    init() {
      const s = {
        lows: lengths.map((len) => new WindowExtreme(true, len)),
        highs: lengths.map((len) => new WindowExtreme(false, len)),
        leadLine1: [],
        leadLine2: [],
        fillColors: [],
        plot0: [],
        plot1: [],
        candles: [],
        steps: [],
        vars: { prevOpen: NaN, prevClose: NaN },
        lists: [],
        series: []
      };
      s.steps = [...s.lows, ...s.highs];
      s.lists = [s.candles];
      s.series = [s.leadLine1, s.leadLine2, s.fillColors, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const hClose = (b.open + b.high + b.low + b.close) / 4;
      const hOpen = isNaN(v.prevOpen) ? (b.open + b.close) / 2 : (v.prevOpen + (isNaN(v.prevClose) ? 0 : v.prevClose)) / 2;
      const hHigh = Math.max(b.high, Math.max(hOpen, hClose));
      const hLow = Math.min(b.low, Math.min(hOpen, hClose));
      v.prevOpen = hOpen;
      v.prevClose = hClose;
      if (!isNaN(hOpen) && !isNaN(hHigh) && !isNaN(hLow) && !isNaN(hClose)) {
        s.candles.push({
          time: b.time,
          open: hOpen,
          high: hHigh,
          low: hLow,
          close: hClose,
          color: lt(hOpen, hClose) ? color.white : color.blue,
          wickColor: color.black,
          borderColor: CANDLE_BORDER
        });
      }
      const donchian = (k) => (s.lows[k].step(b.low) + s.highs[k].step(b.high)) / 2;
      const conversionLine = donchian(0);
      const baseLine = donchian(1);
      const leadLine1 = (conversionLine + baseLine) / 2;
      const leadLine2 = donchian(2);
      s.leadLine1[i] = leadLine1;
      s.leadLine2[i] = leadLine2;
      s.fillColors[i] = gt(leadLine1, leadLine2) ? bull : bear;
      s.plot0[i] = { time: b.time, value: conversionLine, color: "#0000FF" };
      s.plot1[i] = { time: b.time, value: baseLine, color: "#FF0000" };
    },
    result(s, bars) {
      const n = bars.length;
      const k = cfg.displacement - 1;
      const interval = barInterval(bars);
      const shifted = (value, col) => {
        const out = new Array(n);
        for (let i = 0; i < n; i++)
          out[i] = { time: barTime(bars, i + k, interval), value: value(i), color: col };
        return out;
      };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: shifted((i) => bars[i].close, "#800080"),
          plot3: shifted((i) => s.leadLine1[i], "#00FF00"),
          plot4: shifted((i) => s.leadLine2[i], "#008000")
        },
        fills: [{ plot1: "plot3", plot2: "plot4", colors: s.fillColors.slice() }],
        plotCandles: { haCandles: s.candles.slice() }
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
var IchimokuWHeikinAshi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IchimokuWHeikinAshi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
