import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-big-market-moves.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  minMove: 5
};
var inputConfig = [
  { id: "minMove", type: "float", title: "Highlight Moves Exceeding % from Previous Candle Close", defval: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Max Market Climb", color: color.lime, lineWidth: 3, style: "histogram" },
  { id: "plot1", title: "Max Market Drop", color: color.red, lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Volatility & Big Market Moves",
  shortTitle: "Volatility & Big Market Moves",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const { minMove } = { ...defaultInputs, ...inputs };
  const up = String(color.new(color.green, 80));
  const down = String(color.new(color.red, 80));
  return {
    init() {
      const s = { plot0: [], plot1: [], chartBg: [], paneBg: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.chartBg, s.paneBg];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const prev = i > 0 ? bars[i - 1].close : NaN;
      const maxClimb = gt(b.high, prev) ? 100 / prev * (b.high - prev) : 0;
      const maxDrop = lt(b.low, prev) ? 100 / prev * (prev - b.low) : 0;
      const maxDropNeg = maxDrop * -1;
      const bigClimb = ge(maxClimb, minMove);
      const bigDrop = ge(maxDrop, minMove);
      const bg = bigClimb ? up : bigDrop ? down : null;
      if (bg) {
        s.chartBg.push({ time: b.time, color: bg, forceOverlay: true, id: "bgcolor0" });
        s.paneBg.push({ time: b.time, color: bg, id: "bgcolor1" });
      }
      s.plot0[i] = { time: b.time, value: Number.isFinite(maxClimb) ? maxClimb : NaN };
      s.plot1[i] = { time: b.time, value: Number.isFinite(maxDropNeg) ? maxDropNeg : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        bgColors: [...s.chartBg, ...s.paneBg]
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
var VolatilityBigMarketMoves = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolatilityBigMarketMoves,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
