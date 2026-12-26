import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/superbollingertrend.ts
import { ta, str, color, array, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  prd: 12,
  mult: 2,
  showZigZag: true,
  signal: "Signal",
  dev: "ZigZag",
  showTable: false,
  showTP: false,
  Tp: "Median"
};
var inputConfig = [
  { id: "prd", type: "int", title: "Period", defval: 12, min: 1, inline: "setting" },
  { id: "mult", type: "float", title: "Mult", defval: 2, min: 0.1, step: 0.1, inline: "setting", tooltip: "Set the Bollinger Band period. \n\nSet the multiplier." },
  { id: "showZigZag", type: "bool", title: "ZigZag", defval: true, inline: "zigzag" },
  { id: "signal", type: "string", title: "", defval: "Signal", options: ["Signal", "Peak Distance"], inline: "zigzag" },
  { id: "dev", type: "string", title: "", defval: "ZigZag", options: ["ZigZag", "High/Low", "Close"], inline: "zigzag", tooltip: "Enable the ZigZag Bollinger Signals. \n\nSelect if you only want to display the signals or the Peak Signal Distance between each signal. \n\nThe Signal Distance can be calculated using the ZigZag, High/Low, or Close." },
  { id: "showTable", type: "bool", title: "Average/Median Distance", defval: false, inline: "", tooltip: "Enable the Table that displays the Average or Median ZigZag move." },
  { id: "showTP", type: "bool", title: "Take Profit", defval: false, inline: "tp" },
  { id: "Tp", type: "string", title: "", defval: "Median", options: ["Median", "Average"], inline: "tp", tooltip: "Enable the Take-Profit line. \n\nSelect if the TP should be based on the Average or Median move." }
];
var plotConfig = [
  { id: "plot0", title: "SuperBollingerTrend", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "SuperBollingerTrend (Expo)",
  shortTitle: "SuperBollingerTrend (Expo)",
  overlay: true
};
var MAX_LABELS = 500;
var MAX_LINES = 50;
var LIME = "#00E676";
var RED = "#FF5252";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const MINTICK = mintickOf(chart);
  const BG = backgroundColorOf(chart);
  const FG = foregroundColorOf(chart);
  const prd = Math.trunc(cfg.prd);
  const GRAY = String(color.new(color.gray, 0));
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const smaHigh = ta.sma(highS, prd).toArray();
  const devHigh = ta.stdev(highS, prd).toArray();
  const smaLow = ta.sma(lowS, prd).toArray();
  const devLow = ta.stdev(lowS, prd).toArray();
  const lines = [];
  const labels = [];
  let tp = null;
  let ltp = null;
  const limit = (list, max, held) => {
    if (list.length <= max + 5)
      return;
    for (let k = 0; k < list.length && list.length > max; ) {
      if (list[k] === held)
        k++;
      else
        list.splice(k, 1);
    }
  };
  const zzX = [];
  const zzY = [];
  const zzDiff = [];
  let s = 0;
  let c = null;
  const crossUp = callsite.crossover();
  const crossDown = callsite.crossunder();
  const plot0 = [];
  let dist = NaN;
  const flags = [[], [], [], []];
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const close = bar.close;
    const bbup = (smaHigh[i] ?? NaN) + (devHigh[i] ?? NaN) * cfg.mult;
    const bbdn = (smaLow[i] ?? NaN) - (devLow[i] ?? NaN) * cfg.mult;
    let alertLong = false;
    let alertShort = false;
    let alertLongTp = false;
    let alertShortTp = false;
    const step = (cond, val, col, p, isLong) => {
      s = Number.isNaN(bbdn) || Number.isNaN(bbup) ? 0 : gt(close, s) ? Math.max(s, bbdn) : lt(close, s) ? Math.min(s, bbup) : 0;
      if (!cond)
        return;
      s = val;
      c = col;
      alertLong = isLong;
      alertShort = !isLong;
      if (!cfg.showZigZag)
        return;
      const y2 = cfg.dev === "ZigZag" ? s : cfg.dev === "High/Low" ? p : close;
      if (zzX.length > 0) {
        const x1 = zzX[0];
        const y1 = zzY[0];
        zzDiff.unshift(Math.abs(y2 - y1));
        lines.push({ x1, y1, x2: i, y2, color: GRAY, dashed: true });
        limit(lines, MAX_LINES, tp);
        const isSignal = cfg.signal === "Signal";
        const style = isSignal ? isLong ? "triangleup" : "triangledown" : isLong ? "label_up" : "label_down";
        const text = isSignal ? "" : str.tostring(y2 - y1, "mintick", MINTICK) + "p";
        labels.push({ x: i, y: s, text, color: col, textColor: BG, style, size: "small" });
        limit(labels, MAX_LABELS, ltp);
      }
      zzX.unshift(i);
      zzY.unshift(y2);
    };
    step(crossUp(close, s), bbdn, LIME, bar.low, true);
    step(crossDown(close, s), bbup, RED, bar.high, false);
    plot0.push({ time: bar.time, value: s, color: c ?? "transparent" });
    if (i === 0) {
      tp = { x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: LIME, dashed: false };
      lines.push(tp);
      ltp = { x: NaN, y: NaN, text: "TP", color: "transparent", textColor: FG, style: "label_left", size: "normal" };
      labels.push(ltp);
    }
    dist = cfg.Tp === "Median" ? array.median(zzDiff) : array.avg(zzDiff);
    if (cfg.showTP && zzY.length > 0 && tp && ltp) {
      const pos = gt(close, s);
      const y = pos ? zzY[0] + dist : zzY[0] - dist;
      tp.x1 = zzX[0];
      tp.y1 = y;
      tp.x2 = i + 10;
      tp.y2 = y;
      ltp.x = i + 10;
      ltp.y = y;
      const prev = i > 0 ? bars[i - 1] : null;
      alertLongTp = pos ? ge(bar.high, y) && lt(prev ? prev.high : NaN, y) : false;
      alertShortTp = pos ? false : le(bar.low, y) && gt(prev ? prev.low : NaN, y);
    }
    flags[0].push(alertLong);
    flags[1].push(alertShort);
    flags[2].push(alertLongTp);
    flags[3].push(alertShortTp);
  }
  const tables = [];
  if (n > 0 && cfg.showZigZag && cfg.showTable) {
    const text = (cfg.Tp === "Median" ? "Median ZigZag Distance: " : "Avg ZigZag Distance: ") + str.tostring(dist, "mintick", MINTICK) + "p";
    tables.push({
      position: "top_right",
      columns: 1,
      rows: 1,
      bgColor: BG,
      frameColor: String(color.new(color.gray, 50)),
      frameWidth: 3,
      borderWidth: 1,
      cells: [{ column: 0, row: 0, text, textColor: FG, textSize: "auto" }]
    });
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    // a line or a label with an na coordinate is not drawn
    lines: lines.filter((l) => !Number.isNaN(l.x1) && !Number.isNaN(l.y1) && !Number.isNaN(l.y2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: l.color,
      ...l.dashed ? { style: "dashed" } : {}
    })),
    labels: labels.filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: l.textColor,
      style: l.style,
      size: l.size
    })),
    tables,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Long Alert", message: "Long Signal" },
  { id: "alert1", title: "Short Alert", message: "Short Signal" },
  { id: "alert2", title: "Long TP Alert", message: "Long TP" },
  { id: "alert3", title: "Short TP Alert", message: "Short TP" }
];
var SuperBollingerTrend = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SuperBollingerTrend,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
