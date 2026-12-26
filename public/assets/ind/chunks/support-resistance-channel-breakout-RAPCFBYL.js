import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/support-resistance-channel-breakout.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  rawChannelMultiplier: 5,
  period: 50,
  src: "High/Low",
  breakoutCooldown: 10,
  colourPositive: "#00ff0a",
  colourNegative: "#ff0000",
  showBreakout: true
};
var inputConfig = [
  { id: "rawChannelMultiplier", type: "float", title: "Channel Multiplier (1 = 0.0001%)", defval: 5, min: 0 },
  { id: "period", type: "int", title: "Period Support & Resistance", defval: 50, min: 1 },
  { id: "src", type: "string", title: "Source", defval: "High/Low", options: ["High/Low", "Close"] },
  { id: "breakoutCooldown", type: "int", title: "Minimum Bars Between Breakouts", defval: 10, min: 1 },
  { id: "colourPositive", type: "color", title: "Support/Resistance Channel Color", defval: "#00ff0a" },
  { id: "colourNegative", type: "color", title: "", defval: "#ff0000" },
  { id: "showBreakout", type: "bool", title: "Show BreakOut Labels", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Resistance Channel Top", color: String(color.new("#ff0000", 50)), lineWidth: 1 },
  { id: "plot1", title: "Resistance Channel Bottom", color: String(color.new("#ff0000", 50)), lineWidth: 1 },
  { id: "plot2", title: "Support Channel Top", color: String(color.new("#00ff0a", 50)), lineWidth: 1 },
  { id: "plot3", title: "Support Channel Bottom", color: String(color.new("#00ff0a", 50)), lineWidth: 1 },
  { id: "plot4", title: "Support", color: String(color.new("#00ff0a", 100)), lineWidth: 1 },
  { id: "plot5", title: "Resistance", color: String(color.new("#ff0000", 100)), lineWidth: 1 }
];
var metadata = {
  title: "Support/Resistance Channel Breakout [SuprAlgo]",
  shortTitle: "Support/Resistance Channel Breakout [SuprAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const channelMultiplier = cfg.rawChannelMultiplier * 1e-4;
  const hl = cfg.src === "High/Low";
  const neg50 = String(color.new(cfg.colourNegative, 50));
  const pos50 = String(color.new(cfg.colourPositive, 50));
  const neg100 = String(color.new(cfg.colourNegative, 100));
  const pos100 = String(color.new(cfg.colourPositive, 100));
  const neg30 = String(color.new(cfg.colourNegative, 30));
  const pos30 = String(color.new(cfg.colourPositive, 30));
  return {
    init() {
      const s = {
        highest: new WindowExtreme(false, cfg.period),
        lowest: new WindowExtreme(true, cfg.period),
        resHigh: [],
        supLow: [],
        resTop: [],
        resBot: [],
        supTop: [],
        supBot: [],
        plots: Array.from({ length: 6 }, () => []),
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { lastTop: NaN, lastBot: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.highest, s.lowest];
      s.lists = [s.markers, ...s.times];
      s.series = [s.resHigh, s.supLow, s.resTop, s.resBot, s.supTop, s.supBot, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const p = i > 0 ? bars[i - 1] : null;
      const resHigh = s.highest.step(p ? hl ? p.high : p.close : NaN);
      const supLow = s.lowest.step(p ? hl ? p.low : p.close : NaN);
      const resTop = resHigh * (1 + channelMultiplier);
      const resBot = resHigh * (1 - channelMultiplier);
      const supTop = supLow * (1 + channelMultiplier);
      const supBot = supLow * (1 - channelMultiplier);
      s.resHigh[i] = resHigh;
      s.supLow[i] = supLow;
      s.resTop[i] = resTop;
      s.resBot[i] = resBot;
      s.supTop[i] = supTop;
      s.supBot[i] = supBot;
      const close = b.close;
      const prevClose = p ? p.close : NaN;
      const wasInsideTop = le(prevClose, i > 0 ? s.resTop[i - 1] : NaN);
      const wasInsideBot = ge(prevClose, i > 0 ? s.supBot[i - 1] : NaN);
      const potentialTop = gt(close, resTop) && wasInsideTop;
      const potentialBot = gt(supBot, close) && wasInsideBot;
      const canTop = isNaN(v.lastTop) || i - v.lastTop >= cfg.breakoutCooldown;
      const canBot = isNaN(v.lastBot) || i - v.lastBot >= cfg.breakoutCooldown;
      const finalTop = potentialTop && canTop;
      const finalBot = potentialBot && canBot;
      if (finalTop)
        v.lastTop = i;
      if (finalBot)
        v.lastBot = i;
      const both = finalTop || finalBot;
      s.flags[0][i] = finalTop;
      s.flags[1][i] = finalBot;
      s.flags[2][i] = both;
      if (finalTop)
        s.times[0].push(b.time);
      if (finalBot)
        s.times[1].push(b.time);
      if (both)
        s.times[2].push(b.time);
      if (cfg.showBreakout && finalTop) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: pos50,
          text: "Breakout \u2191",
          textColor: color.white,
          size: "normal"
        });
      }
      if (cfg.showBreakout && finalBot) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: neg50,
          text: "Breakout \u2193",
          textColor: color.white,
          size: "normal"
        });
      }
      const t = b.time;
      s.plots[0][i] = { time: t, value: resTop, color: neg50 };
      s.plots[1][i] = { time: t, value: resBot, color: neg50 };
      s.plots[2][i] = { time: t, value: supTop, color: pos50 };
      s.plots[3][i] = { time: t, value: supBot, color: pos50 };
      s.plots[4][i] = { time: t, value: supLow, color: pos100 };
      s.plots[5][i] = { time: t, value: resHigh, color: neg100 };
    },
    result(s, bars) {
      const n = bars.length;
      const fill = (c) => new Array(n).fill(c);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: Object.fromEntries(s.plots.map((p, k) => [`plot${k}`, p.slice()])),
        fills: [
          {
            plot1: "plot1",
            plot2: "plot5",
            options: { title: "Resistance Fill Down" },
            gradient: { topValue: s.resBot.slice(), bottomValue: s.resHigh.slice(), topColor: fill(neg30), bottomColor: fill(neg100) }
          },
          {
            plot1: "plot0",
            plot2: "plot5",
            options: { title: "Resistance Fill Up" },
            gradient: { topValue: s.resTop.slice(), bottomValue: s.resHigh.slice(), topColor: fill(neg30), bottomColor: fill(neg100) }
          },
          {
            plot1: "plot3",
            plot2: "plot4",
            options: { title: "Support Fill Down" },
            gradient: { topValue: s.supBot.slice(), bottomValue: s.supLow.slice(), topColor: fill(pos30), bottomColor: fill(pos100) }
          },
          {
            plot1: "plot2",
            plot2: "plot4",
            options: { title: "Support Fill Up" },
            gradient: { topValue: s.supTop.slice(), bottomValue: s.supLow.slice(), topColor: fill(pos30), bottomColor: fill(pos100) }
          }
        ],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "\u{1F514} Breakout Resistance Channel", message: "Breakout above resistance Channel detected." },
  { id: "alert1", title: "\u{1F514} Breakout Support Channel", message: "Breakout below support Channel detected." },
  { id: "alert2", title: "\u{1F514} Breakout Support/Resistance Channel", message: "Breakout Support/Resistance Channel detected." }
];
var SupportResistanceChannelBreakout = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SupportResistanceChannelBreakout,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
