import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-multi-length.ts
import {
  str,
  color
} from "oakscriptjs";
var defaultInputs = {
  max: 20,
  min: 10,
  overbought: 70,
  oversold: 30,
  src: "close",
  rsiAvgDnCss: "#ff5d00",
  rsiAvgUpCss: "#2157f3",
  upperCss: "#0cb51a",
  lowerCss: "#ff1100",
  // color.new(#0cb51a, 70) / color.new(#ff1100, 70) as input defaults: alpha 0.3 (byte 77)
  obArea: "rgba(12, 181, 26, 0.3)",
  osArea: "rgba(255, 17, 0, 0.3)"
};
var inputConfig = [
  { id: "max", type: "int", title: "Maximum Length", defval: 20 },
  { id: "min", type: "int", title: "Minimum Length", defval: 10 },
  { id: "overbought", type: "float", title: "overbought", defval: 70, step: 10 },
  { id: "oversold", type: "float", title: "oversold", defval: 30, step: 10 },
  { id: "src", type: "source", title: "src", defval: "close" },
  { id: "rsiAvgDnCss", type: "color", title: "Average RSI Gradient", defval: "#ff5d00", group: "Style", inline: "inline1" },
  { id: "rsiAvgUpCss", type: "color", title: "", defval: "#2157f3", group: "Style", inline: "inline1" },
  { id: "upperCss", type: "color", title: "Upper Level", defval: "#0cb51a", group: "Style" },
  { id: "lowerCss", type: "color", title: "Lower Level", defval: "#ff1100", group: "Style" },
  { id: "obArea", type: "color", title: "Overbought Area", defval: "rgba(12, 181, 26, 0.3)", group: "Style" },
  { id: "osArea", type: "color", title: "Oversold Area", defval: "rgba(255, 17, 0, 0.3)", group: "Style" }
];
var plotConfig = [
  { id: "plot0", title: "Average Multi Length RSI", color: "#2157f3", lineWidth: 1 },
  { id: "plot1", title: "Upper Channel", color: "#0cb51a", lineWidth: 1 },
  { id: "plot2", title: "Lower Channel", color: "#ff1100", lineWidth: 1 },
  { id: "plot3", title: "Overbought Area", color: "transparent", lineWidth: 1 },
  { id: "plot4", title: "Oversold Area", color: "transparent", lineWidth: 1 },
  { id: "plot5", title: "Upper", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Lower", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "RSI Multi Length [LuxAlgo]",
  shortTitle: "RSI Multi Length [LuxAlgo]",
  overlay: false
};
var GRAY = "#787B86";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const maxLen = Math.trunc(cfg.max);
  const minLen = Math.trunc(cfg.min);
  const N = maxLen - minLen + 1;
  const value = barSource(cfg.src);
  const nz = (v, r = 0) => isNaN(v) ? r : v;
  const lengths = [];
  for (let l = minLen; minLen <= maxLen ? l <= maxLen : l >= maxLen; l += minLen <= maxLen ? 1 : -1)
    lengths.push(l);
  const overColor = String(color.new(cfg.obArea, 100));
  const underColor = String(color.new(cfg.osArea, 100));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    copyVars: (v) => ({ num: v.num.slice(), den: v.den.slice() }),
    init() {
      if (N < 0)
        throw new Error(`Invalid value of the 'size' argument (${N}) in the 'array.new_float' function. It must be >= 0.`);
      const s = {
        src: [],
        buyMa: [],
        sellMa: [],
        overbuy: [],
        oversell: [],
        plots: Array.from({ length: 7 }, () => []),
        fillColors: [],
        steps: [],
        vars: { num: new Array(N).fill(0), den: new Array(N).fill(0) },
        lists: [],
        series: []
      };
      s.series = [s.src, s.buyMa, s.sellMa, s.overbuy, s.oversell, ...s.plots, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const { num, den } = s.vars;
      const src = s.src;
      src[i] = value(b);
      const diff = nz(i > 0 ? src[i] - src[i - 1] : NaN);
      let k = 0;
      let overbuy = 0;
      let oversell = 0;
      let avg = 0;
      for (const l of lengths) {
        if (k >= N)
          throw new Error(`Index ${k} is out of bounds, array size is ${N}`);
        const alpha = 1 / l;
        const numRma = alpha * diff + (1 - alpha) * num[k];
        const denRma = alpha * Math.abs(diff) + (1 - alpha) * den[k];
        const rsi = 50 * numRma / denRma + 50;
        avg += rsi;
        overbuy = rsi - cfg.overbought > 1e-10 ? overbuy + 1 : overbuy;
        oversell = cfg.oversold - rsi > 1e-10 ? oversell + 1 : oversell;
        num[k] = numRma;
        den[k] = denRma;
        k += 1;
      }
      const a = avg / N;
      s.overbuy[i] = overbuy;
      s.oversell[i] = oversell;
      const pb = i > 0 ? s.buyMa[i - 1] : NaN;
      const ps = i > 0 ? s.sellMa[i - 1] : NaN;
      const buyMa = nz(pb + overbuy / N * (a - pb), a);
      const sellMa = nz(ps + oversell / N * (a - ps), a);
      s.buyMa[i] = buyMa;
      s.sellMa[i] = sellMa;
      const css = color.from_gradient(a, sellMa, buyMa, cfg.rsiAvgDnCss, cfg.rsiAvgUpCss);
      const p = s.plots;
      p[0][i] = { time, value: a, color: css == null ? "transparent" : String(css) };
      p[1][i] = { time, value: buyMa, color: cfg.upperCss };
      p[2][i] = { time, value: sellMa, color: cfg.lowerCss };
      p[3][i] = { time, value: overbuy / N * 100, color: overColor };
      p[4][i] = { time, value: 100 - oversell / N * 100, color: underColor };
      p[5][i] = { time, value: 100, color: "transparent" };
      p[6][i] = { time, value: 0, color: "transparent" };
      s.fillColors[i] = String(color.new(css, 90));
    },
    result(s, bars) {
      const n = bars.length;
      const tables = [];
      if (n > 0) {
        const last = n - 1;
        tables.push({
          position: "top_right",
          columns: 2,
          rows: 2,
          cells: [
            { column: 0, row: 0, text: "Overbought", textColor: GRAY, bgColor: "transparent", textSize: "auto" },
            { column: 1, row: 0, text: "Oversold", textColor: GRAY, bgColor: "transparent", textSize: "auto" },
            {
              column: 0,
              row: 1,
              text: str.tostring(s.overbuy[last] / N * 100, "#.##") + " %",
              textColor: "#26a69a",
              bgColor: String(color.new("#26a69a", 80)),
              textSize: "auto"
            },
            {
              column: 1,
              row: 1,
              text: str.tostring(s.oversell[last] / N * 100, "#.##") + " %",
              textColor: "#ef5350",
              bgColor: String(color.new("#ef5350", 80)),
              textSize: "auto"
            }
          ]
        });
      }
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
        hlines: [{ value: 50, options: { title: "Level", color: String(color.new(GRAY, 50)), linestyle: "dashed" } }],
        fills: [
          // fill(per_over, lower, ob_area)
          { plot1: "plot3", plot2: "plot6", options: { title: "Plots Background", color: cfg.obArea } },
          // fill(upper, per_under, os_area)
          { plot1: "plot5", plot2: "plot4", options: { title: "Plots Background", color: cfg.osArea } },
          // fill(up, dn, color.new(css, 90))
          { plot1: "plot1", plot2: "plot2", options: { title: "Plots Background" }, colors: s.fillColors.slice() }
        ],
        tables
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
var RSIMultiLength = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RSIMultiLength,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
