import {
  mintickOf,
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  periodStarts
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/zigzag-multi-time-frame-with-fibonacci.ts
import {
  ta,
  taCore,
  str,
  math,
  Series,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var BLUE = "#2196F3";
var LIME = "#00E676";
var RED = "#FF5252";
var defaultInputs = {
  tf: "D",
  prd: 2,
  showzigzag: false,
  showfibo: true,
  colorfulfibo: false,
  labelcol: BLUE,
  fibolinecol: LIME,
  upcol: LIME,
  dncol: RED,
  labelloc: "Left",
  enable236: true,
  enable382: true,
  enable500: true,
  enable618: true,
  enable786: true
};
var inputConfig = [
  { id: "tf", type: "timeframe", title: "ZigZag Resolution", defval: "D" },
  { id: "prd", type: "int", title: "ZigZag Period", defval: 2, min: 2, max: 10 },
  { id: "showzigzag", type: "bool", title: "Show Zig Zag", defval: false },
  { id: "showfibo", type: "bool", title: "Show Fibonacci Ratios", defval: true },
  { id: "colorfulfibo", type: "bool", title: "Colorful Fibonacci Levels", defval: false },
  { id: "labelcol", type: "color", title: "Text Color", defval: BLUE },
  { id: "fibolinecol", type: "color", title: "Line Color", defval: LIME },
  { id: "upcol", type: "color", title: "Zigzag Line Colors", defval: LIME, inline: "zzcol" },
  { id: "dncol", type: "color", title: "", defval: RED, inline: "zzcol" },
  { id: "labelloc", type: "string", title: "Label Location", defval: "Left", options: ["Left", "Right"] },
  { id: "enable236", type: "bool", title: "Enable Level 0.236", defval: true },
  { id: "enable382", type: "bool", title: "Enable Level 0.382", defval: true },
  { id: "enable500", type: "bool", title: "Enable Level 0.500", defval: true },
  { id: "enable618", type: "bool", title: "Enable Level 0.618", defval: true },
  { id: "enable786", type: "bool", title: "Enable Level 0.786", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "ZigZag Multi Time Frame with Fibonacci Retracement",
  shortTitle: "ZZMTF",
  overlay: true
};
var FIBO_COLORS = [LIME, "#B2B5BE", "#787B86", RED, "#9C27B0", "#E040FB", "#808000", "#311B92", "#00897B", "#FF9800"];
var MAX_LINES = 50;
var MAX_ARRAY_SIZE = 50;
var RIGHT_PAD = "\u2001".repeat(18);
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = Math.trunc(cfg.prd);
  const mintick = mintickOf(chart);
  const starts = periodStarts(bars, cfg.tf, chart);
  const newbar = starts.map((t, i) => i > 0 && t !== starts[i - 1]);
  const bi = ta.valuewhen(Series.fromArray(bars, newbar.map((v) => v ? 1 : 0)), Series.fromArray(bars, bars.map((_, i) => i)), prd - 1).toArray().map((v) => v ?? NaN);
  const len = bi.map((v, i) => isNaN(v) ? 1 : i - v + 1);
  const hb = taCore.highestbars(bars.map((b) => b.high), len);
  const lb = taCore.lowestbars(bars.map((b) => b.low), len);
  let dir = 0;
  const zigzag = [];
  resetDrawings({ line: MAX_LINES });
  const zzline = varDrawing();
  const addToZigzag = (value, bindex) => {
    zigzag.unshift(value, bindex);
    if (zigzag.length > MAX_ARRAY_SIZE)
      zigzag.length -= 2;
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const ph = hb[i] === 0 ? b.high : NaN;
    const pl = lb[i] === 0 ? b.low : NaN;
    const prevDir = dir;
    dir = truthy(ph) && isNaN(pl) ? 1 : truthy(pl) && isNaN(ph) ? -1 : dir;
    const oldzigzag = zigzag.slice();
    const dirchanged = i > 0 && dir !== prevDir;
    if (truthy(ph) || truthy(pl)) {
      const value = dir === 1 ? ph : pl;
      if (dirchanged) {
        addToZigzag(value, i);
      } else if (zigzag.length === 0) {
        addToZigzag(value, i);
      } else if (dir === 1 && gt(value, zigzag[0]) || dir === -1 && lt(value, zigzag[0])) {
        zigzag[0] = value;
        zigzag[1] = i;
      }
    }
    if (cfg.showzigzag && zigzag.length >= 4 && oldzigzag.length >= 4) {
      if (!eq(zigzag[0], oldzigzag[0]) || !eq(zigzag[1], oldzigzag[1])) {
        if (zzline.value && eq(zigzag[2], oldzigzag[2]) && eq(zigzag[3], Math.round(oldzigzag[3])))
          line.delete(zzline.value);
        zzline.value = line.new(
          Math.round(zigzag[1]),
          zigzag[0],
          Math.round(zigzag[3]),
          zigzag[2],
          "bar_index",
          "none",
          dir === 1 ? cfg.upcol : cfg.dncol,
          "solid",
          2
        );
      }
    }
    if (!cfg.showzigzag && zigzag.length >= 6) {
      if (zzline.value)
        line.delete(zzline.value);
      zzline.value = line.new(
        Math.round(zigzag[3]),
        zigzag[2],
        Math.round(zigzag[5]),
        zigzag[4],
        "bar_index",
        "none",
        dir === 1 ? cfg.upcol : cfg.dncol,
        "dotted",
        2
      );
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const outLabels = [];
  if (cfg.showfibo && zigzag.length >= 6 && n > 0) {
    const ratios = [0];
    let shownlevels = 1;
    for (const [on, r] of [[cfg.enable236, 0.236], [cfg.enable382, 0.382], [cfg.enable500, 0.5], [cfg.enable618, 0.618], [cfg.enable786, 0.786]]) {
      if (on) {
        ratios.push(r);
        shownlevels++;
      }
    }
    for (let x = 1; x <= 5; x++)
      ratios.push(x, x + 0.272, x + 0.414, x + 0.618);
    const last = n - 1;
    const seconds = nowOf(chart) / 1e3;
    const diff = zigzag[4] - zigzag[2];
    let stopit = false;
    for (let x = 0; x < ratios.length; x++) {
      if (stopit && x > shownlevels)
        break;
      const level = zigzag[2] + diff * ratios[x];
      const lineColor = cfg.colorfulfibo ? FIBO_COLORS[Math.trunc(seconds * x % 10)] : cfg.fibolinecol;
      line.new(Math.round(zigzag[5]), level, last, level, "bar_index", "right", lineColor, "solid", 1);
      const left = cfg.labelloc === "Left";
      outLabels.unshift({
        time: T(left ? Math.round(zigzag[5]) - 1 : last),
        price: level,
        text: `${left ? "" : RIGHT_PAD}${str.tostring(ratios[x], "#.###")}(${str.tostring(math.round_to_mintick(level, mintick))})`,
        color: BLUE,
        textColor: cfg.labelcol,
        style: "none"
      });
      if (dir === 1 && gt(level, zigzag[0]) || dir === -1 && lt(level, zigzag[0]))
        stopit = true;
    }
  }
  setDrawingBar(null);
  const outLines = line.all().map((l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: l.width ?? 1,
    ...l.style === "dotted" ? { style: "dotted" } : {},
    ...l.extend === "right" ? { extend: "right" } : {}
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: outLines,
    labels: outLabels
  };
}
var ZigzagMultiTimeFrameWithFibonacci = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZigzagMultiTimeFrameWithFibonacci,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
