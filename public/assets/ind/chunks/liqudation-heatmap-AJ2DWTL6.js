import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/liqudation-heatmap.ts
import {
  ta,
  str,
  color,
  array,
  timeframe,
  Series,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  maxCol: "#FFEB3B",
  minCol: "#00E676"
};
var inputConfig = [
  { id: "maxCol", type: "color", title: "Max", defval: "#FFEB3B", inline: "L", group: "Liquidation Color" },
  { id: "minCol", type: "color", title: "Min", defval: "#00E676", inline: "L", group: "Liquidation Color" }
];
var plotConfig = [];
var drawingKinds = ["box", "table"];
var metadata = {
  title: "Liquidation HeatMap [BigBeluga]",
  shortTitle: "Liquidation HeatMap [BigBeluga]",
  overlay: true
};
var BARS_AMOUNT = 500;
var NA_COLOR = "transparent";
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var le = (a, b) => a - b <= 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const fg = foregroundColorOf(chart);
  const minCol90 = String(color.new(cfg.minCol, 90));
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings({ box: 500 });
  if (n === 0)
    return base;
  const num = (v) => v === null || v === void 0 ? NaN : v;
  const A = (s) => s.toArray().map(num);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const ph = A(ta.pivothigh(highS, 2, 2));
  const pl = A(ta.pivotlow(lowS, 2, 2));
  const atr200 = A(ta.atr(bars, 200));
  const tf = chartTimeframe(bars, chart);
  const info = tf ? timeframe.info(tf) : null;
  const atrMulti = info === null ? 0.4 : info.multiplier >= 60 ? 0.2 : info.isminutes ? 0.25 : info.isdaily ? 0.2 : 0.4;
  const vol = array.new_float(BARS_AMOUNT);
  const volData = new Array(n);
  let cum = 0;
  const zones = new Array(BARS_AMOUNT).fill(null);
  const lastIndex = n - 1;
  const at = (v, i) => i >= 0 ? v[i] : NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const v = num(b.volume);
    cum = Number.isNaN(v) ? cum : cum + v;
    volData[i] = le(cum, 1) ? (b.high - b.low) * 100 : v;
    array.push(vol, volData[i]);
    if (array.size(vol) > BARS_AMOUNT)
      array.shift(vol);
    if (lastIndex - i < BARS_AMOUNT) {
      setDrawingBar(i, i === lastIndex);
      const atr = at(atr200, i - 2) * atrMulti;
      const volValue = at(volData, i - 2);
      const avg = num(array.avg(vol));
      const liquidityCol = le(volValue, avg) ? String(color.from_gradient(volValue, 0, avg, null, minCol90)) : String(color.from_gradient(volValue, avg, num(array.max(vol)), minCol90, cfg.maxCol));
      if (!Number.isNaN(ph[i]) || !Number.isNaN(at(ph, i - 1)) || !Number.isNaN(at(ph, i - 2))) {
        const h2 = bars[i - 2].high;
        zones.push(box.new(i - 2, h2 + atr, i, h2, NA_COLOR, void 0, void 0, void 0, void 0, liquidityCol));
      }
      if (!Number.isNaN(pl[i]) || !Number.isNaN(at(pl, i - 1)) || !Number.isNaN(at(pl, i - 2))) {
        const l2 = bars[i - 2].low;
        zones.push(box.new(i - 2, l2, i, l2 - atr, NA_COLOR, void 0, void 0, void 0, void 0, liquidityCol));
      }
      for (let k = 0; k < zones.length; k++) {
        const z = zones[k];
        if (z === null)
          continue;
        box.set_right(z, i);
        const mid = (box.get_bottom(z) + box.get_top(z)) / 2;
        if (gt(b.high, mid) && lt(b.low, mid)) {
          box.set_right(z, i);
          zones.splice(zones.indexOf(z), 1);
        }
      }
    }
  }
  const max = num(array.max(vol));
  const scale = table.new("middle_right", 1, 100);
  for (let k = 0; k <= 22; k++) {
    const text = k === 0 ? `${str.tostring(max, "volume")}

MAX` : k === 22 ? `MIN

${str.tostring(0, "volume")}` : "";
    const bg = k === 0 || k === 22 ? NA_COLOR : String(color.from_gradient(22 - k, 0, 22, minCol90, cfg.maxCol));
    table.cell(scale, 0, k, text, void 0, void 0, fg, void 0, void 0, "small", bg);
  }
  setDrawingBar(null);
  return { ...base, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var LiqudationHeatmap = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  LiqudationHeatmap,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
