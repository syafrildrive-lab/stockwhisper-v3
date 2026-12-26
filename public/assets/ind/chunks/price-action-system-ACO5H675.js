import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-action-system.ts
import { taStep } from "oakscriptjs";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var defaultInputs = {
  maLen: 50,
  atrLen: 14,
  src: "close"
};
var inputConfig = [
  { id: "maLen", type: "int", title: "MA Length", defval: 50, min: 1 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "SMA", color: "#787B86", lineWidth: 2 },
  { id: "plot1", title: "Low Price Line", color: "#787B86", lineWidth: 2 },
  { id: "plot2", title: "High Price Line", color: "#787B86", lineWidth: 2 },
  { id: "plot3", title: "Median Price Line", color: "#FF9800", lineWidth: 2 },
  { id: "plot4", title: "Slow EMA Trend Line", color: "#2196F3", lineWidth: 2 }
];
var metadata = {
  title: "Price Action Trading System",
  shortTitle: "PATS",
  overlay: true
};
function study(inputs) {
  const { maLen, atrLen } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(maLen, atrLen);
  return {
    init() {
      const s = {
        sma: new WindowSma(maLen),
        // Pine price channel: emaLo = ema(low, 5), emaHi = ema(high, 5), emaMe = ema(hl2, 4)
        emaLo: taStep.ema(5),
        emaHi: taStep.ema(5),
        emaMe: taStep.ema(4),
        // CCI for bar coloring (Pine uses CCI > 75 = aqua, CCI < -75 = black)
        cci: taStep.cci(14),
        fastMC: taStep.ema(12),
        slowMC: taStep.ema(17),
        macdSignal: new WindowSma(8),
        plots: Array.from({ length: 5 }, () => []),
        markers: [],
        barColors: [],
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sma, s.emaLo, s.emaHi, s.emaMe, s.cci, s.fastMC, s.slowMC, s.macdSignal];
      s.lists = [s.markers, s.barColors, s.bgColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const curr = bars[i];
      const t = curr.time;
      const maValue = s.sma.step(curr.close);
      const emaLo = s.emaLo.step(curr.low);
      const emaHi = s.emaHi.step(curr.high);
      const emaMe = s.emaMe.step((curr.high + curr.low) / 2);
      const cciVal = s.cci.step(curr.close);
      const slowMC = s.slowMC.step(curr.close);
      const macdVal = (s.fastMC.step(curr.close) ?? 0) - (slowMC ?? 0);
      const macdSignal = s.macdSignal.step(macdVal);
      const p = s.plots;
      p[0][i] = { time: t, value: maValue == null || i < warmup ? NaN : maValue };
      const toPlot = (v) => ({ time: t, value: v == null || i < 5 ? NaN : v });
      p[1][i] = toPlot(emaLo);
      p[2][i] = toPlot(emaHi);
      p[3][i] = toPlot(emaMe);
      p[4][i] = toPlot(slowMC);
      if (i < warmup + 1)
        return;
      const prev = bars[i - 1];
      const close = curr.close;
      const open = curr.open;
      const high = curr.high;
      const low = curr.low;
      const maVal = maValue ?? 0;
      const body = Math.abs(close - open);
      const range = high - low;
      if (range === 0)
        return;
      const upperShadow = high - Math.max(close, open);
      const lowerShadow = Math.min(close, open) - low;
      const prevBullish = gt(prev.close, prev.open);
      const prevBearish = lt(prev.close, prev.open);
      const bullish = gt(close, open);
      const bearish = lt(close, open);
      const uptrend = gt(close, maVal);
      const downtrend = lt(close, maVal);
      const isHammer = gt(lowerShadow, body * 2) && lt(upperShadow, body * 0.3) && gt(range, 0);
      const isShootingStar = gt(upperShadow, body * 2) && lt(lowerShadow, body * 0.3) && gt(range, 0);
      const isBullishEngulfing = prevBearish && bullish && gt(close, prev.open) && lt(open, prev.close);
      const isBearishEngulfing = prevBullish && bearish && lt(close, prev.open) && gt(open, prev.close);
      if (uptrend && (isBullishEngulfing || isHammer)) {
        s.markers.push({ time: curr.time, position: "belowBar", shape: "labelUp", color: "#26A69A", text: "Buy" });
      } else if (downtrend && (isBearishEngulfing || isShootingStar)) {
        s.markers.push({ time: curr.time, position: "aboveBar", shape: "labelDown", color: "#EF5350", text: "Sell" });
      }
      if (cciVal != null && !isNaN(cciVal)) {
        if (gt(cciVal, 75)) {
          s.barColors.push({ time: curr.time, color: "#00BCD4" });
        } else if (lt(cciVal, -75)) {
          s.barColors.push({ time: curr.time, color: "#000000" });
        }
      }
      const macdSig = macdSignal ?? 0;
      if (macdSig > macdVal) {
        s.bgColors.push({ time: curr.time, color: "rgba(239,83,80,0.1)" });
      } else if (macdSig < macdVal) {
        s.bgColors.push({ time: curr.time, color: "rgba(38,166,154,0.1)" });
      } else {
        s.bgColors.push({ time: curr.time, color: "rgba(255,235,59,0.1)" });
      }
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice(), "plot4": p[4].slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice()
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
var PriceActionSystem = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceActionSystem,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
