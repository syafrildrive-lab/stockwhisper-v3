import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-multi-levels.ts
import { taStep, color } from "oakscriptjs";
var LEVELS = [10, 15, 22, 30, 38, 42, 50, 58, 62, 70, 78, 85, 90];
var LP_COLOR = "rgba(46, 16, 215, 0.51)";
var MP_COLOR = "#ffc13c52";
var HP_COLOR = "rgba(16, 215, 212, 0.29)";
var HLINE_COLOR = "#787B86";
var defaultInputs = {
  showShort: true,
  lenShort: 7,
  colorShort: color.red,
  showMid: true,
  lenMid: 14,
  colorMid: color.orange,
  showLong: true,
  lenLong: 42,
  colorLong: color.green,
  showLP: true,
  colorLP: LP_COLOR,
  showMP: true,
  colorMP: MP_COLOR,
  showHP: true,
  colorHP: HP_COLOR,
  showLvl1: true,
  lvl1: 10,
  showLvl2: true,
  lvl2: 15,
  showLvl3: true,
  lvl3: 22,
  showLvl4: true,
  lvl4: 30,
  showLvl5: true,
  lvl5: 38,
  showLvl6: true,
  lvl6: 42,
  showLvl7: true,
  lvl7: 50,
  showLvl8: true,
  lvl8: 58,
  showLvl9: true,
  lvl9: 62,
  showLvl10: true,
  lvl10: 70,
  showLvl11: true,
  lvl11: 78,
  showLvl12: true,
  lvl12: 85,
  showLvl13: true,
  lvl13: 90
};
var inputConfig = [
  { id: "showShort", type: "bool", title: "Short RSI", defval: true },
  { id: "lenShort", type: "int", title: "Short RSI Length", defval: 7 },
  { id: "colorShort", type: "color", title: "Short RSI Color", defval: color.red },
  { id: "showMid", type: "bool", title: "Mid RSI", defval: true },
  { id: "lenMid", type: "int", title: "Mid RSI Length", defval: 14 },
  { id: "colorMid", type: "color", title: "Mid RSI Color", defval: color.orange },
  { id: "showLong", type: "bool", title: "Long RSI", defval: true },
  { id: "lenLong", type: "int", title: "Long RSI Length", defval: 42 },
  { id: "colorLong", type: "color", title: "Long RSI Color", defval: color.green },
  { id: "showLP", type: "bool", title: "Low Potential Zone", defval: true },
  { id: "colorLP", type: "color", title: "Low Potential Zone Color", defval: LP_COLOR },
  { id: "showMP", type: "bool", title: "Mid Potential Zone", defval: true },
  { id: "colorMP", type: "color", title: "Mid Potential Zone Color", defval: MP_COLOR },
  { id: "showHP", type: "bool", title: "High Potential Zone", defval: true },
  { id: "colorHP", type: "color", title: "High Potential Zone Color", defval: HP_COLOR },
  ...LEVELS.flatMap((v, k) => [
    { id: `showLvl${k + 1}`, type: "bool", title: `Level ${k + 1}`, defval: true },
    { id: `lvl${k + 1}`, type: "int", title: `Level ${k + 1} Value`, defval: v }
  ])
];
var plotConfig = [
  { id: "plot0", title: "Short RSI", color: color.red, lineWidth: 2 },
  { id: "plot1", title: "Middle RSI", color: color.orange, lineWidth: 2 },
  { id: "plot2", title: "Long RSI", color: color.green, lineWidth: 2 }
];
var hlineConfig = LEVELS.map((v, k) => ({
  id: `hline_lvl${k + 1}`,
  price: v,
  title: `Level ${k + 1}`,
  color: k === 6 ? color.red : HLINE_COLOR,
  linestyle: "dashed"
}));
var FILLS = [
  [5, 6, "LP"],
  [8, 9, "LP"],
  [3, 4, "MP"],
  [10, 11, "MP"],
  [2, 3, "HP"],
  [11, 12, "HP"]
];
var ZONE_TITLE = { LP: "Low Potential", MP: "Mid Potential", HP: "High Potential" };
var ZONE_DEFAULT = { LP: LP_COLOR, MP: MP_COLOR, HP: HP_COLOR };
var fillConfig = FILLS.map(([a, b, z], k) => ({
  id: `fill_${k}`,
  plot1: `hline_lvl${a}`,
  plot2: `hline_lvl${b}`,
  color: ZONE_DEFAULT[z],
  title: ZONE_TITLE[z]
}));
var metadata = {
  title: "RSI Multi Levels kiawosch [TradingFinder]  7-14-42 Consolidation",
  shortTitle: "Multi RSI",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const c = cfg;
  const levelValue = (k) => c[`lvl${k}`];
  const levelShown = (k) => c[`showLvl${k}`];
  const zone = { LP: [cfg.showLP, cfg.colorLP], MP: [cfg.showMP, cfg.colorMP], HP: [cfg.showHP, cfg.colorHP] };
  return {
    init() {
      const rsis = [taStep.rsi(cfg.lenShort), taStep.rsi(cfg.lenMid), taStep.rsi(cfg.lenLong)];
      const s = { rsis, plot0: [], plot1: [], plot2: [], steps: rsis, vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const close = bars[i].close;
      const time = bars[i].time;
      const rsiShort = s.rsis[0].step(close);
      const rsiMid = s.rsis[1].step(close);
      const rsiLong = s.rsis[2].step(close);
      s.plot0[i] = { time, value: cfg.showShort ? rsiShort : NaN, color: cfg.colorShort };
      s.plot1[i] = { time, value: cfg.showMid ? rsiMid : NaN, color: cfg.colorMid };
      s.plot2[i] = { time, value: cfg.showLong ? rsiLong : NaN, color: cfg.colorLong };
    },
    result(s, bars) {
      const n = bars.length;
      const hlines = LEVELS.map((_v, k) => k + 1).filter(levelShown).map((k) => ({
        value: levelValue(k),
        options: { title: `Level ${k}`, color: k === 7 ? color.red : HLINE_COLOR, linestyle: "dashed" }
      }));
      const fills = FILLS.map(([a, b, z]) => ({
        plot1: `hline_lvl${a}`,
        plot2: `hline_lvl${b}`,
        options: { title: ZONE_TITLE[z] },
        colors: new Array(n).fill(zone[z][0] ? String(zone[z][1]) : "transparent")
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines,
        fills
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
var RSIMultiLevels = {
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
  RSIMultiLevels,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
