import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";

// src/community/targets-for-many-indicators.ts
import {
  taCore,
  getSourceSeries,
  color,
  str,
  math,
  line,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  timeframe
} from "oakscriptjs";
import { executeScript, ta as scriptTa, close as scriptClose } from "oakscriptjs/script";
var alertConditions = [
  { id: "alert0", title: "Target 1 New", message: "Target 1 New" },
  { id: "alert1", title: "Target 1 Reached", message: "Target 1 Reached" },
  { id: "alert2", title: "Target 2 New", message: "Target 2 New" },
  { id: "alert3", title: "Target 2 Reached", message: "Target 2 Reached" }
];
var SOURCES_A = [
  "External",
  "ACCDIST",
  "ATR",
  "BB Middle",
  "BB Upper",
  "BB Lower",
  "CCI",
  "CMO",
  "COG",
  "DC High",
  "DC Mid",
  "DC Low",
  "DEMA",
  "EMA",
  "HMA",
  "III",
  "KC Middle",
  "KC Upper",
  "KC Lower",
  "LINREG",
  "MACD",
  "MACD-signal",
  "MACD-histogram",
  "MEDIAN",
  "MFI",
  "MODE",
  "MOM",
  "NVI",
  "OBV",
  "PVI",
  "PVT",
  "RMA",
  "ROC",
  "RSI",
  "SMA",
  "STOCH",
  "Supertrend",
  "TEMA",
  "VWAP",
  "VWMA",
  "WAD",
  "WMA",
  "WVAD",
  "%R"
];
var SOURCES_B = ["External", "Value", ...SOURCES_A.slice(1)];
var CONDITIONS = ["CrossOver", "CrossUnder", "Cross", "Equal"];
var STYLES = ["\u2500\u2500", "- - -", "\xB7 \xB7 \xB7"];
var DISTANCES = ["Currencies", "%", "ATR", "Ticks", "External Value"];
var defaultInputs = {
  showLabels: true,
  candleColoring: true,
  enableTarget1: true,
  isLong1: true,
  target1RuleA: "Source A",
  target1Condition: "CrossOver",
  target1RuleB: "Source B",
  targetSource1A: "External",
  targetExternal1A: "close",
  targetTiSettings1A: "",
  targetSource1B: "Supertrend",
  targetExternal1B: "open",
  targetTiSettings1B: "10,3",
  targetValue1B: 0,
  target1Css: "#089981",
  target1Style: "- - -",
  showSource1: false,
  waitTarget1: false,
  newTarget1: false,
  useWicks1: true,
  distTarget1: 3,
  distOptions1: "ATR",
  externalDist1: "close",
  enableTarget2: true,
  isLong2: false,
  target2RuleA: "Source A",
  target2Condition: "CrossUnder",
  target2RuleB: "Source B",
  targetSource2A: "External",
  targetExternal2A: "close",
  targetTiSettings2A: "",
  targetSource2B: "Supertrend",
  targetExternal2B: "open",
  targetTiSettings2B: "10,3",
  targetValue2B: 0,
  target2Css: "#f23645",
  target2Style: "- - -",
  showSource2: false,
  waitTarget2: false,
  newTarget2: false,
  useWicks2: true,
  distTarget2: 3,
  distOptions2: "ATR",
  externalDist2: "close",
  showDash: true,
  dashLoc: "Top Right",
  textSize: "Normal"
};
function targetInputs(k) {
  const d = defaultInputs;
  const g = `Target ${k}`;
  const gl = `Target ${k} Logic`;
  const def = (id) => d[id];
  return [
    { id: `enableTarget${k}`, type: "bool", title: "Enable Target", defval: def(`enableTarget${k}`), inline: "enable", group: g },
    { id: `isLong${k}`, type: "bool", title: "Long Position Target", defval: def(`isLong${k}`), inline: "enable", group: g },
    { id: `target${k}RuleA`, type: "string", title: "New Target Condition", defval: "Source A", options: ["Source A"], inline: `targetRule${k}`, group: g },
    { id: `target${k}Condition`, type: "string", title: "", defval: def(`target${k}Condition`), options: CONDITIONS, inline: `targetRule${k}`, group: g },
    { id: `target${k}RuleB`, type: "string", title: "", defval: "Source B", options: ["Source B"], inline: `targetRule${k}`, group: g },
    { id: `targetSource${k}A`, type: "string", title: "Source A", defval: "External", options: SOURCES_A, inline: "A", group: g },
    { id: `targetExternal${k}A`, type: "source", title: "External", defval: "close", inline: "A", group: g },
    { id: `targetTiSettings${k}A`, type: "string", title: "Settings", defval: "", inline: "A", group: g },
    { id: `targetSource${k}B`, type: "string", title: "Source B", defval: "Supertrend", options: SOURCES_B, inline: "B", group: g },
    { id: `targetExternal${k}B`, type: "source", title: "External", defval: "open", inline: "B", group: g },
    { id: `targetTiSettings${k}B`, type: "string", title: "Settings", defval: "10,3", inline: "B", group: g },
    { id: `targetValue${k}B`, type: "int", title: "Source B Value", defval: 0, inline: "B_", group: g },
    { id: `target${k}Css`, type: "color", title: "Target Color ", defval: def(`target${k}Css`), inline: "style", group: g },
    { id: `target${k}Style`, type: "string", title: "    Levels Style", defval: "- - -", options: STYLES, inline: "style", group: g },
    { id: `showSource${k}`, type: "bool", title: "Show Source Values", defval: false, group: g },
    { id: `waitTarget${k}`, type: "bool", title: "Wait Until Reached", defval: false, group: gl },
    { id: `newTarget${k}`, type: "bool", title: "New Target When Reached", defval: false, group: gl },
    { id: `useWicks${k}`, type: "bool", title: "Evaluate Wicks", defval: true, group: gl },
    { id: `distTarget${k}`, type: "float", title: "Target Distance From Price", defval: 3, inline: "dist1", group: gl },
    { id: `distOptions${k}`, type: "string", title: "", defval: "ATR", options: DISTANCES, inline: "dist1", group: gl },
    { id: `externalDist${k}`, type: "source", title: k === 1 ? "External Distance Value" : "External Distance Value   ", defval: "close", group: gl }
  ];
}
var inputConfig = [
  { id: "showLabels", type: "bool", title: "Show Target Labels", defval: true, inline: "style" },
  { id: "candleColoring", type: "bool", title: "Candle Coloring", defval: true, inline: "style" },
  ...targetInputs(1),
  ...targetInputs(2),
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: "Dashboard" },
  { id: "dashLoc", type: "string", title: "Location", defval: "Top Right", options: ["Top Right", "Bottom Right", "Bottom Left"], group: "Dashboard" },
  { id: "textSize", type: "string", title: "Size", defval: "Normal", options: ["Tiny", "Small", "Normal"], group: "Dashboard" }
];
var plotConfig = [
  { id: "plot0", title: "Target 1, source A", color: "#089981", lineWidth: 1 },
  { id: "plot1", title: "Target 1, source B", color: "#2157f3", lineWidth: 1 },
  { id: "plot2", title: "Target 2, source A", color: "#ffe400", lineWidth: 1 },
  { id: "plot3", title: "Target 2, source B", color: "#ff1100", lineWidth: 1 }
];
var metadata = {
  title: "Targets For Many Indicators [LuxAlgo]",
  shortTitle: "LuxAlgo - Targets For Many Indicators",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (v, r = 0) => Number.isNaN(v) ? r : v;
var NO_VISUALS = [
  "ACCDIST",
  "ATR",
  "CCI",
  "CMO",
  "COG",
  "III",
  "MACD",
  "MACD-signal",
  "MACD-histogram",
  "MFI",
  "MOM",
  "NVI",
  "OBV",
  "PVI",
  "PVT",
  "ROC",
  "RSI",
  "STOCH",
  "WAD",
  "WVAD",
  "%R"
];
var ONE_VALUE = [
  "ATR",
  "CCI",
  "CMO",
  "COG",
  "DC High",
  "DC Mid",
  "DC Low",
  "DEMA",
  "EMA",
  "HMA",
  "MEDIAN",
  "MFI",
  "MODE",
  "MOM",
  "RMA",
  "ROC",
  "RSI",
  "SMA",
  "STOCH",
  "TEMA",
  "VWMA",
  "WMA",
  "%R"
];
var TWO_VALUES = {
  "BB Middle": "Length, Mult",
  "BB Upper": "Length, Mult",
  "BB Lower": "Length, Mult",
  "KC Middle": "Length, Mult",
  "KC Upper": "Length, Mult",
  "KC Lower": "Length, Mult",
  LINREG: "Length, Offset",
  Supertrend: "ATR Length, Factor"
};
var THREE_VALUES = ["MACD", "MACD-signal", "MACD-histogram"];
var toNumber = (s) => {
  const v = str.tonumber(s);
  return v === null || v === void 0 ? NaN : v;
};
var toInt = (s) => Math.trunc(toNumber(s));
function parseSettings(text) {
  return text.split(",").filter((s) => !(s === "" || s === " " || s === "  " || s === "   "));
}
function settingsError(choice, setting) {
  if (setting.some((s) => Number.isNaN(toNumber(s) / 1)))
    return "Please, use numbers";
  const notInt = (k) => toInt(setting[k]) - toNumber(setting[k]) !== 0;
  if (ONE_VALUE.includes(choice)) {
    if (setting.length !== 1)
      return str.format("Please enter 1 value for {0}: {1}", choice, "Length");
    return notInt(0) ? str.format("{0} ({1}) -> Length must be an Integer value", choice, "Length") : "";
  }
  if (choice in TWO_VALUES) {
    if (setting.length !== 2)
      return str.format("Please enter 2 values for {0}: {1}", choice, TWO_VALUES[choice]);
    return notInt(0) ? str.format("{0} ({1}) -> Length must be an Integer value", choice, TWO_VALUES[choice]) : "";
  }
  if (THREE_VALUES.includes(choice)) {
    if (setting.length !== 3) {
      return str.format("Please enter 3 values for {0}: {1}", choice, "Short, Long & Signal EMA Length");
    }
    return notInt(0) || notInt(1) || notInt(2) ? "Each Number must be an Integer value" : "";
  }
  return "";
}
function emaM(len, src) {
  const alpha = 2 / (len + 1);
  const sma = taCore.sma(src, len);
  const out = new Array(src.length).fill(NaN);
  for (let i = 0; i < src.length; i++) {
    const prev = i > 0 ? Number.isNaN(out[i - 1]) ? nz(sma[i - 1], NaN) : out[i - 1] : NaN;
    out[i] = alpha * src[i] + (1 - alpha) * prev;
  }
  return out;
}
function rmaM(len, src) {
  const alpha = 1 / len;
  const sma = taCore.sma(src, len);
  const out = new Array(src.length).fill(NaN);
  for (let i = 0; i < src.length; i++) {
    const prev = i > 0 ? out[i - 1] : NaN;
    out[i] = Number.isNaN(prev) ? sma[i] : alpha * src[i] + (1 - alpha) * nz(prev);
  }
  return out;
}
function sourceValues(choice, setting, txt, external, targetValue, c) {
  const { bars, close, high, low, volume } = c;
  const n = bars.length;
  const na = () => new Array(n).fill(NaN);
  if (txt !== "")
    return na();
  const len = setting.length > 0 ? toInt(setting[0]) : NaN;
  const f1 = setting.length > 1 ? toNumber(setting[1]) : NaN;
  switch (choice) {
    case "ACCDIST":
      return taCore.accdist(high, low, close, volume);
    case "ATR":
      return rmaM(len, taCore.tr(true, high, low, close));
    case "BB Middle":
      return taCore.sma(close, len);
    case "BB Upper":
    case "BB Lower": {
      const mid = taCore.sma(close, len);
      const sd = taCore.stdev(close, len);
      return mid.map((m, i) => choice === "BB Upper" ? m + f1 * sd[i] : m - f1 * sd[i]);
    }
    case "CCI":
      return taCore.cci(close, len);
    case "CMO":
      return taCore.cmo(close, len);
    case "COG":
      return taCore.cog(close, len);
    case "DC High":
      return taCore.highest(high, len);
    case "DC Mid": {
      const h = taCore.highest(high, len);
      const l = taCore.lowest(low, len);
      return h.map((v, i) => (v + l[i]) / 2);
    }
    case "DC Low":
      return taCore.lowest(low, len);
    case "DEMA": {
      const e1 = emaM(len, close);
      const e2 = emaM(len, e1);
      return e1.map((v, i) => 2 * v - e2[i]);
    }
    case "EMA":
      return emaM(len, close);
    case "External":
      return external;
    case "HMA": {
      const half = taCore.wma(close, Math.floor(len / 2));
      const full = taCore.wma(close, len);
      return taCore.wma(half.map((v, i) => 2 * v - full[i]), Math.floor(Math.sqrt(len)));
    }
    case "III":
      return taCore.iii(high, low, close, volume);
    case "KC Middle":
    case "KC Upper":
    case "KC Lower": {
      const mid = emaM(len, close);
      if (choice === "KC Middle")
        return mid;
      const range = emaM(len, taCore.tr(false, high, low, close));
      return mid.map((m, i) => choice === "KC Upper" ? m + range[i] * f1 : m - range[i] * f1);
    }
    case "LINREG": {
      const off = Math.trunc(f1);
      const sma = taCore.sma(close, len);
      return close.map((_, b) => {
        let sX = 0;
        let sY = 0;
        let sXSqr = 0;
        let sXY = 0;
        const stepI = len >= 1 ? 1 : -1;
        for (let i = 1; stepI > 0 ? i <= len : i >= len; i += stepI) {
          const k = b - (len - i);
          const val = k >= 0 && k < n ? close[k] : NaN;
          const per = i + 1;
          sX += per;
          sY += val;
          sXSqr += math.pow(per, 2);
          sXY += val * per;
        }
        const slope = (sXY * len - sX * sY) / (sXSqr * len - math.pow(sX, 2));
        const intcp = sma[b] - slope * sX / len + slope;
        return intcp + slope * (len - off);
      });
    }
    case "MACD":
    case "MACD-signal":
    case "MACD-histogram": {
      const shortEMA = emaM(toInt(setting[0]), close);
      const longEMA = emaM(toInt(setting[1]), close);
      const macd = shortEMA.map((v, i) => v - longEMA[i]);
      if (choice === "MACD")
        return macd;
      const signal = emaM(toInt(setting[2]), macd);
      return choice === "MACD-signal" ? signal : macd.map((v, i) => v - signal[i]);
    }
    case "MEDIAN":
      return taCore.median(close, len);
    case "MFI":
      return taCore.mfi(close, len, volume);
    case "MODE":
      return taCore.mode(close, len);
    case "MOM":
      return taCore.mom(close, len);
    case "NVI":
      return taCore.nvi(close, volume);
    case "OBV":
      return taCore.obv(close, volume);
    case "PVI":
      return taCore.pvi(close, volume);
    case "PVT":
      return taCore.pvt(close, volume);
    case "SMA":
      return taCore.sma(close, len);
    case "RMA":
      return rmaM(len, close);
    case "ROC":
      return taCore.roc(close, len);
    case "RSI": {
      let num = 0;
      let den = 0;
      return close.map((v, i) => {
        const d = i > 0 ? nz(v - close[i - 1]) : 0;
        num += (Math.max(d, 0) - num) / len;
        den += (Math.abs(d) - den) / len;
        return num / den * 100;
      });
    }
    case "STOCH":
      return taCore.stoch(close, high, low, len);
    case "Supertrend": {
      const tr = taCore.tr(false, high, low, close);
      let atr = 0;
      let upper = NaN;
      let lower = NaN;
      let trend = NaN;
      return close.map((cl, i) => {
        atr += (nz(tr[i]) - atr) / len;
        const hl2 = (high[i] + low[i]) / 2;
        const up = hl2 + atr * f1;
        const dn = hl2 - atr * f1;
        const prevClose = i > 0 ? close[i - 1] : NaN;
        upper = lt(prevClose, upper) ? Math.min(up, upper) : up;
        lower = gt(prevClose, lower) ? Math.max(dn, lower) : dn;
        trend = gt(cl, upper) ? 1 : lt(cl, lower) ? 0 : trend;
        return trend === 1 ? lower : upper;
      });
    }
    case "TEMA": {
      const e1 = emaM(len, close);
      const e2 = emaM(len, e1);
      const e3 = emaM(len, e2);
      return e1.map((v, i) => 3 * v - 3 * e2[i] + e3[i]);
    }
    case "Value":
      return new Array(n).fill(targetValue);
    case "VWAP": {
      const tf = chartTimeframe(bars, c.chart) || "1D";
      if (timeframe.info(tf).isintraday && !hasCalendar(c.chart)) {
        throw new Error(
          'Targets For Many Indicators: the source "VWAP" works on daily and higher timeframes only without a chart context: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session.'
        );
      }
      let vwap = [];
      executeScript(() => {
        vwap = scriptTa.vwap(scriptClose).toArray().map((v) => v ?? NaN);
      }, bars, {}, { ...c.chart, timeframe: tf });
      return vwap;
    }
    case "VWMA":
      return taCore.vwma(close, len, volume);
    case "WAD":
      return taCore.wad(high, low, close);
    case "WMA":
      return taCore.wma(close, len);
    case "WVAD":
      return taCore.wvad(bars.map((b) => b.open), high, low, close, volume);
    case "%R":
      return taCore.wpr(high, low, close, len);
    default:
      return na();
  }
}
var lineStyle = (s) => s === "- - -" ? "dashed" : s === "\xB7 \xB7 \xB7" ? "dotted" : "solid";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const src = (s) => getSourceSeries(bars, s).toArray().map((v) => v ?? NaN);
  const c = {
    bars,
    chart,
    close: bars.map((b) => b.close),
    high: bars.map((b) => b.high),
    low: bars.map((b) => b.low),
    volume: bars.map((b) => b.volume ?? NaN)
  };
  const atr = taCore.atr(50, c.high, c.low, c.close);
  const setup = (k) => {
    const g = cfg;
    const choiceA = String(g[`targetSource${k}A`]);
    const choiceB = String(g[`targetSource${k}B`]);
    const settingA = parseSettings(String(g[`targetTiSettings${k}A`]));
    const settingB = parseSettings(String(g[`targetTiSettings${k}B`]));
    const txtA = settingsError(choiceA, settingA);
    const txtB = settingsError(choiceB, settingB);
    const a = sourceValues(choiceA, settingA, txtA, src(g[`targetExternal${k}A`]), NaN, c);
    const b = sourceValues(choiceB, settingB, txtB, src(g[`targetExternal${k}B`]), Number(g[`targetValue${k}B`]), c);
    const condition = g[`target${k}Condition`];
    const cond = condition === "CrossOver" ? taCore.crossover(a, b) : condition === "CrossUnder" ? taCore.crossunder(a, b) : condition === "Cross" ? taCore.cross(a, b) : a.map((v, i) => eq(v, b[i]));
    const distTarget = Number(g[`distTarget${k}`]);
    const option = g[`distOptions${k}`];
    const extDist = option === "External Value" ? src(g[`externalDist${k}`]) : [];
    const dist = c.close.map((cl, i) => option === "Currencies" ? distTarget : option === "%" ? cl + distTarget / 100 * cl : option === "ATR" ? nz(atr[i]) * distTarget : option === "Ticks" ? mintick * distTarget : extDist[i] * distTarget);
    const noVisuals = NO_VISUALS.includes(choiceA) || NO_VISUALS.includes(choiceB);
    return {
      a,
      b,
      cond,
      dist,
      txtA,
      txtB,
      noVisuals,
      enable: Boolean(g[`enableTarget${k}`]),
      isLong: Boolean(g[`isLong${k}`]),
      useWicks: Boolean(g[`useWicks${k}`]),
      wait: Boolean(g[`waitTarget${k}`]),
      newTarget: Boolean(g[`newTarget${k}`]),
      showSource: Boolean(g[`showSource${k}`]),
      css: String(g[`target${k}Css`]),
      style: lineStyle(String(g[`target${k}Style`])),
      // var target = target.new(reached = true, active = false)
      obj: { value: NaN, reached: true, active: false },
      count: 0,
      countReached: 0,
      // isNewTarget<k> / isTgReached<k> of every bar
      isNew: new Array(n).fill(false),
      isReached: new Array(n).fill(false)
    };
  };
  const t1 = setup(1);
  const t2 = setup(2);
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const tableSize = cfg.textSize === "Tiny" ? "tiny" : cfg.textSize === "Small" ? "small" : "normal";
  const position = cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right";
  const barColors = [];
  const WHITE = "#FFFFFF";
  let css = null;
  let tb;
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const bar = bars[i];
      if (i === 0) {
        tb = table.new(position, 3, 8, "#1e222d", "#373a46", 1, "#373a46", 1);
      }
      for (const t of [t1, t2]) {
        const o = t.obj;
        if (o.active && o.reached === false) {
          if (o.h)
            line.set_x2(o.h, i);
          if (o.lbl)
            label.set_x(o.lbl, i);
        }
        const price = t.isLong ? t.useWicks ? bar.high : bar.close : t.useWicks ? bar.low : bar.close;
        if ((t.isLong ? gt(price, o.value) : lt(price, o.value)) && o.active) {
          o.reached = true;
          o.active = false;
          t.countReached += 1;
          t.isReached[i] = true;
          css = null;
          if (o.lbl)
            label.set_color(o.lbl, t.css);
        }
        if (t.enable && (t.cond[i] && (t.wait ? t.obj.reached : true) || t.newTarget && t.obj.reached)) {
          const targetValue = bar.close + (t.isLong ? t.dist[i] : -t.dist[i]);
          if (t.newTarget && t.obj.reached && cfg.showLabels && t.obj.lbl)
            label.delete(t.obj.lbl);
          const created = { value: targetValue, reached: false, active: true };
          t.obj = created;
          if (cfg.showLabels) {
            created.lbl = label.new(
              i,
              targetValue,
              "Target",
              "bar_index",
              "price",
              String(color.new(t.css, 50)),
              "label_left",
              WHITE,
              "tiny",
              void 0,
              str.tostring(targetValue, "mintick", mintick, chart?.pricescale)
            );
          }
          css = t.css;
          created.v = line.new(i, bar.close, i, targetValue, "bar_index", void 0, t.css, t.style);
          created.h = line.new(i, targetValue, i, targetValue, "bar_index", void 0, t.css, t.style);
          t.count += 1;
          t.isNew[i] = true;
        }
      }
      if (cfg.candleColoring && css !== null)
        barColors.push({ time: bar.time, color: css });
      if (cfg.showDash && tb) {
        if (i === 0) {
          const cell = (col, row, text) => table.cell(
            tb,
            col,
            row,
            text,
            void 0,
            void 0,
            WHITE,
            void 0,
            void 0,
            tableSize
          );
          if (t1.enable || t2.enable) {
            cell(0, 0, "");
            cell(1, 0, "Count");
            cell(2, 0, "Target\nReached");
            cell(0, 3, "Total");
          }
          if (t1.enable)
            cell(0, 1, "Target 1");
          if (t2.enable)
            cell(0, 2, "Target 2");
          const errors = [
            [t1.enable, t1.txtA, 4, "Target 1, Source A: {0}\n"],
            [t1.enable, t1.txtB, 5, "Target 1, Source B: {0}\n"],
            [t2.enable, t2.txtA, 6, "Target 2, Source A: {0}\n"],
            [t2.enable, t2.txtB, 7, "Target 2, Source B: {0}\n"]
          ];
          for (const [on, txt, row, fmt] of errors) {
            if (on && txt !== "") {
              table.merge_cells(tb, 0, row, 2, row);
              table.cell(tb, 0, row, str.format(fmt, txt), void 0, void 0, "#FF0000", "left", void 0, "auto");
            }
          }
        }
        if (i === n - 1) {
          const totT = t1.count + t2.count;
          const totR = t1.countReached + t2.countReached;
          const rate = (r, t) => str.format("{0} ({1}%)", r, math.round(100 / t * r, 1));
          const cell = (col, row, text) => table.cell(
            tb,
            col,
            row,
            text,
            void 0,
            void 0,
            WHITE,
            void 0,
            void 0,
            tableSize
          );
          if (t1.enable) {
            cell(1, 1, str.tostring(t1.count));
            cell(2, 1, rate(t1.countReached, t1.count));
          }
          if (t2.enable) {
            cell(1, 2, str.tostring(t2.count));
            cell(2, 2, rate(t2.countReached, t2.count));
          }
          if (t1.enable || t2.enable) {
            cell(1, 3, str.tostring(totT));
            cell(2, 3, rate(totR, totT));
          }
        }
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const drawn = drawingOutputs(bars);
  resetDrawings();
  const plotOf = (t, values) => bars.map((b, i) => ({
    time: b.time,
    value: t.showSource && t.enable && !t.noVisuals && Number.isFinite(values[i]) ? values[i] : NaN
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: plotOf(t1, t1.a), plot1: plotOf(t1, t1.b), plot2: plotOf(t2, t2.a), plot3: plotOf(t2, t2.b) },
    barColors,
    lines: drawn.lines ?? [],
    labels: drawn.labels ?? [],
    tables: drawn.tables ?? [],
    alerts: alertStates(alertConditions, bars, [t1.isNew, t1.isReached, t2.isNew, t2.isReached])
  };
}
var TargetsForManyIndicators = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TargetsForManyIndicators,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
