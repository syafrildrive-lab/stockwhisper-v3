import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-rope.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 14,
  multi: 1.5,
  rngTog: true,
  atrTog: false,
  upCol: "#3daa45",
  downCol: "#ff033e",
  flatCol: "#004d92",
  rngCol: "#004d9233"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "len", type: "int", title: "ATR Len", defval: 14 },
  { id: "multi", type: "float", title: "Multi", defval: 1.5, min: 0, step: 0.25 },
  { id: "rngTog", type: "bool", title: "Consolidation Ranges", defval: true },
  { id: "atrTog", type: "bool", title: "ATR Channel", defval: false },
  { id: "upCol", type: "color", title: "Up Color", defval: "#3daa45" },
  { id: "downCol", type: "color", title: "Down Color", defval: "#ff033e" },
  { id: "flatCol", type: "color", title: "Flat Color", defval: "#004d92" },
  { id: "rngCol", type: "color", title: "Range Color", defval: "#004d9233" }
];
var plotConfig = [
  { id: "plot0", title: "Rope", color: "#004d92", lineWidth: 3 },
  { id: "plot1", title: "Upper", color: "#004d92", lineWidth: 1, visible: "atrTog" },
  { id: "plot2", title: "Lower", color: "#004d92", lineWidth: 1, visible: "atrTog" },
  { id: "plot3", title: "Range High 1", color: "#004d92", lineWidth: 1, style: "linebr", visible: "rngTog" },
  { id: "plot4", title: "Range Low 1", color: "#004d92", lineWidth: 1, style: "linebr", visible: "rngTog" },
  { id: "plot5", title: "Range High 2", color: "#004d92", lineWidth: 1, style: "linebr", visible: "rngTog" },
  { id: "plot6", title: "Range Low 2", color: "#004d92", lineWidth: 1, style: "linebr", visible: "rngTog" }
];
var metadata = {
  title: "ATR Rope",
  shortTitle: "ATR Rope",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const nz = (v) => isNaN(v) ? 0 : v;
  const value = barSource(cfg.src);
  const col = (d) => d > 0 ? cfg.upCol : d < 0 ? cfg.downCol : cfg.flatCol;
  const rngLine = String(color.new(cfg.rngCol, 0));
  const fillCol = cfg.rngTog ? cfg.rngCol : "transparent";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.len);
      const s = {
        atr,
        src: [],
        rope: [],
        dir: [],
        plots: Array.from({ length: 7 }, () => []),
        steps: [atr],
        vars: { rope: NaN, dir: 0, cHi: NaN, cLo: NaN, hSum: 0, lSum: 0, cCount: 0, ff: true },
        lists: [],
        series: []
      };
      s.series = [s.src, s.rope, s.dir, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const src = nz(value(b) ?? NaN);
      s.src[i] = src;
      const atr = (s.atr.step(b.high, b.low, b.close) ?? NaN) * cfg.multi;
      if (i === 0)
        v.rope = src;
      const move = src - v.rope;
      v.rope += Math.max(Math.abs(move) - nz(atr), 0) * Math.sign(move);
      const rope = v.rope;
      s.rope[i] = rope;
      const upper = rope + atr;
      const lower = rope - atr;
      const prevRope = i > 0 ? s.rope[i - 1] : NaN;
      v.dir = gt(rope, prevRope) ? 1 : lt(rope, prevRope) ? -1 : v.dir;
      if (i > 0) {
        const crossUp = src > rope && s.src[i - 1] < s.rope[i - 1];
        const crossDown = src < rope && s.src[i - 1] > s.rope[i - 1];
        if (crossUp || crossDown)
          v.dir = 0;
      }
      s.dir[i] = v.dir;
      if (v.dir === 0) {
        if (i > 0 && s.dir[i - 1] !== 0) {
          v.hSum = 0;
          v.lSum = 0;
          v.cCount = 0;
          v.ff = !v.ff;
        }
        v.hSum += upper;
        v.lSum += lower;
        v.cCount += 1;
        v.cHi = v.hSum / v.cCount;
        v.cLo = v.lSum / v.cCount;
      }
      const c = col(v.dir);
      const p = s.plots;
      p[0][i] = { time, value: rope, color: c };
      p[1][i] = { time, value: upper, color: c };
      p[2][i] = { time, value: lower, color: c };
      p[3][i] = { time, value: v.ff ? NaN : v.cHi, color: rngLine };
      p[4][i] = { time, value: v.ff ? NaN : v.cLo, color: rngLine };
      p[5][i] = { time, value: v.ff ? v.cHi : NaN, color: rngLine };
      p[6][i] = { time, value: v.ff ? v.cLo : NaN, color: rngLine };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        // fill(h1, l1, rng_col); fill(h2, l2, rng_col) (display = rng_tog ? display.all : display.none)
        fills: [
          { plot1: "plot3", plot2: "plot4", colors: new Array(n).fill(fillCol) },
          { plot1: "plot5", plot2: "plot6", colors: new Array(n).fill(fillCol) }
        ],
        markers: []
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
var ATRRope = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ATRRope,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
