import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-breakout-with-trend-zones.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  leftLenH: 9,
  rightLenH: 9,
  leftLenL: 9,
  rightLenL: 9,
  showColorFill: true,
  lineOffset: -9
};
var inputConfig = [
  { id: "leftLenH", type: "int", title: "Left Bars (High)", defval: 9 },
  { id: "rightLenH", type: "int", title: "Right Bars (High)", defval: 9 },
  { id: "leftLenL", type: "int", title: "Left Bars (Low)", defval: 9 },
  { id: "rightLenL", type: "int", title: "Right Bars (Low)", defval: 9 },
  {
    id: "showColorFill",
    type: "bool",
    title: "Enable Candle Color Fill",
    defval: true,
    tooltip: "Enable pivot breakout candles and trend zone coloring"
  },
  { id: "lineOffset", type: "int", title: "Line Offset", defval: -9, min: -50, max: 0 }
];
var HIGH_COL = "rgba(206, 130, 130, 0.5)";
var LOW_COL = "#557b9bcc";
var plotConfig = [
  { id: "plot0", title: "Pivot High", color: HIGH_COL, lineWidth: 1, style: "cross" },
  { id: "plot1", title: "Pivot Low", color: LOW_COL, lineWidth: 1, style: "cross" }
];
var metadata = {
  title: "Pivot Breakout with Trend Zones",
  shortTitle: "Pivot Breakout with Trend Zones",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const defaultUpColor = "#26A69A";
  const defaultDownColor = "#EF5350";
  const breakoutHigh = color.white;
  const breakoutLow = color.black;
  return {
    init() {
      const phStep = new PivotStep(cfg.leftLenH, cfg.rightLenH, true);
      const plStep = new PivotStep(cfg.leftLenL, cfg.rightLenL, false);
      const s = {
        phStep,
        plStep,
        trailHighArr: [],
        trailLowArr: [],
        candles: [],
        steps: [phStep, plStep],
        vars: { trailHigh: NaN, trailLow: NaN, breachedHigh: false, breachedLow: false, inUptrend: false, candleColor: "transparent" },
        lists: [],
        series: []
      };
      s.series = [s.trailHighArr, s.trailLowArr, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const ph = s.phStep.step(i, b.high);
      const pl = s.plStep.step(i, b.low);
      if (!isNaN(ph))
        v.trailHigh = ph;
      if (!isNaN(pl))
        v.trailLow = pl;
      const trailHigh = v.trailHigh;
      const trailLow = v.trailLow;
      s.trailHighArr[i] = trailHigh;
      s.trailLowArr[i] = trailLow;
      if (!isNaN(trailHigh) && eq(ph, trailHigh))
        v.breachedHigh = false;
      if (!isNaN(trailLow) && eq(pl, trailLow))
        v.breachedLow = false;
      const breakHigh = !isNaN(trailHigh) && gt(b.close, trailHigh) && !v.breachedHigh;
      const breakLow = !isNaN(trailLow) && lt(b.close, trailLow) && !v.breachedLow;
      if (breakHigh) {
        v.breachedHigh = true;
        v.inUptrend = true;
      }
      if (breakLow) {
        v.breachedLow = true;
        v.inUptrend = false;
      }
      if (cfg.showColorFill) {
        if (breakHigh)
          v.candleColor = breakoutHigh;
        else if (breakLow)
          v.candleColor = breakoutLow;
        else
          v.candleColor = v.inUptrend ? defaultUpColor : defaultDownColor;
      } else {
        v.candleColor = "transparent";
      }
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: v.candleColor,
        wickColor: "transparent",
        borderColor: "transparent"
      };
    },
    result(s, bars) {
      const n = bars.length;
      const interval = barInterval(bars);
      const off = cfg.lineOffset;
      const shifted = (vals, c) => {
        const out = [];
        for (let i = 0; i < n; i++) {
          const j = i + off;
          if (j < 0)
            continue;
          out.push({ time: barTime(bars, j, interval), value: vals[i], color: c });
        }
        return out;
      };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: shifted(s.trailHighArr, HIGH_COL),
          plot1: shifted(s.trailLowArr, LOW_COL)
        },
        markers: [],
        plotCandles: { plotcandle0: s.candles.slice() }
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
var PivotBreakoutWithTrendZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PivotBreakoutWithTrendZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
