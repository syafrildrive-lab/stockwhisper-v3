import {
  hasCalendar,
  securityStarts
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwap-stdev-bands-v2-mod.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  devUp1: 1.28,
  devDn1: 1.28,
  devUp2: 2.01,
  devDn2: 2.01,
  devUp3: 2.51,
  devDn3: 2.51,
  devUp4: 3.09,
  devDn4: 3.09,
  devUp5: 4.01,
  devDn5: 4.01,
  showBcol: true,
  showDv2: true,
  showDv3: true,
  showDv4: false,
  showDv5: false,
  showPrevVWAP: false,
  colorSrc: "close"
};
var inputConfig = [
  { id: "devUp1", type: "float", title: "Stdev above (1)", defval: 1.28 },
  { id: "devDn1", type: "float", title: "Stdev below (1)", defval: 1.28 },
  { id: "devUp2", type: "float", title: "Stdev above (2)", defval: 2.01 },
  { id: "devDn2", type: "float", title: "Stdev below (2)", defval: 2.01 },
  { id: "devUp3", type: "float", title: "Stdev above (3)", defval: 2.51 },
  { id: "devDn3", type: "float", title: "Stdev below (3)", defval: 2.51 },
  { id: "devUp4", type: "float", title: "Stdev above (4)", defval: 3.09 },
  { id: "devDn4", type: "float", title: "Stdev below (4)", defval: 3.09 },
  { id: "devUp5", type: "float", title: "Stdev above (5)", defval: 4.01 },
  { id: "devDn5", type: "float", title: "Stdev below (5)", defval: 4.01 },
  { id: "showBcol", type: "bool", title: "Turn Barcolor ON/OFF?", defval: true },
  { id: "showDv2", type: "bool", title: "Show second group of bands?", defval: true },
  { id: "showDv3", type: "bool", title: "Show third group of bands?", defval: true },
  { id: "showDv4", type: "bool", title: "Show fourth group of bands?", defval: false },
  { id: "showDv5", type: "bool", title: "Show fifth group of bands?", defval: false },
  { id: "showPrevVWAP", type: "bool", title: "Show previous VWAP close", defval: false },
  { id: "colorSrc", type: "source", title: "ColorSrc", defval: "close" }
];
var V1 = (hex) => String(color.new(hex, 35));
var BLACK = V1("#000000");
var GRAY = V1("#808080");
var RED = V1("#FF0000");
var GREEN = V1("#008000");
var fillOf = (c) => String(color.new(c, 90));
var BAR = { black: "#000000", white: "#FFFFFF", gray: "#808080", green: "#008000", maroon: "#800000", lime: "#00FF00", red: "#FF0000" };
var plotConfig = [
  { id: "plot0", title: "VWAP", color: BLACK, lineWidth: 1, style: "circles" },
  { id: "plot1", title: "VWAP Upper", color: GRAY, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "VWAP Lower", color: GRAY, lineWidth: 1, style: "circles" },
  { id: "plot3", title: "VWAP Upper (2)", color: RED, lineWidth: 1 },
  { id: "plot4", title: "VWAP Lower (2)", color: GREEN, lineWidth: 1 },
  { id: "plot5", title: "VWAP Upper (3)", color: RED, lineWidth: 1 },
  { id: "plot6", title: "VWAP Lower (3)", color: GREEN, lineWidth: 1 },
  { id: "plot7", title: "VWAP Upper (4)", color: RED, lineWidth: 1 },
  { id: "plot8", title: "VWAP Lower (4)", color: GREEN, lineWidth: 1 },
  { id: "plot9", title: "VWAP Upper (5)", color: RED, lineWidth: 1 },
  { id: "plot10", title: "VWAP Lower (5)", color: GREEN, lineWidth: 1 },
  { id: "plot11", title: "Previous VWAP Close", color: GREEN, lineWidth: 1, style: "circles" }
];
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot3", color: fillOf(RED), title: "Over Bought Fill 1" },
  { id: "fill1", plot1: "plot2", plot2: "plot4", color: fillOf(GREEN), title: "Over Sold Fill 1" },
  { id: "fill2", plot1: "plot3", plot2: "plot5", color: fillOf(RED), title: "Over Bought Fill 2" },
  { id: "fill3", plot1: "plot4", plot2: "plot6", color: fillOf(GREEN), title: "Over Sold Fill 2" },
  { id: "fill4", plot1: "plot5", plot2: "plot7", color: fillOf(RED), title: "Over Bought Fill 3" },
  { id: "fill5", plot1: "plot6", plot2: "plot8", color: fillOf(GREEN), title: "Over Sold Fill 3" },
  { id: "fill6", plot1: "plot7", plot2: "plot9", color: fillOf(RED), title: "Over Bought Fill 4" },
  { id: "fill7", plot1: "plot8", plot2: "plot10", color: fillOf(GREEN), title: "Over Sold Fill 4" },
  { id: "fill8", plot1: "plot0", plot2: "plot1", color: fillOf(GRAY), title: "Middle Fill Up" },
  { id: "fill9", plot1: "plot0", plot2: "plot2", color: fillOf(GRAY), title: "Middle Fill Down" }
];
var metadata = {
  title: "VWAP Stdev Bands v2 Mod",
  shortTitle: "VWAP Stdev Bands v2 Mod",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var DAY = 864e5;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const priceOf = barSource(cfg.colorSrc);
  let ms = false;
  let starts = null;
  const dayOf = (t) => Math.floor((ms ? t : t * 1e3) / DAY);
  const shown = (v) => Number.isFinite(v) ? v : NaN;
  const bands = [
    [true, cfg.devUp1],
    [true, -cfg.devDn1],
    [cfg.showDv2, cfg.devUp2],
    [cfg.showDv2, -cfg.devDn2],
    [cfg.showDv3, cfg.devUp3],
    [cfg.showDv3, -cfg.devDn3],
    [cfg.showDv4, cfg.devUp4],
    [cfg.showDv4, -cfg.devDn4],
    [cfg.showDv5, cfg.devUp5],
    [cfg.showDv5, -cfg.devDn5]
  ];
  return {
    fullRunReason: (c) => !isBarSource(cfg.colorSrc) ? "source of another study" : hasCalendar(c) ? "daily periods of the exchange calendar" : null,
    // the UTC days read the time unit of the first bar
    key: (bars) => String(bars.length > 0 && bars[0].time >= 1e12),
    init(bars, c) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      starts = hasCalendar(c) ? securityStarts(bars, "D", c) : null;
      const s = {
        myvwap: [],
        prevwap: [],
        plots: Array.from({ length: 12 }, () => []),
        barColors: [],
        steps: [],
        vars: { vwapsum: NaN, volumesum: NaN, v2sum: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.myvwap, s.prevwap, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const st = s.vars;
      const { myvwap, prevwap } = s;
      const b = bars[i];
      const hl2 = (b.high + b.low) / 2;
      const volume = b.volume ?? NaN;
      let newSession;
      if (starts)
        newSession = i > 0 && starts[i] !== starts[i - 1];
      else {
        newSession = i > 0 && dayOf(b.time) !== dayOf(bars[i - 1].time);
      }
      st.vwapsum = newSession ? hl2 * volume : st.vwapsum + hl2 * volume;
      st.volumesum = newSession ? volume : st.volumesum + volume;
      st.v2sum = newSession ? volume * hl2 * hl2 : st.v2sum + volume * hl2 * hl2;
      const v = st.vwapsum / st.volumesum;
      myvwap[i] = v;
      const d = Math.sqrt(Math.max(st.v2sum / st.volumesum - v * v, 0));
      prevwap[i] = i === 0 ? NaN : newSession ? myvwap[i - 1] : prevwap[i - 1];
      const time = b.time;
      const plots = s.plots;
      plots[0][i] = { time, value: shown(v) };
      for (let k = 0; k < bands.length; k++) {
        const [show, mult] = bands[k];
        plots[k + 1][i] = { time, value: shown(show ? v + mult * d : NaN) };
      }
      plots[11][i] = {
        time,
        value: cfg.showPrevVWAP ? shown(prevwap[i]) : NaN,
        color: b.close - prevwap[i] > 1e-10 ? GREEN : RED
      };
      if (cfg.showBcol) {
        const p = priceOf(b);
        const u1 = v + cfg.devUp1 * d;
        const d1 = v - cfg.devDn1 * d;
        const u2 = v + cfg.devUp2 * d;
        const u3 = v + cfg.devUp3 * d;
        const d2 = v - cfg.devDn2 * d;
        const d3 = v - cfg.devDn3 * d;
        const u4 = v + cfg.devDn4 * d;
        const d4 = v - cfg.devDn4 * d;
        const between = (lo, hi) => gt(p, lo) && lt(p, hi);
        let c = null;
        if (between(d1, v))
          c = BAR.black;
        if (between(v, u2))
          c = BAR.white;
        if (between(d2, d1))
          c = BAR.gray;
        if (between(u1, u2))
          c = BAR.gray;
        if (between(d3, d2))
          c = BAR.green;
        if (between(u2, u3))
          c = BAR.maroon;
        if (between(d4, d3))
          c = BAR.lime;
        if (between(u3, u4))
          c = BAR.red;
        if (c !== null)
          s.barColors.push({ time, color: c });
      }
    },
    result(s) {
      const p = s.plots.map((x) => x.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0],
          plot1: p[1],
          plot2: p[2],
          plot3: p[3],
          plot4: p[4],
          plot5: p[5],
          plot6: p[6],
          plot7: p[7],
          plot8: p[8],
          plot9: p[9],
          plot10: p[10],
          plot11: p[11]
        },
        fills: fillConfig.map((f) => ({ plot1: f.plot1, plot2: f.plot2, options: { color: f.color, title: f.title } })),
        barColors: s.barColors.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var VwapStdevBandsV2Mod = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  VwapStdevBandsV2Mod,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
