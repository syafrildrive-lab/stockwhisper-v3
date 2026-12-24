import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidity-spectrum-visualizer.ts
import {
  ta,
  str,
  color,
  array,
  Series,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  lookback: 200,
  volBubles: true,
  volumePr: true,
  liqLevels: true,
  colUp: "#22b16c",
  colDn: "#dd7e2a"
};
var inputConfig = [
  { id: "lookback", type: "int", title: "LookBack", defval: 200 },
  { id: "volBubles", type: "bool", title: "Display Volume Bubles", defval: true },
  { id: "volumePr", type: "bool", title: "Volume Profile", defval: true },
  { id: "liqLevels", type: "bool", title: "Liquidity Levels", defval: true },
  { id: "colUp", type: "color", title: "", defval: "#22b16c", inline: "colors" },
  { id: "colDn", type: "color", title: "", defval: "#dd7e2a", inline: "colors" }
];
var plotConfig = [];
var V6_TEXT = "#ffffff";
var SIZES = ["tiny", "small", "normal", "large", "huge"];
var shapeConfig = SIZES.map((size, k) => ({
  id: `shape${k}`,
  kind: "shape",
  title: `Volume Bubble ${size}`,
  style: "circle",
  location: "absolute",
  color: "#2962ff",
  size,
  editable: false
}));
var drawingKinds = ["label", "box", "line"];
var metadata = {
  title: "Liquidity Spectrum Visualizer [BigBeluga]",
  shortTitle: "Liquidity Spectrum Visualizer [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b > -EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => b - a > -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const L = n - 1;
  const lookback = Math.trunc(cfg.lookback);
  const fg = foregroundColorOf(chart);
  const vol = bars.map((b) => b.volume ?? NaN);
  const stdev = ta.stdev(new Series(bars, (b) => b.volume ?? NaN), 200).toArray();
  const at = (i, f) => i >= 0 ? f(bars[i]) : NaN;
  resetDrawings({ line: 50, box: 500, label: 500 });
  const offset = -lookback - (cfg.volumePr ? 50 : 0);
  const markers = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === L, L);
    const b = bars[i];
    const allow = L - i < lookback;
    const nVol = vol[i] / (stdev[i] ?? NaN);
    const cond = [lt(nVol, 1), ge(nVol, 1) && lt(nVol, 2), ge(nVol, 2) && lt(nVol, 3), ge(nVol, 3) && lt(nVol, 4), ge(nVol, 4)];
    if (i === L) {
      const hl = [];
      for (let j = 0; j < lookback; j++) {
        hl.push(at(i - j, (x) => x.high));
        hl.push(at(i - j, (x) => x.low));
      }
      const max = array.max(hl);
      const min = array.min(hl);
      const bins = new Array(100).fill(0);
      const step = (max - min) / 100;
      for (let k = 0; k < bins.length; k++) {
        const lower = min + step * k;
        const upper = lower + step;
        for (let j = 0; j < lookback; j++) {
          const h = at(i - j, (x) => x.high);
          const l = at(i - j, (x) => x.low);
          if (eq(h, max))
            label.new(i - j, h, str.tostring(h), "bar_index", "price", cfg.colDn, "label_down", V6_TEXT);
          if (eq(l, min))
            label.new(i - j, l, str.tostring(l), "bar_index", "price", cfg.colUp, "label_up", V6_TEXT);
          const c = at(i - j, (x) => x.close);
          if (ge(c, lower - step) && le(c, upper + step))
            bins[k] = bins[k] + (i - j >= 0 ? vol[i - j] : NaN);
        }
      }
      const binsMax = array.max(bins);
      for (let k = 0; k < bins.length; k++) {
        const lower = min + step * k;
        const upper = lower + step;
        const val = Math.trunc(bins[k] / binsMax * 50);
        const mid = (upper + lower) / 2;
        const colResSup = gt(b.close, mid) ? cfg.colUp : cfg.colDn;
        if (cfg.volumePr) {
          const vpCol = color.from_gradient(val, 0, 50, String(color.new(colResSup, 90)), colResSup);
          box.new(
            i + offset,
            upper,
            i + val + offset,
            lower,
            "transparent",
            void 0,
            void 0,
            void 0,
            void 0,
            vpCol,
            "",
            void 0,
            V6_TEXT
          );
        }
        if (gt(val, 25) && cfg.liqLevels) {
          const colorPocs = color.from_gradient(val, 25, 50, String(color.new(colResSup, 90)), colResSup);
          const width = lt(val, 35) ? 1 : gt(val, 35) ? 2 : gt(val, 45) ? 3 : 1;
          line.new(i + offset, mid, i + 5, mid, "bar_index", "none", colorPocs, "solid", width);
        }
      }
      box.new(
        i + offset,
        max,
        i + 5,
        min,
        String(color.new(fg, 50)),
        1,
        void 0,
        void 0,
        void 0,
        "transparent",
        "",
        void 0,
        V6_TEXT
      );
    }
    if (cfg.volBubles && allow) {
      const colorr = gt(b.close, b.open) ? cfg.colUp : cfg.colDn;
      const gradientCol = color.from_gradient(nVol, 0, 5, String(color.new(colorr, 50)), colorr);
      const hlc3 = (b.high + b.low + b.close) / 3;
      cond.forEach((c, k) => {
        if (c) {
          markers.push({
            id: `shape${k}`,
            time: b.time,
            position: "atPriceMiddle",
            price: hlc3,
            shape: "circle",
            color: gradientCol,
            size: SIZES[k]
          });
        }
      });
      if (cond[4]) {
        label.new(i, hlc3, str.tostring(vol[i], "volume"), "bar_index", "price", "#00000000", "label_center", fg);
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    ...drawingOutputs(bars)
  };
}
var LiquiditySpectrumVisualizer = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  drawingKinds
};
export {
  LiquiditySpectrumVisualizer,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
