import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/dynamic-linear-regression-channels.ts
import {
  line,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  upperMult: 2,
  colorUpper: "#2962FF26",
  lowerMult: 2,
  colorLower: "#FF525226"
};
var inputConfig = [
  { id: "upperMult", type: "float", title: "Upper Deviation", defval: 2, inline: "Upper Deviation" },
  { id: "colorUpper", type: "color", title: "", defval: "#2962FF26", inline: "Upper Deviation" },
  { id: "lowerMult", type: "float", title: "Lower Deviation", defval: 2, inline: "Lower Deviation" },
  { id: "colorLower", type: "color", title: "", defval: "#FF525226", inline: "Lower Deviation" }
];
var plotConfig = [];
var metadata = {
  title: "Dynamic Linear Regression Channels",
  shortTitle: "Dynamic Linear Regression Channels",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function opaque(c) {
  const m = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(c.trim());
  if (m)
    return `#${m[1]}`;
  const r = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(c.trim());
  return r ? `rgb(${r[1]}, ${r[2]}, ${r[3]})` : c;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const close = bars.map((b) => b.close);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const lowerLineColor = opaque(cfg.colorLower);
  const upperLineColor = opaque(cfg.colorUpper);
  const startPrice = new Array(n).fill(NaN);
  const endPrice = new Array(n).fill(NaN);
  const upperStartPrice = new Array(n).fill(NaN);
  const upperEndPrice = new Array(n).fill(NaN);
  const lowerStartPrice = new Array(n).fill(NaN);
  const lowerEndPrice = new Array(n).fill(NaN);
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS });
  const baseLine = varDrawing();
  const upper = varDrawing();
  const lower = varDrawing();
  let startIndex = 1;
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  for (let i = 0; i < n; i++) {
    const isLast = i === n - 1;
    setDrawingBar(i, isLast);
    const length = i - startIndex + 1;
    let s = NaN;
    let a = NaN;
    let ic = NaN;
    if (!(i === 0 || length <= 1)) {
      let sumX = 0;
      let sumY = 0;
      let sumXSqr = 0;
      let sumXY = 0;
      for (let k = 0; k <= length - 1; k++) {
        const val = at(close, i - k);
        const per = k + 1;
        sumX += per;
        sumY += val;
        sumXSqr += per * per;
        sumXY += val * per;
      }
      s = (length * sumXY - sumX * sumY) / (length * sumXSqr - sumX * sumX);
      a = sumY / length;
      ic = a - s * sumX / length + s;
    }
    startPrice[i] = ic + s * (length - 1);
    endPrice[i] = ic;
    let stdDev = NaN;
    if (!(i === 0 || length <= 1)) {
      let stdDevAcc = 0;
      const periods = length - 1;
      let val = ic;
      for (let j = 0; j <= periods; j++) {
        const price = at(close, i - j) - val;
        stdDevAcc += price * price;
        val += s;
      }
      stdDev = Math.sqrt(stdDevAcc / (periods === 0 ? 1 : periods));
    }
    upperStartPrice[i] = startPrice[i] + cfg.upperMult * stdDev;
    upperEndPrice[i] = endPrice[i] + cfg.upperMult * stdDev;
    lowerStartPrice[i] = startPrice[i] - cfg.lowerMult * stdDev;
    lowerEndPrice[i] = endPrice[i] - cfg.lowerMult * stdDev;
    if (i === 0) {
      baseLine.value = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, lowerLineColor, void 0, 1);
      upper.value = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, upperLineColor, void 0, 1);
      lower.value = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, upperLineColor, void 0, 1);
    }
    linefill.new(upper.value, baseLine.value, cfg.colorUpper);
    linefill.new(baseLine.value, lower.value, cfg.colorLower);
    const outside = gt(close[i], upperEndPrice[i]) || lt(close[i], lowerEndPrice[i]);
    if (outside && (!isLast || lastConfirmed)) {
      const x1 = i - length + 1;
      const b = line.new(x1, at(startPrice, i - 1), i - 1, at(endPrice, i - 1), "bar_index", void 0, lowerLineColor, void 0, 1);
      const u = line.new(x1, at(upperStartPrice, i - 1), i - 1, at(upperEndPrice, i - 1), "bar_index", void 0, upperLineColor, void 0, 1);
      const l = line.new(x1, at(lowerStartPrice, i - 1), i - 1, at(lowerEndPrice, i - 1), "bar_index", void 0, upperLineColor, void 0, 1);
      linefill.new(u, b, cfg.colorUpper);
      linefill.new(b, l, cfg.colorLower);
      startIndex = i;
    } else if (isLast) {
      const j = outside ? 1 : 0;
      const x1 = i - length + 1;
      line.set_xy1(baseLine.value, x1, at(startPrice, i - j));
      line.set_xy2(baseLine.value, i - j, at(endPrice, i - j));
      line.set_xy1(upper.value, x1, at(upperStartPrice, i - j));
      line.set_xy2(upper.value, i - j, at(upperEndPrice, i - j));
      line.set_xy1(lower.value, x1, at(lowerStartPrice, i - j));
      line.set_xy2(lower.value, i - j, at(lowerEndPrice, i - j));
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var DynamicLinearRegressionChannels = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicLinearRegressionChannels,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
