import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rci-3lines.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  shortLen: 9,
  midLen: 36,
  longLen: 52,
  src: "close",
  upperBand: 80,
  lowerBand: -80
};
var inputConfig = [
  { id: "shortLen", type: "int", title: "short interval", defval: 9 },
  { id: "midLen", type: "int", title: "middle interval", defval: 36 },
  { id: "longLen", type: "int", title: "long interval", defval: 52 },
  { id: "src", type: "source", title: "source", defval: "close" },
  { id: "upperBand", type: "int", title: "High line[%]", defval: 80 },
  { id: "lowerBand", type: "int", title: "Low line[%]", defval: -80 }
];
var plotConfig = [
  { id: "plot0", title: "RCI short", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "RCI middle", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "RCI long", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "RCI3lines",
  shortTitle: "RCI3lines",
  overlay: false
};
var RciStep = class {
  len;
  ring;
  last = NaN;
  pending = null;
  constructor(length) {
    const t = Math.trunc(length);
    if (t <= 0)
      throw new Error(`Error on bar 0: Invalid value of the 'length' argument (${Number.isInteger(t) ? t.toFixed(1) : String(t)}) in the 'rci' function. It must be > 0.`);
    this.len = Math.floor(length);
    this.ring = new Array(this.len + 1).fill(0);
  }
  step(i, v) {
    const len = this.len;
    if (Number.isNaN(v)) {
      const r2 = i > 0 ? this.last : NaN;
      this.pending = { slot: -1, value: v, result: r2 };
      return r2;
    }
    const slot = i % (len + 1);
    const at = (k) => k === slot ? v : this.ring[k];
    const r = this.calc(i, at);
    this.pending = { slot, value: v, result: r };
    return r;
  }
  calc(i, at) {
    const len = this.len;
    if (i < len)
      return NaN;
    const values = Array.from({ length: len }, (_, j) => at((i - j) % (len + 1)));
    const order = values.map((_, j) => j).sort((a, b) => values[a] - values[b]);
    const ranks = new Array(len);
    for (let g = 0; g < len; ) {
      const anchor = values[order[g]];
      let end = g + 1;
      while (end < len && values[order[end]] - anchor < 1e-10)
        end++;
      const avgRank = len - 1 - (g + g + (end - g) - 1) / 2;
      for (let k = g; k < end; k++)
        ranks[order[k]] = avgRank;
      g = end;
    }
    let sumX = 0;
    let sumY = 0;
    let sumX2 = 0;
    let sumY2 = 0;
    for (let k = 0; k < len; k++) {
      const y = ranks[k];
      sumX += k;
      sumY += y;
      sumX2 += k * k;
      sumY2 += y * y;
    }
    const meanX = sumX / len;
    const meanY = sumY / len;
    const varX = sumX2 / len - meanX * meanX;
    const varY = sumY2 / len - meanY * meanY;
    if (!(varX > 0) || !(varY > 0))
      return NaN;
    let cov = 0;
    for (let k = 0; k < len; k++)
      cov += (k - meanX) * (ranks[k] - meanY);
    cov /= len;
    return 100 * cov / (Math.sqrt(varX) * Math.sqrt(varY));
  }
  commit() {
    const p = this.pending;
    if (p) {
      if (p.slot >= 0)
        this.ring[p.slot] = p.value;
      this.last = p.result;
    }
    this.pending = null;
  }
};
var COLORS = [color.red, color.blue, color.green];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rci = [cfg.shortLen, cfg.midLen, cfg.longLen].map((len) => new RciStep(len));
      const s = { rci, lines: [[], [], []], steps: rci, vars: {}, lists: [], series: [] };
      s.series = s.lines;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      s.rci.forEach((m, k) => {
        s.lines[k][i] = { time: b.time, value: m.step(i, v), color: COLORS[k] };
      });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.lines[0].slice(), plot1: s.lines[1].slice(), plot2: s.lines[2].slice() },
        // hline(upperband / lowerband, color = color.gray, linestyle = hline.style_dashed) (untitled)
        hlines: [
          { value: cfg.upperBand, options: { title: "Level", color: color.gray, linestyle: "dashed", linewidth: 1 } },
          { value: cfg.lowerBand, options: { title: "Level", color: color.gray, linestyle: "dashed", linewidth: 1 } }
        ]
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
var RCI3Lines = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RCI3Lines,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
