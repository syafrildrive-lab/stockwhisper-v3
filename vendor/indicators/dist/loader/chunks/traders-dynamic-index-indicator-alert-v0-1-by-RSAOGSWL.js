import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/traders-dynamic-index-indicator-alert-v0-1-by.ts
import {
  taStep
} from "oakscriptjs";
var defaultInputs = {
  lengthrsi: 13,
  lengthband: 34,
  lengthrsipl: 2,
  lengthtradesl: 7,
  lenH: 5,
  rsiOSL: 22,
  rsiOBL: 78,
  strength: 2,
  sgb: false,
  sbr: true,
  sal: true,
  uha: false,
  sspikes: false,
  umacd: false,
  fastMA: 8,
  slowMA: 16,
  signal: 1
};
var inputConfig = [
  { id: "lengthrsi", type: "int", title: "lengthrsi", defval: 13 },
  { id: "lengthband", type: "int", title: "lengthband", defval: 34 },
  { id: "lengthrsipl", type: "int", title: "lengthrsipl", defval: 2 },
  { id: "lengthtradesl", type: "int", title: "lengthtradesl", defval: 7 },
  { id: "lenH", type: "int", title: "Price Action Channel Length", defval: 5, min: 1 },
  { id: "rsiOSL", type: "int", title: "RSI Oversold Level", defval: 22, min: 0, max: 49 },
  { id: "rsiOBL", type: "int", title: "RSI Overbought Level", defval: 78, min: 51, max: 100 },
  { id: "strength", type: "int", title: "Strength Level: (1)Strong (2)Medium (3)All", defval: 2, min: 1, max: 3, step: 1 },
  { id: "sgb", type: "bool", title: "Check Box To Turn Bars Gray", defval: false },
  { id: "sbr", type: "bool", title: "Highlight TDI Alert Bars", defval: true },
  { id: "sal", type: "bool", title: "Show Alert Condition Status", defval: true },
  { id: "uha", type: "bool", title: "Use Heikin Ashi Candles for Calculations", defval: false },
  { id: "sspikes", type: "bool", title: "Show Spike LONG and SHORT Signals", defval: false },
  { id: "umacd", type: "bool", title: "Use MACD Filtering", defval: false },
  { id: "fastMA", type: "int", title: "MACD Fast MA Length", defval: 8, min: 2, active: { input: "umacd" } },
  { id: "slowMA", type: "int", title: "MACD Slow MA Length", defval: 16, min: 7, active: { input: "umacd" } },
  { id: "signal", type: "int", title: "MACD Signal Length", defval: 1, min: 1, active: { input: "umacd" } }
];
var BLUE35 = "#0000FFA6";
var ORANGE35 = "#FF7F00A6";
var GREEN35 = "#008000A6";
var RED35 = "#FF0000A6";
var BLUE50 = "#0000FF80";
var RED50 = "#FF000080";
var FILL_GREEN = "#0080001A";
var FILL_RED = "#FF00001A";
var GOLD = "#FFD700";
var AQUA = "#00FFFF";
var BLUE = "#0000FF";
var FUCHSIA = "#FF00FF";
var PURPLE = "#800080";
var BLACK = "#000000";
var GRAY = "#808080";
var plotConfig = [
  { id: "plot0", title: "VB Channel High", color: BLUE35, lineWidth: 2 },
  { id: "plot1", title: "VB Channel Low", color: BLUE35, lineWidth: 2 },
  { id: "plot2", title: "MBL", color: ORANGE35, lineWidth: 2 },
  { id: "plot3", title: "RSI PL", color: GREEN35, lineWidth: 2 },
  { id: "plot4", title: "TSL Signal", color: RED35, lineWidth: 2 },
  { id: "plot5", title: "LONG", color: BLUE50, lineWidth: 1 },
  { id: "plot6", title: "SHORT", color: RED50, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline0", price: 22, color: "#FF0000", linestyle: "dashed", linewidth: 1 },
  { id: "hline1", price: 50, color: BLACK, linestyle: "dashed", linewidth: 1 },
  { id: "hline2", price: 78, color: "#00FF00", linestyle: "dashed", linewidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot3", plot2: "plot4", title: "Plots Background", palette: [FILL_GREEN, FILL_RED] }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Alert Indicator", style: "circle", location: "bottom", color: "#3BB3E4", offset: -1 }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bars Colours" }];
var alertConditions = [
  { id: "alert0", title: "TDIALT Alert", message: "TDIALT Alert" },
  { id: "alert1", title: "TDIALT Long Alert", message: "TDIALT Long" },
  { id: "alert2", title: "TDIALT Short Alert", message: "TDIALT Short" }
];
var metadata = {
  title: "Traders Dynamic Index Indicator Alert v1.3 by JustUncleL",
  shortTitle: "TDIALT",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lenH = cfg.lenH;
  const strength = cfg.strength;
  return {
    init() {
      taStep.sma().step(0, cfg.lengthband);
      taStep.stdev().step(0, cfg.lengthband);
      taStep.sma().step(0, cfg.lengthrsipl);
      taStep.sma().step(0, cfg.lengthtradesl);
      taStep.sma().step(0, lenH);
      const s = {
        rsi: taStep.rsi(cfg.lengthrsi),
        ma: new WindowSma(cfg.lengthband),
        sd: new WindowStdev(cfg.lengthband),
        mab: new WindowSma(cfg.lengthrsipl),
        mbb: new WindowSma(cfg.lengthtradesl),
        smaH: new WindowSma(lenH),
        smaL: new WindowSma(lenH),
        fastE: taStep.ema(cfg.fastMA),
        slowE: taStep.ema(cfg.slowMA),
        haOpen: [],
        haClose: [],
        smmaH: [],
        smmaL: [],
        macd: [],
        long: [],
        short: [],
        longA: [],
        shortA: [],
        cAlert: [],
        plots: Array.from({ length: 7 }, () => []),
        fillColors: [],
        barColors: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { rise: 0, fall: 0, stateLong: 0, stateShort: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.ma, s.sd, s.mab, s.mbb, s.smaH, s.smaL, s.fastE, s.slowE];
      s.lists = [s.barColors, s.markers, ...s.times];
      s.series = [s.haOpen, s.haClose, s.smmaH, s.smmaL, s.macd, s.long, s.short, s.longA, s.shortA, s.cAlert, ...s.plots, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const time = bar.time;
      let srcOpen = bar.open;
      let srcHigh = bar.high;
      let srcLow = bar.low;
      let srcClose = bar.close;
      if (cfg.uha) {
        const close = (bar.open + bar.high + bar.low + bar.close) / 4;
        const open = i > 0 ? (s.haOpen[i - 1] + s.haClose[i - 1]) / 2 : (bar.open + bar.close) / 2;
        s.haOpen[i] = open;
        s.haClose[i] = close;
        srcOpen = open;
        srcHigh = Math.max(bar.high, open, close);
        srcLow = Math.min(bar.low, open, close);
        srcClose = close;
      }
      const r = s.rsi.step(srcClose);
      const ma = s.ma.step(r);
      const sd = s.sd.step(r);
      const upZone = ma + 1.6185 * sd;
      const dnZone = ma - 1.6185 * sd;
      const mid = (upZone + dnZone) / 2;
      const a = s.mab.step(r);
      const b = s.mbb.step(r);
      const smaH = s.smaH.step(srcHigh);
      const smaL = s.smaL.step(srcLow);
      const pH = i > 0 ? s.smmaH[i - 1] : NaN;
      const pL = i > 0 ? s.smmaL[i - 1] : NaN;
      const smmaH = isNaN(pH) ? smaH : (pH * (lenH - 1) + srcHigh) / lenH;
      const smmaL = isNaN(pL) ? smaL : (pL * (lenH - 1) + srcLow) / lenH;
      s.smmaH[i] = smmaH;
      s.smmaL[i] = smmaL;
      const currMacd = s.fastE.step(srcClose) - s.slowE.step(srcClose);
      s.macd[i] = currMacd;
      const prevMacd = i > 0 ? s.macd[i - 1] : NaN;
      if (Number.isFinite(currMacd) && Number.isFinite(prevMacd)) {
        v.rise = gt(currMacd, prevMacd) ? v.rise + 1 : 0;
        v.fall = lt(currMacd, prevMacd) ? v.fall + 1 : 0;
      }
      const macdGreen = gt(currMacd, 0) ? v.rise >= 2 : !(v.fall >= 2);
      let l = 0;
      let sh = 0;
      if ((!cfg.umacd || macdGreen) && gt(a, b) && lt(a, cfg.rsiOBL) && gt(a, cfg.rsiOSL) && gt(srcHigh, smmaH) && gt(srcClose, srcOpen)) {
        l = gt(b, mid) ? 1 : gt(a, mid) && lt(b, mid) ? 2 : lt(a, mid) && lt(b, mid) ? 3 : 0;
      }
      if ((!cfg.umacd || !macdGreen) && lt(a, b) && lt(a, cfg.rsiOBL) && gt(a, cfg.rsiOSL) && lt(srcLow, smmaL) && lt(srcClose, srcOpen)) {
        sh = lt(b, mid) ? 1 : lt(a, mid) && gt(b, mid) ? 2 : gt(a, mid) && gt(b, mid) ? 3 : 0;
      }
      s.long[i] = l;
      s.short[i] = sh;
      const c = !cfg.sbr ? null : l === 1 ? GOLD : l === 2 && strength > 1 ? AQUA : l === 3 && strength > 2 ? BLUE : sh === 1 ? FUCHSIA : sh === 2 && strength > 1 ? PURPLE : sh === 3 && strength > 2 ? BLACK : cfg.sgb ? GRAY : null;
      if (c)
        s.barColors.push({ id: "barcolor0", time, color: c });
      const longA = l > 0 && i > 0 && l !== s.long[i - 1] && l <= strength;
      const shortA = sh > 0 && i > 0 && sh !== s.short[i - 1] && sh <= strength;
      s.longA[i] = longA;
      s.shortA[i] = shortA;
      s.cAlert[i] = longA || shortA;
      let sl = v.stateLong;
      let ss = v.stateShort;
      if (i > 0 && s.long[i - 1] > 0 && s.long[i - 1] <= strength) {
        sl = sl > 0 ? sl + 1 : 1;
        ss = 0;
      }
      if (i > 0 && s.short[i - 1] > 0 && s.short[i - 1] <= strength) {
        ss = ss > 0 ? ss + 1 : 1;
        sl = 0;
      }
      const spikeLong = cfg.sspikes ? sl === 1 ? 100 : 0 : NaN;
      const spikeShort = cfg.sspikes ? ss === 1 ? 100 : 0 : NaN;
      v.stateLong = sl > 0 ? sl + 1 : 0;
      v.stateShort = ss > 0 ? ss + 1 : 0;
      if (cfg.sal && i > 0 && s.cAlert[i - 1]) {
        const j = i - 1;
        const lj = s.long[j];
        const sj = s.short[j];
        const cj = lj === 1 ? GOLD : lj === 2 ? AQUA : lj === 3 ? BLUE : sj === 1 ? FUCHSIA : sj === 2 ? PURPLE : sj === 3 ? BLACK : null;
        if (cj)
          s.markers.push({ id: "shape0", time: bars[j].time, position: "bottom", shape: "circle", color: cj });
      }
      const values = [upZone, dnZone, mid, a, b, spikeLong, spikeShort];
      for (let k = 0; k < 7; k++)
        s.plots[k][i] = { time, value: values[k] };
      s.fillColors[i] = gt(a, b) ? FILL_GREEN : FILL_RED;
      const flags = [i > 0 && s.cAlert[i - 1], i > 0 && s.longA[i - 1], i > 0 && s.shortA[i - 1]];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const fills = [{
        id: "fill0",
        plot1: "plot3",
        plot2: "plot4",
        options: { title: "Plots Background" },
        colors: s.fillColors.slice()
      }];
      const [plot0, plot1, plot2, plot3, plot4, plot5, plot6] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5, plot6 },
        hlines: [
          { id: "hline0", value: cfg.rsiOSL, options: { color: "#FF0000", linestyle: "dashed", linewidth: 1 } },
          { id: "hline1", value: 50, options: { color: BLACK, linestyle: "dashed", linewidth: 1 } },
          { id: "hline2", value: cfg.rsiOBL, options: { color: "#00FF00", linestyle: "dashed", linewidth: 1 } }
        ],
        fills,
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
var TradersDynamicIndexIndicatorAlertV01By = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  shapeConfig,
  barColorConfig,
  alertConditions
};
export {
  TradersDynamicIndexIndicatorAlertV01By,
  alertConditions,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
