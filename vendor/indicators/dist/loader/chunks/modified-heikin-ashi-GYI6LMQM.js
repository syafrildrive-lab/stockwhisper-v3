import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/modified-heikin-ashi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLen: 6,
  showEma: true
};
var inputConfig = [
  { id: "emaLen", type: "int", title: "EMA Length", defval: 6, min: 1 },
  { id: "showEma", type: "bool", title: "Show EMA Trend Line?", defval: true }
];
var plotConfig = [
  { id: "emaTrend", title: "EMA Trend", color: "#00FF00", lineWidth: 3 }
];
var plotCandleConfig = [
  { id: "candle0", title: "Modified HA" }
];
var metadata = {
  title: "Modified Heikin-Ashi",
  shortTitle: "ModHA",
  overlay: true
};
function study(inputs) {
  const { emaLen, showEma } = { ...defaultInputs, ...inputs };
  const warmup = emaLen;
  return {
    init() {
      const emaO = taStep.ema(emaLen);
      const emaH = taStep.ema(emaLen);
      const emaL = taStep.ema(emaLen);
      const emaC = taStep.ema(emaLen);
      const s = {
        emaO,
        emaH,
        emaL,
        emaC,
        smoothO: [],
        smoothC: [],
        candles: [],
        emaTrend: [],
        barColors: [],
        steps: [emaO, emaH, emaL, emaC],
        vars: { haOpen: NaN, haClose: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.smoothO, s.smoothC, s.candles, s.emaTrend];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { open, high, low, close } = bars[i];
      const time = bars[i].time;
      const haClose = (open + high + low + close) / 4;
      const haOpen = i === 0 ? (open + close) / 2 : (v.haOpen + v.haClose) / 2;
      const haHigh = Math.max(high, haOpen, haClose);
      const haLow = Math.min(low, haOpen, haClose);
      v.haOpen = haOpen;
      v.haClose = haClose;
      const o = s.emaO.step(haOpen);
      const h = s.emaH.step(haHigh);
      const l = s.emaL.step(haLow);
      const c = s.emaC.step(haClose);
      s.smoothO[i] = o;
      s.smoothC[i] = c;
      const skip = i < warmup || o == null || c == null;
      if (skip) {
        s.candles[i] = { time, open: NaN, high: NaN, low: NaN, close: NaN };
      } else {
        const col = c >= o ? "#26A69A" : "#EF5350";
        s.candles[i] = { time, open: o, high: h, low: l, close: c, color: col, borderColor: col, wickColor: col };
      }
      const hlc3 = (high + low + close) / 3;
      if (!skip) {
        const emaAvg = (c + o) / 2;
        if (hlc3 >= emaAvg) {
          s.barColors.push({ time, color: "#00FF00" });
        } else {
          s.barColors.push({ time, color: "#FF0000" });
        }
      }
      if (!showEma || skip) {
        s.emaTrend[i] = { time, value: NaN };
      } else {
        const emaAvg = (c + o) / 2;
        let col = "#FFFFFF";
        if (i > warmup && s.smoothO[i - 1] != null && s.smoothC[i - 1] != null) {
          const prevEmaAvg = (s.smoothC[i - 1] + s.smoothO[i - 1]) / 2;
          col = hlc3 >= prevEmaAvg ? "#00FF00" : "#FF0000";
        }
        s.emaTrend[i] = { time, value: emaAvg, color: col };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { emaTrend: s.emaTrend.slice() },
        plotCandles: { candle0: s.candles.slice() },
        barColors: s.barColors.slice()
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
var ModifiedHeikinAshi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  ModifiedHeikinAshi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
