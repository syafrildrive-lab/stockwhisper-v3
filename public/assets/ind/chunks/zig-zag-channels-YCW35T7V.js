import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zig-zag-channels.ts
import { str } from "oakscriptjs";
var defaultInputs = {
  length: 100,
  extend: true,
  showExt: true,
  showLabels: true,
  upcol: "#ff1100",
  midcol: "#ff5d00",
  dncol: "#2157f3"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 100 },
  { id: "extend", type: "bool", title: "Extend To Last Bar", defval: true },
  { id: "showExt", type: "bool", title: "Show Extremities", defval: true },
  { id: "showLabels", type: "bool", title: "Show Labels", defval: true },
  { id: "upcol", type: "color", title: "Upper Extremity Color", defval: "#ff1100", group: "Style" },
  { id: "midcol", type: "color", title: "Zig Zag Color", defval: "#ff5d00", group: "Style" },
  { id: "dncol", type: "color", title: "Lower Extremity Color", defval: "#2157f3", group: "Style" }
];
var plotConfig = [
  // offset = -length (the default length is 100); the points are already shifted
  { id: "plot0", title: "Circles", color: "#2196F3", lineWidth: 1, style: "circles", offset: -100 }
];
var metadata = {
  title: "Zig Zag Channels [LuxAlgo]",
  shortTitle: "Zig Zag Channels [LuxAlgo]",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var keptCount = (total) => total <= MAX_OBJECTS + 5 ? total : MAX_OBJECTS + (total - MAX_OBJECTS - 6) % 6;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = Math.trunc(cfg.length);
  return {
    init() {
      const upper = new WindowExtreme(false, length);
      const lower = new WindowExtreme(true, length);
      const s = {
        upper,
        lower,
        lines: [],
        labels: [],
        plot0: [],
        steps: [upper, lower],
        // os: na until the first top or bottom
        vars: { os: NaN, valtop: NaN, valbtm: NaN, btmN: NaN, topN: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.lines, s.labels, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const n = bars.length;
      const v = s.vars;
      const newLine = (x1, y1, x2, y2, color, dotted = false, extendRight = false) => {
        s.lines.push({ x1, y1, x2, y2, color, dotted, extendRight });
      };
      const spread = (first, count, from, to) => {
        let up = 0;
        let dn = 0;
        for (let k = 0; k < count; k++) {
          const point = from + k / (count - 1) * (to - from);
          const b = bars[first - k];
          up = Math.max(Math.max(b.close, b.open) - point, up);
          dn = Math.max(point - Math.min(b.close, b.open), dn);
        }
        return [up, dn];
      };
      const close = bars[i].close;
      const upper = s.upper.step(close);
      const lower = s.lower.step(close);
      const back = i >= length ? bars[i - length] : null;
      const srcBack = back ? back.close : NaN;
      const prevOs = v.os;
      v.os = gt(srcBack, upper) ? 0 : lt(srcBack, lower) ? 1 : prevOs;
      const os = v.os;
      const btm = os === 1 && !isNaN(prevOs) && prevOs !== 1;
      const top = os === 0 && !isNaN(prevOs) && prevOs !== 0;
      if (btm)
        v.btmN = i;
      if (top)
        v.topN = i;
      const len = Math.abs(v.btmN - v.topN);
      if (btm || top) {
        const price = btm ? back.low : back.high;
        const other = btm ? v.valtop : v.valbtm;
        if (btm)
          v.valbtm = price;
        else
          v.valtop = price;
        const [up, dn] = isNaN(len) ? [0, 0] : spread(i - length, len, price, other);
        const x1 = i - len - length;
        const x2 = i - length;
        newLine(x1, other, x2, price, cfg.midcol);
        if (cfg.showExt) {
          newLine(x1, other + up, x2, price + up, cfg.upcol, true);
          newLine(x1, other - dn, x2, price - dn, cfg.dncol, true);
        }
        if (cfg.showLabels) {
          s.labels.push({
            x: x2,
            y: price,
            text: str.tostring(price, "#.####"),
            textColor: btm ? cfg.dncol : cfg.upcol,
            style: btm ? "label_up" : "label_down"
          });
        }
      }
      if (i === n - 1 && cfg.extend) {
        const src = bars[i].close;
        const swingN = os === 1 ? v.btmN : v.topN;
        const x1 = swingN - length;
        const y1 = os === 1 ? v.valbtm : v.valtop;
        const count = i - swingN + length;
        const [up, dn] = isNaN(count) ? [0, 0] : spread(i, count, src, y1);
        newLine(x1, y1, i, src, cfg.midcol, false, true);
        if (cfg.showExt) {
          newLine(x1, y1 + up, i, src + up, cfg.upcol, true, true);
          newLine(x1, y1 - dn, i, src - dn, cfg.dncol, true, true);
        }
      }
      if (i >= length) {
        s.plot0.push({ index: i - length, value: btm ? back.low : top ? back.high : NaN, color: btm ? cfg.dncol : cfg.upcol });
      }
    },
    result(s, bars) {
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const lines = s.lines.slice(s.lines.length - keptCount(s.lines.length));
      const labels = s.labels.slice(s.labels.length - keptCount(s.labels.length));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.map((p) => ({ time: T(p.index), value: p.value, color: p.color })) },
        // a line with an na coordinate is not drawn
        lines: lines.filter((l) => !isNaN(l.x1) && !isNaN(l.y1) && !isNaN(l.y2)).map((l) => ({
          time1: T(l.x1),
          price1: l.y1,
          time2: T(l.x2),
          price2: l.y2,
          color: l.color,
          ...l.dotted ? { style: "dotted" } : {},
          ...l.extendRight ? { extend: "right" } : {}
        })),
        labels: labels.map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: "#00000000",
          textColor: l.textColor,
          style: l.style,
          textAlign: "left",
          size: "small"
        }))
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
var ZigZagChannels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZigZagChannels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
