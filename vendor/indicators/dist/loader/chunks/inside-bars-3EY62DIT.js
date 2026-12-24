import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/inside-bars.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  expandRange: true
};
var inputConfig = [
  { id: "expandRange", type: "bool", title: "Expand Inside Bar Range on Wick-Through", defval: true }
];
var RANGE_COLOR = String(color.new(color.gray, 70));
var plotConfig = [
  { id: "plot0", title: "Range High", color: RANGE_COLOR, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Range Low", color: RANGE_COLOR, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Inside Bars (Multiple / Consecutive)",
  shortTitle: "Inside Bars Multi",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const high = new Array(n);
  const low = new Array(n);
  const markers = [];
  const barColors = [];
  const insideColor = String(color.new(color.yellow, 100));
  let highBefore = NaN;
  let lowBefore = NaN;
  let consecutive = false;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const p = i > 0 ? bars[i - 1] : void 0;
    const isInsideBar = p !== void 0 && le(b.high, p.high) && le(p.low, b.low);
    let reset = false;
    let breakoutUp = false;
    let breakoutDn = false;
    if (isInsideBar && !consecutive) {
      highBefore = p.high;
      lowBefore = p.low;
      consecutive = true;
    }
    if (consecutive) {
      if (cfg.expandRange && barIsConfirmed(i)) {
        if (gt(b.high, highBefore) && le(Math.max(b.open, b.close), highBefore))
          highBefore = b.high;
        if (gt(lowBefore, b.low) && le(lowBefore, Math.min(b.open, b.close)))
          lowBefore = b.low;
        if (gt(b.close, highBefore)) {
          breakoutUp = true;
          reset = true;
        }
        if (gt(lowBefore, b.close)) {
          breakoutDn = true;
          reset = true;
        }
      } else {
        if (gt(b.high, highBefore)) {
          breakoutUp = true;
          reset = true;
        }
        if (gt(lowBefore, b.low)) {
          breakoutDn = true;
          reset = true;
        }
      }
    }
    if (reset) {
      highBefore = NaN;
      lowBefore = NaN;
      consecutive = false;
    }
    high[i] = highBefore;
    low[i] = lowBefore;
    if (consecutive)
      barColors.push({ time: b.time, color: insideColor });
    if (breakoutUp)
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleUp", color: color.green });
    if (breakoutDn)
      markers.push({ time: b.time, position: "belowBar", shape: "triangleDown", color: color.red });
  }
  const t = (i) => bars[i].time;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((_b, i) => ({ time: t(i), value: high[i], color: RANGE_COLOR })),
      plot1: bars.map((_b, i) => ({ time: t(i), value: low[i], color: RANGE_COLOR }))
    },
    // fill(hi, lo, color.new(color.gray, 90))
    fills: [{ plot1: "plot0", plot2: "plot1", colors: new Array(n).fill(String(color.new(color.gray, 90))) }],
    markers,
    barColors
  };
}
var InsideBars = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  InsideBars,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
