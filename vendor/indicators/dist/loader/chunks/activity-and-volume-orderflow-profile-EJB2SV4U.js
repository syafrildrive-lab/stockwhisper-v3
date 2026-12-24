import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/activity-and-volume-orderflow-profile.ts
import {
  box,
  color,
  str,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  ptype: "Comparison",
  plook: 70,
  res: 20,
  scale: 30,
  off: 7,
  h: true,
  b: true,
  hm: true,
  mint: 10,
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  { id: "ptype", type: "string", title: "Profile Type", defval: "Comparison", options: ["Comparison", "Net Order Flow"] },
  { id: "plook", type: "int", title: "Profile Lookback", defval: 70 },
  { id: "res", type: "int", title: "Profile Resolution", defval: 20 },
  { id: "scale", type: "int", title: "Profile Horizontal Scale", defval: 30 },
  { id: "off", type: "int", title: "Profile Horizontal Offset", defval: 7 },
  { id: "h", type: "bool", title: "Show Profile", defval: true, group: "Appearance" },
  { id: "b", type: "bool", title: "Show VIsualisation of Lookback Period", defval: true, group: "Appearance" },
  { id: "hm", type: "bool", title: "Show Heatmap", defval: true, group: "Appearance" },
  {
    id: "mint",
    type: "int",
    title: "Minimum Transaprency",
    defval: 10,
    min: 0,
    max: 100,
    group: "Appearance",
    tooltip: "Adjust this to make the heatmap highlight only areas of high activity (0-100)"
  },
  { id: "green", type: "color", title: "Up Color", defval: "#00ffbb", group: "Appearance" },
  { id: "red", type: "color", title: "Down Color", defval: "#ff1100", group: "Appearance" }
];
var plotConfig = [];
var drawingKinds = ["box"];
var metadata = {
  title: "Activity and Volume Orderflow Profile [AlgoAlpha]",
  shortTitle: "AlgoAlpha - \u{1F47D}Activity and Volume",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var round = (x) => x < 0 ? -Math.round(-x) : Math.round(x);
var maxOf = (a) => a.reduce((m, v) => Number.isNaN(v) || !Number.isNaN(m) && v <= m ? m : v, NaN);
var minOf = (a) => a.reduce((m, v) => Number.isNaN(v) || !Number.isNaN(m) && v >= m ? m : v, NaN);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings({ box: 500 });
  if (n === 0)
    return { ...result, ...drawingOutputs(bars) };
  const { plook, res, scale, off, mint } = cfg;
  const fg = foregroundColorOf(chart);
  const yel = fg;
  const i = n - 1;
  setDrawingBar(i, true);
  const highs = [];
  const lows = [];
  const buyVolumes = [];
  const sellVolumes = [];
  for (let k = 0; k <= plook; k++) {
    const x = bars[i - k];
    highs.push(x ? x.high : NaN);
    lows.push(x ? x.low : NaN);
    buyVolumes.push(x && gt(x.close, x.open) ? x.volume ?? NaN : 0);
    sellVolumes.push(x && gt(x.open, x.close) ? x.volume ?? NaN : 0);
  }
  const maxx = maxOf(highs);
  const minn = minOf(lows);
  const step = (maxx - minn) / res;
  const bottoms = [];
  const tops = [];
  const binlen = [];
  const binlen1 = [];
  for (let r = 0; r < res; r++) {
    const bottom = minn + r * step;
    const top = minn + (r + 1) * step;
    bottoms.push(bottom);
    tops.push(top);
    let buy = 0;
    let sell = 0;
    for (let j = 0; j < highs.length; j++) {
      const inBucket = !(gt(lows[j], top) || gt(bottom, highs[j]));
      buy += inBucket ? buyVolumes[j] : 0;
      sell += inBucket ? sellVolumes[j] : 0;
    }
    binlen.push(buy);
    binlen1.push(sell);
  }
  const maxBuy = maxOf(binlen);
  const maxSell = maxOf(binlen1);
  if (cfg.ptype === "Comparison") {
    if (cfg.h) {
      for (let r = 0; r < res; r++) {
        const boxRight = i + off + scale;
        const boxLeft = boxRight - round(binlen[r]) / round(maxBuy) * scale;
        const isMax = eq(maxBuy, binlen[r]);
        box.new(
          Math.trunc(boxLeft),
          tops[r],
          boxRight,
          bottoms[r],
          String(color.new(isMax ? yel : cfg.green, 0)),
          1,
          "solid",
          void 0,
          void 0,
          String(color.new(isMax ? yel : cfg.green, 90)),
          str.tostring(binlen[r], "volume"),
          void 0,
          fg
        );
      }
      for (let r = 0; r < res; r++) {
        const boxLeft = i + off + scale;
        const boxRight = boxLeft + round(binlen1[r]) / round(maxSell) * scale;
        const isMax = eq(maxSell, binlen1[r]);
        box.new(
          boxLeft,
          tops[r],
          Math.trunc(boxRight),
          bottoms[r],
          String(color.new(isMax ? yel : cfg.red, 0)),
          1,
          "solid",
          void 0,
          void 0,
          String(color.new(isMax ? yel : cfg.red, 90)),
          str.tostring(binlen1[r], "volume"),
          void 0,
          fg
        );
      }
    }
  } else if (cfg.h) {
    for (let r = 0; r < res; r++) {
      const boxLeft = i + off + scale;
      const boxRight = boxLeft + round(binlen1[r] - binlen[r]) / Math.max(round(maxSell), round(maxBuy)) * scale;
      const dircol = gt(binlen1[r], binlen[r]) ? cfg.red : cfg.green;
      box.new(
        boxLeft,
        tops[r],
        Math.trunc(boxRight),
        bottoms[r],
        String(color.new(dircol, 0)),
        1,
        "solid",
        void 0,
        void 0,
        String(color.new(dircol, 90)),
        str.tostring(Math.abs(binlen1[r] - binlen[r]), "volume"),
        void 0,
        fg
      );
    }
  }
  if (cfg.b) {
    let hh = NaN;
    let ll = NaN;
    if (i >= plook - 1) {
      for (let k = i - plook + 1; k <= i; k++) {
        if (Number.isNaN(hh) || bars[k].high > hh)
          hh = bars[k].high;
        if (Number.isNaN(ll) || bars[k].low < ll)
          ll = bars[k].low;
      }
    }
    box.new(
      i - plook,
      hh,
      i,
      ll,
      String(color.new(fg, 40)),
      1,
      "solid",
      "none",
      void 0,
      String(color.new(fg, 90)),
      "Lookback Data",
      "tiny",
      fg,
      "center",
      "top"
    );
    if (cfg.hm) {
      for (let r = 0; r < res; r++) {
        const share = (round(binlen1[r]) / round(maxSell) + round(binlen[r]) / round(maxBuy)) / 2;
        const transp = 100 - share * 100 + mint;
        box.new(
          i - plook,
          tops[r],
          i,
          bottoms[r],
          String(color.new(fg, 100)),
          1,
          "solid",
          void 0,
          void 0,
          String(color.new(fg, transp))
        );
      }
    }
  }
  return { ...result, ...drawingOutputs(bars) };
}
var ActivityAndVolumeOrderflowProfile = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  ActivityAndVolumeOrderflowProfile,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
