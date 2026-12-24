// src/community/extrapolated-pivot-connector-lets-make.ts
import {
  ta,
  getSourceSeries,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 100,
  astart: 1,
  aend: 0,
  bstart: 1,
  bend: 0,
  csrc: false,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 100 },
  { id: "astart", type: "int", title: "A-High Position", defval: 1 },
  { id: "aend", type: "int", title: "B-High Position", defval: 0 },
  { id: "bstart", type: "int", title: "A-Low Position", defval: 1 },
  { id: "bend", type: "int", title: "B-Low Position", defval: 0 },
  { id: "csrc", type: "bool", title: "Use Custom Source ?", defval: false },
  { id: "src", type: "source", title: "Custom Source", defval: "close" }
];
var BLUE = "#2196F3";
var ORANGE = "#FF9800";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "Pivot High's", color: BLUE, lineWidth: 4, style: "circles", offset: -100 },
  { id: "plot1", title: "Pivot Low's", color: ORANGE, lineWidth: 4, style: "circles", offset: -100 }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Extrapolated Pivot Connector",
  shortTitle: "Extrapolated Pivot Connector",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = Math.trunc(cfg.length);
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const hiSrc = getSourceSeries(bars, cfg.csrc ? cfg.src : "high");
  const loSrc = getSourceSeries(bars, cfg.csrc ? cfg.src : "low");
  const up = A(ta.pivothigh(hiSrc, length, length));
  const dn = A(ta.pivotlow(loSrc, length, length));
  const shifted = (v) => {
    const out = [];
    for (let i = Math.max(0, -length); i < n; i++) {
      const j = i + length;
      if (j < 0 || j >= n)
        continue;
      out.push({ time: bars[i].time, value: v[j] });
    }
    return out;
  };
  resetDrawings({ line: 50, label: 50 });
  if (n > 0) {
    const last = n - 1;
    const pivotBars = (v) => {
      const out = [];
      for (let i = 0; i <= last; i++)
        if (!Number.isNaN(v[i]))
          out.push(i);
      return out;
    };
    const upBars = pivotBars(up);
    const dnBars = pivotBars(dn);
    const valuewhen = (list, k) => {
      const kk = Math.trunc(k);
      return kk >= 0 && kk < list.length ? list[list.length - 1 - kk] : NaN;
    };
    const hist = (v, k) => {
      if (Number.isNaN(k))
        return v(last);
      const kk = Math.trunc(k);
      return kk < 0 || kk > last ? NaN : v(last - kk);
    };
    const nAt = (i) => i;
    const upAt = (i) => up[i];
    const dnAt = (i) => dn[i];
    const a1 = valuewhen(upBars, cfg.astart);
    const b1 = valuewhen(dnBars, cfg.bstart);
    const a2 = valuewhen(upBars, cfg.aend);
    const b2 = valuewhen(dnBars, cfg.bend);
    setDrawingBar(last, true);
    const ax1 = hist(nAt, last - a1 + length);
    const ay1 = hist(upAt, last - a1);
    const ax2 = hist(nAt, last - a2 + length);
    const ay2 = hist(upAt, last - a2);
    const bx1 = hist(nAt, last - b1 + length);
    const by1 = hist(dnAt, last - b1);
    const bx2 = hist(nAt, last - b2 + length);
    const by2 = hist(dnAt, last - b2);
    line.new(ax1, ay1, ax2, ay2, "bar_index", "right", BLUE, "solid", 2);
    line.new(bx1, by1, bx2, by2, "bar_index", "right", ORANGE, "solid", 2);
    label.new(ax1, ay1, "A-High", "bar_index", "price", BLUE, "label_down", WHITE, "small");
    label.new(ax2, ay2, "B-High", "bar_index", "price", BLUE, "label_down", WHITE, "small");
    label.new(bx1, by1, "A-Low", "bar_index", "price", ORANGE, "label_up", WHITE, "small");
    label.new(bx2, by2, "B-Low", "bar_index", "price", ORANGE, "label_up", WHITE, "small");
    setDrawingBar(null);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: shifted(up), plot1: shifted(dn) },
    ...drawingOutputs(bars, ms ? "ms" : "s")
  };
}
var ExtrapolatedPivotConnector = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  ExtrapolatedPivotConnector,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
