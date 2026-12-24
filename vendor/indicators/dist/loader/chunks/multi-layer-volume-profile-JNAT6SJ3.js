import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/multi-layer-volume-profile.ts
import {
  array,
  str,
  color,
  line,
  label,
  polyline,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  len: 300,
  bins: 100,
  prfCol: "rgba(0, 187, 212, 0.4)",
  pocCol: "#2962ff",
  deltaCol1: "#00BCD4",
  deltaCol2: "#F23645",
  profile1: true,
  profile2: true,
  profile3: true,
  profile4: true
};
var inputConfig = [
  { id: "len", type: "int", title: "Period", defval: 300 },
  { id: "bins", type: "int", title: "Resolution", defval: 100 },
  { id: "prfCol", type: "color", title: "Profile", defval: "rgba(0, 187, 212, 0.4)" },
  { id: "pocCol", type: "color", title: "PoC", defval: "#2962ff" },
  { id: "deltaCol1", type: "color", title: "Delta+", defval: "#00BCD4", inline: "1" },
  { id: "deltaCol2", type: "color", title: "Delta-", defval: "#F23645", inline: "1" },
  { id: "profile1", type: "bool", title: "VP1", defval: true, inline: "vp" },
  { id: "profile2", type: "bool", title: "VP2", defval: true, inline: "vp" },
  { id: "profile3", type: "bool", title: "VP3", defval: true, inline: "vp" },
  { id: "profile4", type: "bool", title: "VP4", defval: true, inline: "vp" }
];
var plotConfig = [];
var metadata = {
  title: "Multi-Layer Volume Profile [BigBeluga]",
  shortTitle: "Multi-Layer Volume Profile [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var le = (a, b) => b - a >= -EPS;
var ge = (a, b) => a - b >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const bins = cfg.bins;
  resetDrawings({ line: 500, box: 500 });
  const profile = (length, pocMult, solid) => {
    const last = n - 1;
    setDrawingBar(last, true);
    const at = (i) => last - i >= 0 ? bars[last - i] : void 0;
    let maxVal = -Infinity;
    let minVal = Infinity;
    for (let i = 0; i <= length - 1; i++) {
      const b = at(i);
      if (!b)
        continue;
      maxVal = Math.max(maxVal, b.high, b.low);
      minVal = Math.min(minVal, b.high, b.low);
    }
    if (maxVal === -Infinity) {
      maxVal = NaN;
      minVal = NaN;
    }
    const step = (maxVal - minVal) / bins;
    const volBins = new Array(bins).fill(0);
    const totVol = [];
    const deltaVol = [];
    for (let i = 0; i <= length - 1; i++) {
      const b = at(i);
      const c = b ? b.close : NaN;
      const o = b ? b.open : NaN;
      const vol = b ? b.volume ?? NaN : NaN;
      totVol.push(vol);
      deltaVol.push(gt(c, o) ? vol : -vol);
      for (let j = 0; j <= bins - 1; j++) {
        const lower = minVal + step * j;
        const upper = lower + step;
        if (le(c, upper + step * 1.5) && ge(c, lower - step * 1.5))
          volBins[j] = volBins[j] + vol;
      }
    }
    const sum = (a) => array.sum(a);
    const binMax = array.max(volBins);
    const poly = [];
    let check = false;
    for (let i = 0; i <= bins - 1; i++) {
      const lower = minVal + step * i;
      const upper = lower + step;
      const mid = (upper + lower) / 2;
      const vol = Math.trunc(volBins[i] / binMax * 25);
      const start = last - length;
      const end = start + vol;
      poly.push(chartPoint.from_index(i === 0 ? start : i === bins - 1 ? start : end + 1, mid));
      if (eq(volBins[i], binMax) && !check) {
        check = true;
        label.new(
          start,
          mid,
          str.tostring(volBins[i], "volume"),
          "bar_index",
          "price",
          String(color.new(cfg.pocCol, 25)),
          "label_right",
          "#ffffff",
          void 0,
          void 0,
          void 0,
          void 0,
          true
        );
        line.new(start, mid, start + Math.trunc(length / pocMult), mid, "bar_index", void 0, cfg.pocCol, void 0, 3, true);
        const style = solid ? "solid" : "dashed";
        line.new(start, maxVal, last, maxVal, "bar_index", void 0, fg, style);
        line.new(start, minVal, last, minVal, "bar_index", void 0, fg, style);
        line.new(start, maxVal, start, minVal, "bar_index", void 0, fg, "solid");
        line.new(start, maxVal, start, minVal, "bar_index", void 0, fg, "solid");
        label.new(
          start,
          maxVal,
          `Total
${str.tostring(sum(totVol), "volume")}`,
          "bar_index",
          "price",
          "#2962ff",
          "label_down",
          "#ffffff",
          "small",
          void 0,
          "Total Volume over VolumeProfile period",
          "monospace"
        );
        const delta = sum(deltaVol);
        label.new(
          start,
          minVal,
          `${str.tostring(delta, "volume")}
Delta`,
          "bar_index",
          "price",
          delta < -EPS ? cfg.deltaCol2 : cfg.deltaCol1,
          "label_up",
          "#ffffff",
          "small",
          void 0,
          "Delta Volume over VolumeProfile period",
          "monospace"
        );
      }
    }
    polyline.new(poly, false, false, "bar_index", "#00e67700", cfg.prfCol);
  };
  if (n > 0) {
    if (cfg.profile1)
      profile(cfg.len, 2, true);
    if (cfg.profile2)
      profile(Math.trunc(cfg.len / 2), 2, false);
    if (cfg.profile3)
      profile(Math.trunc(cfg.len / 4), 2, false);
    if (cfg.profile4)
      profile(Math.trunc(cfg.len / 8), 1, false);
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s");
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    polylines: out.polylines ?? []
  };
}
var MultiLayerVolumeProfile = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MultiLayerVolumeProfile,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
