import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rs-support-resistance.ts
var defaultInputs = {
  useAltSeries: false,
  altSrc: "close",
  window1: 8,
  window2: 21,
  tradeZonePct: 25
};
var inputConfig = [
  { id: "useAltSeries", type: "bool", title: "Use alternative source?", defval: false },
  { id: "altSrc", type: "source", title: "Alternative source:", defval: "close" },
  { id: "window1", type: "int", title: "lookback window 1:", defval: 8 },
  { id: "window2", type: "int", title: "lookback window 2:", defval: 21 },
  { id: "tradeZonePct", type: "float", title: "Percent of the diff to use for trade zone", defval: 25 }
];
var plotConfig = [
  { id: "plot0", title: "STR", color: "#311B92", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "STS", color: "#311B92", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "LTR", color: "rgba(33,150,243,0.3)", lineWidth: 4, style: "linebr" },
  { id: "plot3", title: "LTS", color: "rgba(33,150,243,0.3)", lineWidth: 4, style: "linebr" },
  { id: "plot4", title: "L", color: "#FF5252", lineWidth: 1, style: "linebr" },
  { id: "plot5", title: "L", color: "#00E676", lineWidth: 1, style: "linebr" },
  { id: "ltResistMarker", title: ".R", color: "#2962FF", lineWidth: 4, style: "circles" },
  { id: "ltSupportMarker", title: ".S", color: "#2962FF", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "[RS] Support and Resistance V0",
  shortTitle: "RS S/R",
  overlay: true
};
var EPS = 1e-10;
function lastExtreme(src, i, len, isHigh, last) {
  if (i >= len - 1) {
    let ext = NaN;
    for (let j = i - len + 1; j <= i; j++) {
      const v2 = src[j];
      if (Number.isNaN(v2))
        continue;
      if (Number.isNaN(ext) || (isHigh ? v2 > ext : v2 < ext))
        ext = v2;
    }
    const v = src[i];
    if (!Number.isNaN(v) && !Number.isNaN(ext) && (isHigh ? ext - v <= EPS : v - ext <= EPS))
      return v;
  }
  return last;
}
function changed(x, i) {
  if (i === 0)
    return false;
  const a = x[i];
  const b = x[i - 1];
  if (Number.isNaN(a) || Number.isNaN(b))
    return false;
  return Math.abs(a - b) > EPS;
}
var fixnan = (v, last) => Number.isNaN(v) ? last : v;
function study(inputs) {
  const { useAltSeries, altSrc, window1, window2, tradeZonePct } = { ...defaultInputs, ...inputs };
  const alt = barSource(altSrc);
  const pct = 0.01 * tradeZonePct;
  return {
    fullRunReason: () => !useAltSeries || isBarSource(altSrc) ? null : "source of another study",
    copyVars: (v) => ({ last: v.last.slice(), fixed: v.fixed.slice() }),
    init() {
      const s = {
        h: [],
        l: [],
        tops: [[], [], [], []],
        fixedLong: [[], []],
        resistLimit: [],
        suportLimit: [],
        plots: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: { last: [NaN, NaN, NaN, NaN], fixed: [NaN, NaN, NaN, NaN] },
        lists: [],
        series: []
      };
      s.series = [s.h, s.l, ...s.tops, ...s.fixedLong, s.resistLimit, s.suportLimit, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const { last, fixed } = s.vars;
      const a = useAltSeries ? alt(b) : NaN;
      s.h[i] = useAltSeries ? a : b.high;
      s.l[i] = useAltSeries ? a : b.low;
      const tops = s.tops;
      last[0] = lastExtreme(s.h, i, window1, true, last[0]);
      last[1] = lastExtreme(s.l, i, window1, false, last[1]);
      last[2] = lastExtreme(s.h, i, window2, true, last[2]);
      last[3] = lastExtreme(s.l, i, window2, false, last[3]);
      for (let k = 0; k < 4; k++)
        tops[k][i] = last[k];
      const shortTermResist = changed(tops[0], i) ? NaN : last[0];
      const shortTermSuport = changed(tops[1], i) ? NaN : last[1];
      const longTermResist = changed(tops[2], i) ? NaN : last[2];
      const longTermSuport = changed(tops[3], i) ? NaN : last[3];
      fixed[0] = fixnan(longTermResist, fixed[0]);
      fixed[1] = fixnan(longTermSuport, fixed[1]);
      s.fixedLong[0][i] = fixed[0];
      s.fixedLong[1][i] = fixed[1];
      const longTermResistMarker = changed(s.fixedLong[0], i) ? longTermResist : NaN;
      const longTermSuportMarker = changed(s.fixedLong[1], i) ? longTermSuport : NaN;
      fixed[2] = fixnan(shortTermResist, fixed[2]);
      fixed[3] = fixnan(shortTermSuport, fixed[3]);
      const diff = fixed[2] - fixed[3];
      let resistLimit = NaN;
      let suportLimit = NaN;
      if (!Number.isNaN(shortTermResist)) {
        const prev = i > 0 ? s.resistLimit[i - 1] : NaN;
        resistLimit = !Number.isNaN(prev) ? prev : shortTermResist - diff * pct;
      }
      if (!Number.isNaN(shortTermSuport)) {
        const prev = i > 0 ? s.suportLimit[i - 1] : NaN;
        suportLimit = !Number.isNaN(prev) ? prev : shortTermSuport + diff * pct;
      }
      s.resistLimit[i] = resistLimit;
      s.suportLimit[i] = suportLimit;
      const p = s.plots;
      p[0][i] = { time, value: shortTermResist };
      p[1][i] = { time, value: shortTermSuport };
      p[2][i] = { time, value: longTermResist };
      p[3][i] = { time, value: longTermSuport };
      p[4][i] = { time, value: resistLimit };
      p[5][i] = { time, value: suportLimit };
      p[6][i] = { time, value: longTermResistMarker };
      p[7][i] = { time, value: longTermSuportMarker };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": p[0].slice(),
          "plot1": p[1].slice(),
          "plot2": p[2].slice(),
          "plot3": p[3].slice(),
          "plot4": p[4].slice(),
          "plot5": p[5].slice(),
          "ltResistMarker": p[6].slice(),
          "ltSupportMarker": p[7].slice()
        },
        fills: [
          { plot1: "plot0", plot2: "plot2", options: { color: "rgba(255,152,0,0.2)", title: "Resistance" } },
          { plot1: "plot1", plot2: "plot3", options: { color: "rgba(128,128,0,0.2)", title: "Support" } }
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
var RSSupportResistance = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RSSupportResistance,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
