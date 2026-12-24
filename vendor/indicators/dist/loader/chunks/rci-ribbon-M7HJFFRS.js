import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/rci-ribbon.ts
var defaultInputs = {
  source: "close",
  shortLength: 10,
  middleLength: 30,
  longLength: 50
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "shortLength", type: "int", title: "Short RCI Length", defval: 10, min: 1 },
  { id: "middleLength", type: "int", title: "Middle RCI Length", defval: 30, min: 1 },
  { id: "longLength", type: "int", title: "Long RCI Length", defval: 50, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Short RCI", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Middle RCI", color: "#F23645", lineWidth: 1 },
  { id: "plot2", title: "Long RCI", color: "#4CAF50", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_mid", price: 0, color: "#787B86", linestyle: "dashed", title: "Middle band" },
  { id: "hline_upper", price: 80, color: "#787B86", linestyle: "dashed", title: "Upper band" },
  { id: "hline_lower", price: -80, color: "#787B86", linestyle: "dashed", title: "Lower band" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_upper", plot2: "hline_lower", color: "#2962FF1A" }
];
var metadata = {
  title: "RCI Ribbon",
  shortTitle: "RCI Ribbon",
  overlay: false
};
var RciStep = class {
  len;
  ring;
  prev = NaN;
  pending = null;
  constructor(length) {
    this.len = Math.floor(length);
    this.ring = new Array(this.len + 1).fill(0);
  }
  step(i, v) {
    const len = this.len;
    if (Number.isNaN(v)) {
      const r = i > 0 ? this.prev : NaN;
      this.pending = { slot: -1, value: v, result: r };
      return r;
    }
    const slot = i % (len + 1);
    const at = (k) => k === slot ? v : this.ring[k];
    let result;
    if (i < len) {
      result = NaN;
    } else {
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
      if (!(varX > 0) || !(varY > 0)) {
        result = NaN;
      } else {
        let cov = 0;
        for (let k = 0; k < len; k++)
          cov += (k - meanX) * (ranks[k] - meanY);
        cov /= len;
        result = 100 * cov / (Math.sqrt(varX) * Math.sqrt(varY));
      }
    }
    this.pending = { slot, value: v, result };
    return result;
  }
  commit() {
    if (!this.pending)
      return;
    if (this.pending.slot >= 0)
      this.ring[this.pending.slot] = this.pending.value;
    this.prev = this.pending.result;
    this.pending = null;
  }
};
function study(inputs) {
  const { source, shortLength, middleLength, longLength } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      const rcis = [shortLength, middleLength, longLength].map((l) => new RciStep(l));
      const s = { rcis, plots: [[], [], []], steps: rcis, vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      s.rcis.forEach((r, k) => {
        s.plots[k][i] = { time: b.time, value: r.step(i, v) ?? NaN };
      });
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plots[0].slice(),
          "plot1": s.plots[1].slice(),
          "plot2": s.plots[2].slice()
        }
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
var RCIRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  RCIRibbon,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
