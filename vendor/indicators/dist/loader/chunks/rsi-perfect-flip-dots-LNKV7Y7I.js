import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/rsi-perfect-flip-dots.ts
import {
  ta,
  getSourceSeries,
  color
} from "oakscriptjs";
var defaultInputs = {
  rsiLengthInput: 14,
  rsiSourceInput: "close"
};
var inputConfig = [
  { id: "rsiLengthInput", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiSourceInput", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [];
var metadata = {
  title: "RSI (Kernel Optimized) | Flux Charts + PERFECT Flip Dots",
  shortTitle: "RSI (Kernel Optimized) | Flux Charts + PERFECT Flip Dots",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const bullishColor = color.new("#089981", 0);
  const bearishColor = color.new("#f23646", 0);
  const rsi = ta.rsi(getSourceSeries(bars, cfg.rsiSourceInput), cfg.rsiLengthInput);
  const fastS = ta.ema(rsi, 5);
  const slowS = ta.ema(rsi, 14);
  const fast = A(fastS);
  const slow = A(slowS);
  const bullFlip = A(ta.crossover(fastS, slowS));
  const bearFlip = A(ta.crossunder(fastS, slowS));
  const arrowUpColor = String(color.new(bullishColor, 70));
  const arrowDownColor = String(color.new(bearishColor, 70));
  const green = String(color.green);
  const red = String(color.red);
  const markers = [];
  const arrows = [];
  bars.forEach((b, i) => {
    const bullCond = gt(fast[i], slow[i]);
    const bearCond = lt(fast[i], slow[i]);
    if (bullCond)
      arrows.push({ time: b.time, id: "arrow0", value: 1, color: arrowUpColor });
    if (bearCond)
      arrows.push({ time: b.time, id: "arrow1", value: -1, color: arrowDownColor });
    const isConfirmed = barIsConfirmed(i);
    const buySignal = isConfirmed && bullFlip[i] === 1;
    const sellSignal = isConfirmed && bearFlip[i] === 1;
    if (buySignal)
      markers.push({ id: "shape0", time: b.time, position: "belowBar", shape: "circle", color: green, size: "large" });
    if (sellSignal)
      markers.push({ id: "shape1", time: b.time, position: "aboveBar", shape: "circle", color: red, size: "large" });
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    arrows
  };
}
var RsiPerfectFlipDots = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RsiPerfectFlipDots,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
