import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/decode-moving-average-toolkit.ts
import {
  taStep,
  color
} from "oakscriptjs";
var MA_NAMES = ["EMA 1", "EMA 2", "EMA 3", "EMA 4", "EMA 5", "SMA 1", "SMA 2", "SMA 3", "SMA 4", "SMA 5"];
var defaultInputs = {
  showEma1: true,
  len1: 10,
  showEma2: true,
  len2: 20,
  showEma3: false,
  len3: 50,
  showEma4: false,
  len4: 100,
  showEma5: false,
  len5: 200,
  showSma1: false,
  len6: 10,
  showSma2: false,
  len7: 20,
  showSma3: true,
  len8: 50,
  showSma4: false,
  len9: 100,
  showSma5: true,
  len10: 200,
  alert1Enable: true,
  alert1Fast: "EMA 1",
  alert1Slow: "EMA 2",
  alert1ShowSymbol: true,
  alert2Enable: false,
  alert2Fast: "EMA 2",
  alert2Slow: "EMA 3",
  alert2ShowSymbol: false,
  alert3Enable: false,
  alert3Fast: "SMA 1",
  alert3Slow: "SMA 2",
  alert3ShowSymbol: false,
  alert4Enable: false,
  alert4Fast: "SMA 2",
  alert4Slow: "SMA 3",
  alert4ShowSymbol: false,
  alert5Enable: true,
  alert5Fast: "SMA 3",
  alert5Slow: "SMA 5",
  alert5ShowSymbol: true,
  showRibbon1: false,
  showRibbon2: false,
  showRibbon3: false,
  showRibbon4: false,
  showRibbon5: false,
  src: "close"
};
var EMA_GROUP = "EMA Settings";
var SMA_GROUP = "SMA Settings";
var ALERT_GROUP = "Crossover Alerts";
var RIBBON_GROUP = "Ribbon Settings";
var maInputs = (k, kind, lenId) => {
  const d = defaultInputs;
  const showId = `show${kind === "EMA" ? "Ema" : "Sma"}${k}`;
  const group = kind === "EMA" ? EMA_GROUP : SMA_GROUP;
  return [
    { id: showId, type: "bool", title: `Show ${kind} ${k}`, defval: d[showId], group },
    { id: lenId, type: "int", title: "Length", defval: d[lenId], min: 1, group }
  ];
};
var alertInputs = (k) => {
  const d = defaultInputs;
  return [
    { id: `alert${k}Enable`, type: "bool", title: `Enable Alert ${k}`, defval: d[`alert${k}Enable`], group: ALERT_GROUP },
    { id: `alert${k}Fast`, type: "string", title: "Fast MA", defval: d[`alert${k}Fast`], options: MA_NAMES, group: ALERT_GROUP },
    { id: `alert${k}Slow`, type: "string", title: "Slow MA", defval: d[`alert${k}Slow`], options: MA_NAMES, group: ALERT_GROUP },
    { id: `alert${k}ShowSymbol`, type: "bool", title: `Show Symbols for Alert ${k}`, defval: d[`alert${k}ShowSymbol`], group: ALERT_GROUP }
  ];
};
var inputConfig = [
  ...maInputs(1, "EMA", "len1"),
  ...maInputs(2, "EMA", "len2"),
  ...maInputs(3, "EMA", "len3"),
  ...maInputs(4, "EMA", "len4"),
  ...maInputs(5, "EMA", "len5"),
  ...maInputs(1, "SMA", "len6"),
  ...maInputs(2, "SMA", "len7"),
  ...maInputs(3, "SMA", "len8"),
  ...maInputs(4, "SMA", "len9"),
  ...maInputs(5, "SMA", "len10"),
  ...alertInputs(1),
  ...alertInputs(2),
  ...alertInputs(3),
  ...alertInputs(4),
  ...alertInputs(5),
  { id: "showRibbon1", type: "bool", title: "Show Ribbon EMA1/SMA1", defval: false, group: RIBBON_GROUP },
  { id: "showRibbon2", type: "bool", title: "Show Ribbon EMA2/SMA2", defval: false, group: RIBBON_GROUP },
  { id: "showRibbon3", type: "bool", title: "Show Ribbon EMA3/SMA3", defval: false, group: RIBBON_GROUP },
  { id: "showRibbon4", type: "bool", title: "Show Ribbon EMA4/SMA4", defval: false, group: RIBBON_GROUP },
  { id: "showRibbon5", type: "bool", title: "Show Ribbon EMA5/SMA5", defval: false, group: RIBBON_GROUP },
  { id: "src", type: "source", title: "Source", defval: "close", group: "General Settings" }
];
var EMA_COLORS = [
  color.rgb(21, 128, 255, 30),
  color.rgb(255, 165, 0, 30),
  color.rgb(76, 175, 80, 30),
  color.rgb(255, 0, 0, 30),
  color.rgb(128, 0, 128, 30)
].map(String);
var SMA_COLORS = [
  color.rgb(21, 128, 255, 0),
  color.rgb(255, 165, 0, 0),
  color.rgb(76, 175, 80, 0),
  color.rgb(255, 0, 0, 0),
  color.rgb(128, 0, 128, 0)
].map(String);
var plotConfig = [
  ...[1, 2, 3, 4, 5].map((k) => ({ id: `plot${k - 1}`, title: `EMA ${k}`, color: EMA_COLORS[k - 1], lineWidth: 2, visible: `showEma${k}` })),
  ...[1, 2, 3, 4, 5].map((k) => ({ id: `plot${k + 4}`, title: `SMA ${k}`, color: SMA_COLORS[k - 1], lineWidth: 2, visible: `showSma${k}` }))
];
var metadata = {
  title: "DECODE Moving Average Toolkit",
  shortTitle: "DECODE Moving Average Toolkit",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const emaLens = [cfg.len1, cfg.len2, cfg.len3, cfg.len4, cfg.len5];
  const smaLens = [cfg.len6, cfg.len7, cfg.len8, cfg.len9, cfg.len10];
  const green90 = String(color.new(color.green, 90));
  const red90 = String(color.new(color.red, 90));
  const ribbonShown = [cfg.showRibbon1, cfg.showRibbon2, cfg.showRibbon3, cfg.showRibbon4, cfg.showRibbon5];
  const c = cfg;
  const alerts = [1, 2, 3, 4, 5].map((k) => ({
    k,
    enable: c[`alert${k}Enable`],
    fast: MA_NAMES.indexOf(c[`alert${k}Fast`]),
    slow: MA_NAMES.indexOf(c[`alert${k}Slow`]),
    show: c[`alert${k}ShowSymbol`]
  }));
  const bullColor = String(color.new(color.green, 0));
  const bearColor = String(color.new(color.red, 0));
  const ma = new Array(10).fill(NaN);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const emas = emaLens.map((len) => taStep.ema(len));
      const smas = smaLens.map((len) => new WindowSma(len));
      const s = {
        emas,
        smas,
        plots: Array.from({ length: 10 }, () => []),
        fills: Array.from({ length: 5 }, () => []),
        flags: Array.from({ length: 10 }, () => []),
        times: Array.from({ length: 10 }, () => []),
        markers: [],
        steps: [...emas, ...smas],
        vars: { prevF: new Array(5).fill(NaN), prevS: new Array(5).fill(NaN) },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [...s.plots, ...s.fills, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ prevF: v.prevF.slice(), prevS: v.prevS.slice() }),
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const x = value(b);
      for (let k = 0; k < 5; k++) {
        ma[k] = s.emas[k].step(x);
        ma[k + 5] = s.smas[k].step(x);
      }
      for (let k = 0; k < 5; k++) {
        s.plots[k][i] = { time, value: ma[k], color: EMA_COLORS[k] };
        s.plots[k + 5][i] = { time, value: ma[k + 5], color: SMA_COLORS[k] };
      }
      for (let k = 0; k < 5; k++) {
        const e = ma[k];
        const sm = ma[k + 5];
        s.fills[k][i] = !ribbonShown[k] ? "transparent" : !isNaN(e) && !isNaN(sm) && gt(e, sm) ? green90 : red90;
      }
      const v = s.vars;
      for (let j = 0; j < 5; j++) {
        const a = alerts[j];
        let bull = false;
        let bear = false;
        const f = a.fast >= 0 ? ma[a.fast] : NaN;
        const sl = a.slow >= 0 ? ma[a.slow] : NaN;
        if (!isNaN(f) && !isNaN(sl)) {
          const prevF = v.prevF[j];
          const prevS = v.prevS[j];
          const up = f > sl && prevF <= prevS;
          const dn = f < sl && prevF >= prevS;
          v.prevF[j] = f;
          v.prevS[j] = sl;
          if (a.enable) {
            bull = up;
            bear = dn;
            if (a.show) {
              if (bull) {
                s.markers.push({
                  id: `shape${2 * (a.k - 1)}`,
                  time,
                  position: "belowBar",
                  shape: "triangleUp",
                  color: bullColor,
                  size: "small",
                  text: `A${a.k} \u25B2`,
                  textColor: color.blue
                });
              }
              if (bear) {
                s.markers.push({
                  id: `shape${2 * (a.k - 1) + 1}`,
                  time,
                  position: "aboveBar",
                  shape: "triangleDown",
                  color: bearColor,
                  size: "small",
                  text: `A${a.k} \u25BC`,
                  textColor: color.blue
                });
              }
            }
          }
        }
        s.flags[2 * j][i] = bull;
        s.flags[2 * j + 1][i] = bear;
        if (bull)
          s.times[2 * j].push(time);
        if (bear)
          s.times[2 * j + 1].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      for (let k = 0; k < 10; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [0, 1, 2, 3, 4].map((k) => ({
          plot1: `plot${k}`,
          plot2: `plot${k + 5}`,
          options: { title: `Ribbon EMA${k + 1}/SMA${k + 1}` },
          colors: s.fills[k].slice()
        })),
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
var alertConditions = [1, 2, 3, 4, 5].flatMap((k) => [
  { id: `alert${2 * (k - 1)}`, title: `Alert ${k} Bullish Cross`, message: `{{ticker}}: Configured Fast MA crossed above Configured Slow MA (Alert ${k})` },
  { id: `alert${2 * (k - 1) + 1}`, title: `Alert ${k} Bearish Cross`, message: `{{ticker}}: Configured Fast MA crossed below Configured Slow MA (Alert ${k})` }
]);
var DecodeMovingAverageToolkit = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DecodeMovingAverageToolkit,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
