import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-structure-trailing-stop.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  incr: 100,
  resetOn: "CHoCH",
  showMS: true,
  bullCss: "#00897B",
  // Pine v5 color.teal (0xFF00897B)
  bearCss: "#FF5252",
  // Pine v5 color.red (0xFFFF5252)
  retCss: "#ff5d00",
  areaTransp: 80
};
var inputConfig = [
  { id: "length", type: "int", title: "Pivot Lookback", defval: 14, min: 1 },
  { id: "incr", type: "float", title: "Increment Factor %", defval: 100, min: 0 },
  { id: "resetOn", type: "string", title: "Reset Stop On", defval: "CHoCH", options: ["CHoCH", "All"] },
  { id: "showMS", type: "bool", title: "Show Structures", defval: true },
  { id: "bullCss", type: "color", title: "Bullish MS", defval: "#00897B" },
  { id: "bearCss", type: "color", title: "Bearish MS", defval: "#FF5252" },
  { id: "retCss", type: "color", title: "Retracement", defval: "#ff5d00" },
  { id: "areaTransp", type: "int", title: "Area Transparency", defval: 80, min: 0, max: 100 }
];
var plotConfig = [
  { id: "ts", title: "Trailing Stop", color: "#00897B", lineWidth: 1 },
  { id: "closeLine", title: "Close", color: "#00000000", lineWidth: 0 }
];
var metadata = {
  title: "Market Structure Trailing Stop",
  shortTitle: "MSTS",
  overlay: true
};
var MAX_LINES = 500;
var withTransp = (c, transp) => color.new(c, transp);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = cfg.length;
  return {
    init() {
      const s = {
        ph: new PivotStep(length, length, true),
        pl: new PivotStep(length, length, false),
        tsPlot: [],
        closePlot: [],
        fillColors: [],
        lines: [],
        steps: [],
        // Pine `var` state
        vars: {
          ph_y: NaN,
          ph_x: NaN,
          pl_y: NaN,
          pl_x: NaN,
          top: NaN,
          btm: NaN,
          ph_cross: false,
          pl_cross: false,
          max: NaN,
          min: NaN,
          ts: NaN,
          os: 0
        },
        lists: [],
        series: []
      };
      s.steps = [s.ph, s.pl];
      s.lists = [s.lines];
      s.series = [s.tsPlot, s.closePlot, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const close = bars[i].close;
      let ms = 0;
      const ph = s.ph.step(i, bars[i].high);
      const pl = s.pl.step(i, bars[i].low);
      if (ph != null && !isNaN(ph) && ph !== 0) {
        v.ph_y = ph;
        v.ph_x = i - length;
        v.ph_cross = false;
      }
      if (pl != null && !isNaN(pl) && pl !== 0) {
        v.pl_y = pl;
        v.pl_x = i - length;
        v.pl_cross = false;
      }
      if (close > v.ph_y && !v.ph_cross) {
        ms = cfg.resetOn === "CHoCH" ? v.os === -1 ? 1 : 0 : 1;
        v.ph_cross = true;
        if (cfg.showMS) {
          s.lines.push({
            time1: bars[v.ph_x].time,
            price1: v.ph_y,
            time2: bars[i].time,
            price2: v.ph_y,
            color: cfg.bullCss,
            width: 1,
            style: v.os === -1 ? "dashed" : "dotted"
          });
        }
        v.os = 1;
        let btm = bars[i].low;
        for (let k = 0; k <= i - v.ph_x - 1; k++)
          btm = Math.min(bars[i - k].low, btm);
        v.btm = btm;
      }
      if (close < v.pl_y && !v.pl_cross) {
        ms = cfg.resetOn === "CHoCH" ? v.os === 1 ? -1 : 0 : -1;
        v.pl_cross = true;
        if (cfg.showMS) {
          s.lines.push({
            time1: bars[v.pl_x].time,
            price1: v.pl_y,
            time2: bars[i].time,
            price2: v.pl_y,
            color: cfg.bearCss,
            width: 1,
            style: v.os === 1 ? "dashed" : "dotted"
          });
        }
        v.os = -1;
        let top = bars[i].high;
        for (let k = 0; k <= i - v.pl_x - 1; k++)
          top = Math.max(bars[i - k].high, top);
        v.top = top;
      }
      const prevMax = v.max;
      const prevMin = v.min;
      if (ms === 1) {
        v.max = close;
      } else if (ms === -1) {
        v.min = close;
      } else {
        v.max = isNaN(v.max) ? NaN : Math.max(close, v.max);
        v.min = isNaN(v.min) ? NaN : Math.min(close, v.min);
      }
      v.ts = ms === 1 ? v.btm : ms === -1 ? v.top : v.os === 1 ? v.ts + (v.max - prevMax) * cfg.incr / 100 : v.ts + (v.min - prevMin) * cfg.incr / 100;
      const ts = v.ts;
      const os = v.os;
      const css = ms !== 0 ? null : os === 1 ? cfg.bullCss : cfg.bearCss;
      const time = bars[i].time;
      s.tsPlot[i] = { time, value: ts, color: css ?? "transparent" };
      s.closePlot[i] = { time, value: close };
      const cssArea = (close - ts) * os < 0 ? cfg.retCss : css;
      s.fillColors[i] = withTransp(cssArea ?? "#000000", cfg.areaTransp);
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          ts: s.tsPlot.slice(),
          closeLine: s.closePlot.slice()
        },
        fills: [{ plot1: "closeLine", plot2: "ts", options: { color: withTransp(cfg.bullCss, cfg.areaTransp) }, colors: s.fillColors.slice() }],
        lines: s.lines.slice(-MAX_LINES)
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
var MarketStructureTrailingStop = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MarketStructureTrailingStop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
