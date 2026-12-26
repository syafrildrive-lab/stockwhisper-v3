import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/smart-money-breakout-signals.ts
import { ta, Series, color, str, callsite, barTime } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  swingSize: 25,
  bosConfType: "Candle Close",
  choch: true,
  bull: "#00ffbb",
  bear: "#ff1100"
};
var inputConfig = [
  {
    id: "swingSize",
    type: "int",
    title: "Market Structure Time-Horizon",
    defval: 25,
    group: "Inputs",
    tooltip: "Defines the number of candles used to determine market structure. Larger values smooth out market structure changes but may delay signals."
  },
  {
    id: "bosConfType",
    type: "string",
    title: "BOS Confirmation Type",
    defval: "Candle Close",
    options: ["Candle Close", "Wicks"],
    group: "Inputs",
    tooltip: "Specifies whether a candle close or a wick surpassing the previous swing point is used to confirm a Break of Structure (BOS)."
  },
  {
    id: "choch",
    type: "bool",
    title: "Show CHoCH",
    defval: true,
    group: "Inputs",
    tooltip: "Enables or disables the display of Change of Character (CHoCH) labels, highlighting the first structural break against the trend."
  },
  {
    id: "bull",
    type: "color",
    title: "Bullish Color",
    defval: "#00ffbb",
    group: "Visualization",
    tooltip: "Sets the color used to represent bullish signals and breakout lines."
  },
  {
    id: "bear",
    type: "color",
    title: "Bearish Color",
    defval: "#ff1100",
    group: "Visualization",
    tooltip: "Sets the color used to represent bearish signals and breakout lines."
  }
];
var plotConfig = [];
var metadata = {
  title: "Smart Money Breakout Signals [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Smart Money Breakout",
  overlay: true
};
var MAX_LINES = 50;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function register(list, obj, max) {
  list.push(obj);
  if (list.length > max + 5) {
    for (const old of list.splice(0, list.length - max))
      old.dead = true;
  }
  return obj;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { swingSize, bull, bear } = cfg;
  const closeConfirms = cfg.bosConfType === "Candle Close";
  const chartFg = foregroundColorOf(chart);
  const chartBg = backgroundColorOf(chart);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const alertCalls = [];
  const bullFlags = [];
  const bearFlags = [];
  const pivHi = A(ta.pivothigh(S(bars.map((b) => b.high)), swingSize, swingSize));
  const pivLo = A(ta.pivotlow(S(bars.map((b) => b.low)), swingSize, swingSize));
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const grey = String(color.new("#787B86", 40));
  const bull40 = String(color.new(bull, 40));
  const bear40 = String(color.new(bear, 40));
  const targetColors = (base) => [70, 50, 30].map((t) => String(color.new(base, t)));
  const labelBg = String(color.rgb(0, 0, 0, 100));
  const allLines = [];
  const allLabels = [];
  const fills = [];
  const targets = [[], [], []];
  const markers = [];
  const barColors = [];
  let prevHigh = NaN;
  let prevLow = NaN;
  let prevHighIndex = NaN;
  let prevLowIndex = NaN;
  let highActive = false;
  let lowActive = false;
  let prevBreakoutDir = 0;
  let active = 0;
  let active1 = 0;
  let active2 = 0;
  let tp = 0;
  let tp1 = 0;
  let tp2 = 0;
  let sl = 0;
  let total = 0;
  let tp1s = 0;
  let tp2s = 0;
  let tp3s = 0;
  let triggerBefore = NaN;
  let activeBefore = NaN;
  const newLine = (x1, x2, y, lineColor, style) => register(allLines, { dead: false, x1, x2, y, color: lineColor, style }, MAX_LINES);
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    if (!Number.isNaN(pivHi[i])) {
      prevHigh = pivHi[i];
      highActive = true;
      prevHighIndex = i - swingSize;
    }
    if (!Number.isNaN(pivLo[i])) {
      prevLow = pivLo[i];
      lowActive = true;
      prevLowIndex = i - swingSize;
    }
    let highBroken = false;
    let lowBroken = false;
    if (gt(closeConfirms ? bar.close : bar.high, prevHigh) && highActive) {
      highBroken = true;
      highActive = false;
    }
    if (gt(prevLow, closeConfirms ? bar.close : bar.low) && lowActive) {
      lowBroken = true;
      lowActive = false;
    }
    bullFlags.push(highBroken);
    bearFlags.push(lowBroken);
    if (highBroken)
      alertCalls.push({ time: bar.time, message: "Bullish Breakout Detected", freq: "once_per_bar" });
    if (lowBroken)
      alertCalls.push({ time: bar.time, message: "Bearish Breakout Detected", freq: "once_per_bar" });
    let length = 0;
    if (highBroken) {
      newLine(prevHighIndex, i, prevHigh, bull, "solid");
      register(allLabels, {
        dead: false,
        data: {
          time: barTime(bars, Math.floor(i - (i - prevHighIndex) / 2)),
          price: prevHigh,
          text: prevBreakoutDir === -1 && cfg.choch ? "CHoCH" : "BOS",
          color: labelBg,
          textColor: bull,
          size: "tiny",
          forceOverlay: true
        }
      }, MAX_LABELS);
      prevBreakoutDir = 1;
      length = i - prevHighIndex;
    }
    if (lowBroken) {
      newLine(prevLowIndex, i, prevLow, bear, "solid");
      register(allLabels, {
        dead: false,
        data: {
          time: barTime(bars, Math.floor(i - (i - prevLowIndex) / 2)),
          price: prevLow,
          text: prevBreakoutDir === 1 && cfg.choch ? "CHoCH" : "BOS",
          color: labelBg,
          textColor: bear,
          style: "label_up",
          size: "tiny",
          forceOverlay: true
        }
      }, MAX_LABELS);
      prevBreakoutDir = -1;
      length = i - prevLowIndex;
    }
    const x = Math.max(1, length);
    const dist = (highestSite(bar.high, x) - lowestSite(bar.low, x)) / 3;
    let trigger = 0;
    const open = (direction, level, from, base) => {
      active = direction;
      active1 = direction;
      active2 = direction;
      trigger = 1;
      total += 1;
      tp = level + direction * dist;
      tp1 = level + direction * dist * 2 / 3;
      tp2 = level + direction * dist * 1 / 3;
      sl = level - direction * dist;
      const colors = targetColors(base);
      [tp, tp1, tp2].forEach((y, k) => targets[k].unshift(newLine(from, i, y, colors[k], "dashed")));
      fills.push({ line1: targets[0][0], line2: targets[1][0], color: String(color.new(base, 90)) });
    };
    if (highBroken)
      open(1, prevHigh, prevHighIndex, bull);
    if (lowBroken)
      open(-1, prevLow, prevLowIndex, bear);
    if (active === 1 && gt(bar.high, tp))
      tp1s += 1;
    if (active1 === 1 && gt(bar.high, tp1)) {
      tp2s += 1;
      active1 = 0;
    }
    if (active2 === 1 && gt(bar.high, tp2)) {
      tp3s += 1;
      active2 = 0;
    }
    if (active === -1 && gt(tp, bar.low))
      tp1s += 1;
    if (active1 === -1 && gt(tp1, bar.low)) {
      tp2s += 1;
      active1 = 0;
    }
    if (active2 === -1 && gt(tp2, bar.low)) {
      tp3s += 1;
      active2 = 0;
    }
    const ends = active === 1 && (gt(bar.high, tp) || gt(sl, bar.low)) || active === -1 && (gt(tp, bar.low) || gt(bar.high, sl));
    if (ends && !(trigger !== 0 && triggerBefore === 0))
      active = 0;
    const drop = active === 0 || active !== 0 && !Number.isNaN(activeBefore) && activeBefore !== 0 && trigger === 1;
    for (const list of targets) {
      if (list.length === 0)
        continue;
      if (drop)
        list.splice(Math.min(1, list.length - 1), 1);
      else if (!list[0].dead)
        list[0].x2 = i;
    }
    barColors.push({ time: bar.time, color: active === 0 ? grey : active === 1 ? bull40 : bear40 });
    if (highBroken)
      markers.push({ time: bar.time, position: "belowBar", shape: "labelUp", color: bull, size: "small" });
    if (lowBroken)
      markers.push({ time: bar.time, position: "aboveBar", shape: "labelDown", color: bear, size: "small" });
    triggerBefore = trigger;
    activeBefore = active;
  }
  const tables = [];
  if (n > 0) {
    const rate = (hits) => total > 0 ? str.format("{0,number,#.##}%", hits / total * 100) : "No Trades";
    const head = (column, row, text) => ({ column, row, text, textSize: "tiny", textColor: chartFg, textHAlign: "center" });
    const name = (row, text) => ({ column: 0, row, text, textSize: "tiny", textColor: chartFg });
    tables.push({
      position: "top_right",
      columns: 2,
      rows: 5,
      bgColor: chartBg,
      borderWidth: 1,
      borderColor: chartFg,
      frameColor: chartFg,
      frameWidth: 1,
      cells: [
        head(0, 0, "Smart Money Breakout Stats"),
        head(1, 0, "Value"),
        name(1, "Total Signals"),
        head(1, 1, str.tostring(total)),
        name(2, "TP1 Win Rate"),
        head(1, 2, rate(tp3s)),
        name(3, "TP2 Win Rate"),
        head(1, 3, rate(tp2s)),
        name(4, "TP3 Win Rate"),
        head(1, 4, rate(tp1s))
      ]
    });
  }
  const lineData = (ln) => ({
    time1: barTime(bars, ln.x1),
    price1: ln.y,
    time2: barTime(bars, ln.x2),
    price2: ln.y,
    color: ln.color,
    width: 1,
    style: ln.style,
    forceOverlay: true
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    lines: allLines.map(lineData),
    labels: allLabels.map((l) => l.data),
    // a fill between two lines that the count limit deleted is not drawn
    linefills: fills.filter((f) => !f.line1.dead && !f.line2.dead).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: f.color })),
    tables,
    alertCalls,
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Signal", message: "Alert Fired!" },
  { id: "alert1", title: "Bearish Signal", message: "Alert Fired!" }
];
var SmartMoneyBreakoutSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  SmartMoneyBreakoutSignals,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
