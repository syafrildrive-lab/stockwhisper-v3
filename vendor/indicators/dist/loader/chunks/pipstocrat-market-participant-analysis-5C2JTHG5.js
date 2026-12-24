import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pipstocrat-market-participant-analysis.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  hotMoneySensitivity: 0.7,
  hotMoneyPeriod: 40,
  hotMoneyBase: 30,
  bankerSensitivity: 1.5,
  bankerPeriod: 50,
  bankerBase: 50,
  showLabels: true,
  transparency: 40,
  colorBankerBull: "rgb(23, 173, 28)",
  colorBankerBear: "rgb(202, 196, 196)",
  colorHotMoneyBull: "#000000",
  colorHotMoneyBear: "#ff0000",
  colorRetail: "rgb(232, 144, 21)",
  colorReferenceLine: "#757575"
};
var inputConfig = [
  { id: "hotMoneySensitivity", type: "float", title: "Sensitivity", defval: 0.7, group: "Hot Money Settings" },
  { id: "hotMoneyPeriod", type: "int", title: "Period", defval: 40, group: "Hot Money Settings" },
  { id: "hotMoneyBase", type: "float", title: "Base", defval: 30, group: "Hot Money Settings" },
  { id: "bankerSensitivity", type: "float", title: "Sensitivity", defval: 1.5, group: "Banker Settings" },
  { id: "bankerPeriod", type: "int", title: "Period", defval: 50, group: "Banker Settings" },
  { id: "bankerBase", type: "float", title: "Base", defval: 50, group: "Banker Settings" },
  { id: "showLabels", type: "bool", title: "Show Labels", defval: true, group: "Visual Settings" },
  { id: "transparency", type: "int", title: "Transparency", defval: 40, min: 0, max: 100, group: "Visual Settings" },
  { id: "colorBankerBull", type: "color", title: "Banker Bullish Color", defval: "rgb(23, 173, 28)", group: "Color Settings" },
  { id: "colorBankerBear", type: "color", title: "Banker Bearish Color", defval: "rgb(202, 196, 196)", group: "Color Settings" },
  { id: "colorHotMoneyBull", type: "color", title: "Hot Money Bullish Color", defval: "#000000", group: "Color Settings" },
  { id: "colorHotMoneyBear", type: "color", title: "Hot Money Bearish Color", defval: "#ff0000", group: "Color Settings" },
  { id: "colorRetail", type: "color", title: "Retail Color", defval: "rgb(232, 144, 21)", group: "Color Settings" },
  { id: "colorReferenceLine", type: "color", title: "Reference Line Color", defval: "#757575", group: "Color Settings" }
];
var plotConfig = [
  { id: "plot0", title: "Retail Activity", color: String(color.new("rgb(232, 144, 21)", 40)), lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Hot Money", color: String(color.new("#000000", 40)), lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Smart Money", color: String(color.new("rgb(23, 173, 28)", 40)), lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Pipstocrat Market Participant Analysis",
  shortTitle: "PMPA",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const retailer = 20;
  const retailCol = String(color.new(cfg.colorRetail, cfg.transparency));
  const hotCol = String(color.new(cfg.colorHotMoneyBull, cfg.transparency));
  const bankerCol = String(color.new(cfg.colorBankerBull, cfg.transparency));
  const bg = String(color.new("#000000", 95));
  const refCol = String(color.new(cfg.colorReferenceLine, 85));
  const fill0 = String(color.new(cfg.colorRetail, 60));
  const fill1 = String(color.new(cfg.colorHotMoneyBull, 60));
  return {
    init() {
      const s = {
        hotRsi: taStep.rsi(cfg.hotMoneyPeriod),
        hotEma: taStep.ema(3),
        bankerRsi: taStep.rsi(cfg.bankerPeriod),
        bankerEma: taStep.ema(3),
        plot0: [],
        plot1: [],
        plot2: [],
        fill0: [],
        fill1: [],
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.hotRsi, s.hotEma, s.bankerRsi, s.bankerEma];
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2, s.fill0, s.fill1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const hot = s.hotEma.step(cfg.hotMoneySensitivity * (s.hotRsi.step(b.close) - cfg.hotMoneyBase));
      const banker = s.bankerEma.step(cfg.bankerSensitivity * (s.bankerRsi.step(b.close) - cfg.bankerBase));
      s.plot0[i] = { time, value: retailer, color: retailCol };
      s.plot1[i] = { time, value: Math.max(0, Math.min(20, hot ?? NaN)), color: hotCol };
      s.plot2[i] = { time, value: Math.max(0, Math.min(20, banker ?? NaN)), color: bankerCol };
      s.fill0[i] = fill0;
      s.fill1[i] = fill1;
      s.bgColors.push({ time, color: bg });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 5, options: { title: "Support", color: refCol, linestyle: "dashed" } },
          { value: 10, options: { title: "Neutral", color: refCol, linestyle: "dashed" } },
          { value: 15, options: { title: "Resistance", color: refCol, linestyle: "dashed" } }
        ],
        fills: [
          // fill(p_retail, p_hot, color = color.new(color_retail, 60))
          { plot1: "plot0", plot2: "plot1", options: { title: "Plots Background", color: fill0 }, colors: s.fill0.slice() },
          // fill(p_hot, p_banker, color = color.new(color_hot_money_bull, 60))
          { plot1: "plot1", plot2: "plot2", options: { title: "Plots Background", color: fill1 }, colors: s.fill1.slice() }
        ],
        bgColors: s.bgColors.slice()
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
var PipstocratMarketParticipantAnalysis = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PipstocratMarketParticipantAnalysis,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
