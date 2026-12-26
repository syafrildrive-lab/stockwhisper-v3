import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/scalping-swing-trading-tool-r1-4-by-justunclel.ts
import { taStep, color, timeframe } from "oakscriptjs";
var defaultInputs = {
  showPac: true,
  scolor: true,
  hiLoLen: 10,
  showPacExit: false,
  useBigArrows: false,
  filterEma200: true,
  showEma12Channel: true,
  showEma36Ribbon: true,
  showPivots: true,
  showPivotLabels: true,
  showHHLL: false,
  showFractals: true,
  showFractalLevels: false,
  filterBw: false
};
var inputConfig = [
  { id: "showPac", type: "bool", title: "Show Price Action Channel (PAC)", defval: true },
  { id: "scolor", type: "bool", title: "Show coloured Bars close relative on PAC", defval: true },
  { id: "hiLoLen", type: "int", title: "High Low PAC Length", defval: 10, min: 2 },
  { id: "showPacExit", type: "bool", title: "Show PAC Swing Alerts", defval: false },
  { id: "useBigArrows", type: "bool", title: "Use Big Arrows for Swing Alerts", defval: false },
  { id: "filterEma200", type: "bool", title: "Filter PAC Alerts with 200ema", defval: true },
  { id: "showEma12Channel", type: "bool", title: "ShowEMA12_Channel", defval: true },
  { id: "showEma36Ribbon", type: "bool", title: "ShowEMA36_Ribbon", defval: true },
  { id: "showPivots", type: "bool", title: "ShowPivots", defval: true },
  { id: "showPivotLabels", type: "bool", title: "ShowPivotLabels", defval: true },
  { id: "showHHLL", type: "bool", title: "ShowHHLL_", defval: false },
  { id: "showFractals", type: "bool", title: "ShowFractals_", defval: true },
  { id: "showFractalLevels", type: "bool", title: "ShowFractalLevels", defval: false },
  { id: "filterBw", type: "bool", title: "Filter for Pristine (Ideal) Fractals", defval: false }
];
var GRAY = "#808080";
var LIME = "#00FF00";
var BLUE = "#0000FF";
var RED = "#FF0000";
var GREEN = "#008000";
var BLACK = "#000000";
var MAROON = "#800000";
var AQUA = "#00FFFF";
var FUCHSIA = "#FF00FF";
var DODGER_BLUE = "#1E90FF";
var T = (hex, transp) => String(color.new(hex, transp));
var RIBBON = [12, 15, 18, 21, 24, 27, 30, 33, 36];
var plotConfig = [
  { id: "plot0", title: "High PAC EMA", color: T(GRAY, 50), lineWidth: 1 },
  { id: "plot1", title: "Low PAC EMA", color: T(GRAY, 50), lineWidth: 1 },
  { id: "plot2", title: "Close PAC EMA", color: LIME, lineWidth: 1 },
  { id: "plot3", title: "EMA05", color: T(BLUE, 92), lineWidth: 1 },
  { id: "plot4", title: "EMA11", color: T(BLUE, 92), lineWidth: 1 },
  { id: "plot5", title: "EMA fast", color: T(GREEN, 20), lineWidth: 3 },
  { id: "plot6", title: "EMA medium", color: T(BLUE, 20), lineWidth: 3 },
  { id: "plot7", title: "EMA slow", color: T(BLACK, 20), lineWidth: 3 },
  ...RIBBON.map((len, k) => ({
    id: `plot${8 + k}`,
    title: `MA${len}`,
    color: T(DODGER_BLUE, 20),
    lineWidth: len === 12 || len === 36 ? 2 : 1
  })),
  { id: "plot17", title: "Top Fractal Level", color: GREEN, lineWidth: 2 },
  { id: "plot18", title: "Bottom Fractal Level", color: RED, lineWidth: 2 }
];
var metadata = {
  title: "Scalping Swing Trading Tool R1-6 by JustUncleL",
  shortTitle: "SCALPSWING R1-6",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => gt(a, b) || eq(a, b);
var le = (a, b) => lt(a, b) || eq(a, b);
var pushed3 = (h, v) => h.length < 3 ? [...h, v] : [h[1], h[2], v];
function isOneMinute(bars, chart) {
  const tf = chart.timeframe ?? chartTimeframe(bars);
  const info = tf === "" ? null : timeframe.info(tf);
  return info !== null && info.isintraday && info.multiplier === 1;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const showPac = cfg.hiLoLen > 30 ? cfg.showEma36Ribbon ? false : cfg.showPac : cfg.showEma12Channel ? false : cfg.showPac;
  const showHHLL = cfg.showPivots ? false : cfg.showHHLL;
  const showFractals = cfg.showPivots ? false : cfg.showFractals;
  const filterBw = cfg.showPivots ? true : cfg.filterBw;
  const maColor = (base, ma, ref, i) => {
    const ch = i > 0 ? ma[i] - ma[i - 1] : NaN;
    return ge(ch, 0) && gt(base, ref) ? DODGER_BLUE : lt(ch, 0) && gt(base, ref) ? MAROON : le(ch, 0) && lt(base, ref) ? RED : ge(ch, 0) && lt(base, ref) ? BLUE : GRAY;
  };
  const back = (list, k) => list.length > k ? list[list.length - 1 - k] : NaN;
  const changed = (now, before) => !isNaN(now) && !isNaN(before) && !eq(now, before);
  return {
    key: (bars, chart) => String(isOneMinute(bars, chart)),
    init(bars, chart) {
      const oneMinute = isOneMinute(bars, chart);
      const s = {
        pacCEma: taStep.ema(cfg.hiLoLen),
        pacLEma: taStep.ema(cfg.hiLoLen),
        pacUEma: taStep.ema(cfg.hiLoLen),
        ema05: taStep.ema(5),
        ema11: taStep.ema(11),
        ribbonEmas: RIBBON.map((len) => taStep.ema(len)),
        emaFast: taStep.ema(oneMinute ? 75 : 89),
        emaMedium: taStep.ema(oneMinute ? 180 : 200),
        emaSlow: taStep.ema(oneMinute ? 540 : 633),
        pacL: [],
        pacU: [],
        ribbon: RIBBON.map(() => []),
        plots: Array.from({ length: 19 }, () => []),
        barColors: [],
        markers: [],
        arrows: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        lists: [],
        series: [],
        vars: { tops: [], bots: [], topFractals: NaN, botFractals: NaN, upAlert: NaN, dnAlert: NaN }
      };
      s.steps = [s.pacCEma, s.pacLEma, s.pacUEma, s.ema05, s.ema11, ...s.ribbonEmas, s.emaFast, s.emaMedium, s.emaSlow];
      s.lists = [s.barColors, s.markers, s.arrows, ...s.times];
      s.series = [s.pacL, s.pacU, ...s.ribbon, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const plots = s.plots;
      const markers = s.markers;
      const pacC = s.pacCEma.step(b.close);
      const pacL = s.pacLEma.step(b.low);
      const pacU = s.pacUEma.step(b.high);
      s.pacL[i] = pacL;
      s.pacU[i] = pacU;
      const ema05 = s.ema05.step(b.close);
      const ema11 = s.ema11.step(b.close);
      for (let k = 0; k < RIBBON.length; k++)
        s.ribbon[k][i] = s.ribbonEmas[k].step(b.close);
      const ema12 = s.ribbon[0][i];
      const ema36 = s.ribbon[RIBBON.length - 1][i];
      const emaFast = s.emaFast.step(b.close);
      const emaMedium = s.emaMedium.step(b.close);
      const emaSlow = s.emaSlow.step(b.close);
      const H = (j) => j >= 0 ? bars[j].high : NaN;
      const L = (j) => j >= 0 ? bars[j].low : NaN;
      const add = (on, index, m) => {
        if (on && index >= 0)
          markers.push({ time: bars[index].time, ...m });
      };
      plots[0][i] = { time: t, value: showPac ? pacL : NaN };
      plots[1][i] = { time: t, value: showPac ? pacU : NaN };
      plots[2][i] = { time: t, value: showPac ? pacC : NaN };
      if (cfg.scolor)
        s.barColors.push({ time: t, color: ge(b.close, pacU) ? BLUE : le(b.close, pacL) ? RED : GRAY });
      plots[3][i] = { time: t, value: cfg.showEma12Channel ? ema05 : NaN };
      plots[4][i] = { time: t, value: cfg.showEma12Channel ? ema11 : NaN };
      plots[5][i] = { time: t, value: emaFast };
      plots[6][i] = { time: t, value: emaMedium };
      plots[7][i] = { time: t, value: emaSlow };
      RIBBON.forEach((len, k) => {
        const last = len === 36;
        plots[8 + k][i] = {
          time: t,
          value: last || cfg.showEma36Ribbon ? s.ribbon[k][i] : NaN,
          color: T(last && !cfg.showEma36Ribbon ? RED : maColor(ema12, s.ribbon[k], ema36, i), 20)
        };
      });
      const h1 = H(i - 1), h2 = H(i - 2), h3 = H(i - 3), h4 = H(i - 4), h5 = H(i - 5);
      const l1 = L(i - 1), l2 = L(i - 2), l3 = L(i - 3), l4 = L(i - 4), l5 = L(i - 5);
      const top = filterBw ? lt(h5, h4) && lt(h4, h3) && gt(h3, h2) && gt(h2, h1) : lt(h5, h3) && lt(h4, h3) && gt(h3, h2) && gt(h3, h1);
      const bot = filterBw ? gt(l5, l4) && gt(l4, l3) && lt(l3, l2) && lt(l2, l1) : gt(l5, l3) && gt(l4, l3) && lt(l3, l2) && lt(l3, l1);
      add(showFractals && top, i - 3, { position: "aboveBar", shape: "triangleDown", color: RED, id: "shape0" });
      add(showFractals && bot, i - 3, { position: "belowBar", shape: "triangleUp", color: LIME, id: "shape1" });
      const prevTop = v.topFractals;
      const prevBot = v.botFractals;
      if (top)
        v.topFractals = h3;
      if (bot)
        v.botFractals = l3;
      plots[17][i] = {
        time: t,
        value: cfg.showFractalLevels ? v.topFractals : NaN,
        color: changed(v.topFractals, prevTop) ? "transparent" : GREEN
      };
      plots[18][i] = {
        time: t,
        value: cfg.showFractalLevels ? v.botFractals : NaN,
        color: changed(v.botFractals, prevBot) ? "transparent" : RED
      };
      if (top)
        v.tops = pushed3(v.tops, h3);
      if (bot)
        v.bots = pushed3(v.bots, l3);
      const t0 = back(v.tops, 0), t1 = back(v.tops, 1), t2 = back(v.tops, 2);
      const b0 = back(v.bots, 0), b1 = back(v.bots, 1), b2 = back(v.bots, 2);
      const higherHigh = top && lt(t1, t0) && (cfg.showPivots || lt(t2, t0));
      const lowerHigh = top && gt(t1, t0) && (cfg.showPivots || gt(t2, t0));
      const higherLow = bot && lt(b1, b0) && (cfg.showPivots || lt(b2, b0));
      const lowerLow = bot && gt(b1, b0) && (cfg.showPivots || gt(b2, b0));
      add(showHHLL && higherHigh, i - 3, { position: "aboveBar", shape: "square", color: MAROON, text: "[HH]", id: "shape2" });
      add(showHHLL && lowerHigh, i - 3, { position: "aboveBar", shape: "square", color: MAROON, text: "[LH]", id: "shape3" });
      add(showHHLL && higherLow, i - 3, { position: "belowBar", shape: "square", color: GREEN, text: "[HL]", id: "shape4" });
      add(showHHLL && lowerLow, i - 3, { position: "belowBar", shape: "square", color: GREEN, text: "[LL]", id: "shape5" });
      const pivot = (on, above, text, k) => {
        const base = { position: above ? "aboveBar" : "belowBar", shape: "cross", color: above ? MAROON : GREEN };
        add(cfg.showPivots && on, i - 3, cfg.showPivotLabels ? { ...base, text, id: `shape${k}` } : { ...base, id: `shape${k + 1}` });
      };
      pivot(higherHigh, true, "[HH]\n[PVT]", 6);
      pivot(lowerHigh, true, "[LH]\n[PVT]", 8);
      pivot(higherLow, false, "[PVT]\n[HL]", 10);
      pivot(lowerLow, false, "[PVT]\n[LL]", 12);
      const digit = (on, offset, above, char, id) => add(cfg.showPivots && on, i + offset, {
        position: above ? "aboveBar" : "belowBar",
        shape: "circle",
        color: "transparent",
        text: char,
        textColor: above ? MAROON : GREEN,
        id
      });
      digit(top, -5, true, "1", "char14");
      digit(top, -4, true, "2", "char15");
      digit(top, -2, true, "2", "char16");
      digit(top, -1, true, "1", "char17");
      digit(bot, -5, false, "1", "char18");
      digit(bot, -4, false, "2", "char19");
      digit(bot, -2, false, "2", "char20");
      digit(bot, -1, false, "1", "char21");
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const isUp = gt(b.close, b.open) && gt(b.close, pacU) && lt(prevClose, i > 0 ? s.pacU[i - 1] : NaN) && (!cfg.filterEma200 || gt(pacC, emaMedium));
      const isDown = lt(b.close, b.open) && lt(b.close, pacL) && gt(prevClose, i > 0 ? s.pacL[i - 1] : NaN) && (!cfg.filterEma200 || lt(pacC, emaMedium));
      const prevUp = v.upAlert;
      const prevDn = v.dnAlert;
      v.upAlert = isUp ? isNaN(prevUp) ? 1 : prevUp + 1 : 0;
      v.dnAlert = isDown ? isNaN(prevDn) ? 1 : prevDn + 1 : 0;
      const up = v.upAlert === 1;
      const dn = v.dnAlert === 1;
      s.flags[0][i] = up;
      s.flags[1][i] = dn;
      if (up)
        s.times[0].push(t);
      if (dn)
        s.times[1].push(t);
      if (cfg.showPacExit && cfg.useBigArrows) {
        if (prevUp === 1)
          s.arrows.push({ time: t, id: "arrow0", value: 1, color: T(AQUA, 20) });
        else if (prevDn === 1)
          s.arrows.push({ time: t, id: "arrow0", value: -1, color: T(FUCHSIA, 20) });
      }
      if (cfg.showPacExit && !cfg.useBigArrows) {
        if (prevUp === 1)
          markers.push({ time: t, position: "belowBar", shape: "arrowUp", color: GREEN, text: "BUY", textColor: GREEN, id: "shape22" });
        if (prevDn === 1)
          markers.push({ time: t, position: "aboveBar", shape: "arrowDown", color: RED, text: "SELL", textColor: RED, id: "shape23" });
      }
    },
    copyVars: (v) => ({ ...v }),
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      for (let k = 0; k < 19; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Fill HiLo PAC", color: T(GRAY, 92) } },
          { plot1: "plot3", plot2: "plot4", options: { title: "Fill EMA5-12", color: T(BLUE, 92) } }
        ],
        // the markers of earlier bars are pushed later: in time order (a stable sort of the bar order)
        markers: s.markers.slice().sort((p, q) => p.time - q.time),
        arrows: s.arrows.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "SCAPSWING alert Up", message: "SWING_UP" },
  { id: "alert1", title: "SCAPSWING alert Down", message: "SWING_DN" }
];
var ScalpingSwingTradingTool = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ScalpingSwingTradingTool,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
