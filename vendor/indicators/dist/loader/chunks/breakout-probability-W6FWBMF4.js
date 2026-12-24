import {
  backgroundColorOf,
  foregroundColorOf,
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/breakout-probability.ts
import { color, compare, math, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  perc: 1,
  nbr: 5,
  upCol: "#4CAF50",
  dnCol: "#FF5252",
  fill: true,
  disableZero: true,
  showStats: true,
  alertTicker: true,
  alertPrice: true,
  alertBias: true,
  alertPercentage: true
};
var T1 = "The space between the levels can be adjusted with a percentage step. 1% means that each level is located 1% above/under the previous one.";
var T2 = "Set the number of levels you want to display.";
var T3 = "If a level got 0 % likelihood of being hit, the level is not displayed as default. Enable the option if you want to see all levels regardless of their values.";
var T4 = "Enable this option if you want to display the backtest statistics for that a new high or low is made.";
var TABLE_TIPS = [
  "Number of times price has reached the first highest percentage level",
  "Number of times price failed to reach the first highest percentage level",
  "Win/Loss ratio"
];
var ALERT_GROUP = "Any alert() function call";
var inputConfig = [
  { id: "perc", type: "float", title: "Percentage Step", defval: 1, min: 0, step: 0.1, group: "Settings", tooltip: T1 },
  { id: "nbr", type: "int", title: "Number of Lines", defval: 5, min: 1, max: 5, group: "Settings", tooltip: T2 },
  { id: "upCol", type: "color", title: "", defval: "#4CAF50", inline: "col" },
  { id: "dnCol", type: "color", title: "", defval: "#FF5252", inline: "col" },
  { id: "fill", type: "bool", title: "BG Color", defval: true, inline: "col" },
  { id: "disableZero", type: "bool", title: "Disable 0.00%", defval: true, group: "Settings", tooltip: T3 },
  { id: "showStats", type: "bool", title: "Show Statistic Panel", defval: true, group: "Settings", tooltip: T4 },
  { id: "alertTicker", type: "bool", title: "Ticker ID", defval: true, group: ALERT_GROUP },
  { id: "alertPrice", type: "bool", title: "High/Low Price", defval: true, group: ALERT_GROUP },
  { id: "alertBias", type: "bool", title: "Bullish/Bearish Bias", defval: true, group: ALERT_GROUP },
  { id: "alertPercentage", type: "bool", title: "Bullish/Bearish Percentage", defval: true, group: ALERT_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Breakout Probability (Expo)",
  shortTitle: "Breakout Probability (Expo)",
  overlay: true
};
var GREEN = "#4CAF50";
var RED = "#FF5252";
var GRAY = "#787B86";
var BLACK = "#363A45";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { perc, nbr, upCol, dnCol, fill, disableZero, showStats } = cfg;
  const alertBool = [cfg.alertTicker, cfg.alertPrice, cfg.alertBias, cfg.alertPercentage];
  const mintick = mintickOf(chart);
  const ticker = tickerOf(chart);
  const alertCalls = [];
  const n = bars.length;
  const chartBg = backgroundColorOf(chart);
  const chartFg = foregroundColorOf(chart);
  const total = Array.from({ length: 7 }, () => [0, 0, 0, 0]);
  const vals = Array.from({ length: 5 }, () => [0, 0, 0, 0]);
  let lineSlots = new Array(10).fill(null);
  let labelSlots = new Array(10).fill(null);
  let linefills = [];
  for (let b = 0; b < n; b++) {
    const bar = bars[b];
    const prev = b > 0 ? bars[b - 1] : void 0;
    const h1 = prev ? prev.high : NaN;
    const l1 = prev ? prev.low : NaN;
    const step = bar.close * (perc / 100);
    const green = prev !== void 0 && compare.gt(prev.close, prev.open);
    const red = prev !== void 0 && compare.lt(prev.close, prev.open);
    if (green)
      total[5][0] += 1;
    if (red)
      total[5][1] += 1;
    for (let i = 0; i < 5; i++) {
      const x = step * i;
      const [ghh, gll, rhh, rll] = total[i];
      const gtotal = total[5][0];
      const rtotal = total[5][1];
      const hh = compare.ge(bar.high, h1 + x);
      const ll = compare.le(bar.low, l1 - x);
      if (green && hh) {
        total[i][0] = ghh + 1;
        vals[i][0] = math.round((ghh + 1) / gtotal * 100, 2);
      }
      if (green && ll) {
        total[i][1] = gll + 1;
        vals[i][1] = math.round((gll + 1) / gtotal * 100, 2);
      }
      if (red && hh) {
        total[i][2] = rhh + 1;
        vals[i][2] = math.round((rhh + 1) / rtotal * 100, 2);
      }
      if (red && ll) {
        total[i][3] = rll + 1;
        vals[i][3] = math.round((rll + 1) / rtotal * 100, 2);
      }
    }
    const a1 = vals[0][0];
    const b1 = vals[0][1];
    const a2 = vals[0][2];
    const b2 = vals[0][3];
    if (alertBool.includes(true)) {
      for (let i = 0; i <= nbr - 1; i++) {
        const shown = !disableZero || (green ? compare.gt(Math.min(vals[i][0], vals[i][1]), 0) : compare.gt(Math.min(vals[i][2], vals[i][3]), 0));
        if (!shown)
          continue;
        const roundTick = (x) => math.round_to_mintick(x, mintick);
        const s1 = ticker;
        const s2 = "High Price: " + str.tostring(roundTick(h1)) + " | Low Price: " + str.tostring(roundTick(l1));
        const s3 = green ? compare.eq(Math.max(a1, b1), a1) ? "BULLISH" : "BEARISH" : compare.eq(Math.max(a2, b2), a2) ? "BULLISH" : "BEARISH";
        const s4 = green ? compare.eq(Math.max(a1, b1), a1) ? a1 : b1 : compare.eq(Math.min(a2, b2), a2) ? a2 : b2;
        const s5 = red ? compare.eq(Math.max(a2, b2), a2) ? a2 : b2 : compare.eq(Math.min(a1, b1), a1) ? a1 : b1;
        const strVals = [
          s1,
          s2,
          "BIAS: " + s3,
          "Percentage: High: " + str.tostring(s4, "percent") + " | Low: " + str.tostring(s5, "percent")
        ];
        const output = strVals.filter((_, x) => alertBool[x]);
        alertCalls.push({ time: bar.time, message: output.join("\n"), freq: "once_per_bar" });
      }
    }
    if (b === n - 1) {
      const time1 = prev ? prev.time : NaN;
      for (let i = 0; i <= nbr - 1; i++) {
        const shown = !disableZero || (green ? compare.gt(Math.min(vals[i][0], vals[i][1]), 0) : compare.gt(Math.min(vals[i][2], vals[i][3]), 0));
        if (shown) {
          const hi = h1 + step * i;
          const lo = l1 - step * i;
          const mkLine = (p, c) => ({ time1, price1: p, time2: bar.time, price2: p, color: c, width: 2 });
          const mkLabel = (p, c, r, v2) => ({
            time: barTime(bars, b + 1),
            price: p,
            text: str.tostring(vals[r][v2], "percent"),
            style: "label_left",
            color: String(color.new_color(BLACK, 100)),
            textColor: c
          });
          lineSlots[i] = mkLine(hi, upCol);
          lineSlots[5 + i] = mkLine(lo, dnCol);
          labelSlots[i] = mkLabel(hi, upCol, i, green ? 0 : 2);
          labelSlots[5 + i] = mkLabel(lo, dnCol, i, green ? 1 : 3);
        } else {
          lineSlots[i] = lineSlots[5 + i] = null;
          labelSlots[i] = labelSlots[5 + i] = null;
        }
      }
      for (let i = nbr; i < 5; i++) {
        lineSlots[i] = lineSlots[5 + i] = null;
        labelSlots[i] = labelSlots[5 + i] = null;
      }
      if (!prev) {
        lineSlots = lineSlots.map(() => null);
        labelSlots = labelSlots.map(() => null);
      }
      if (fill) {
        linefills = [];
        for (let i = 0; i <= 8; i++) {
          const get = lineSlots[i];
          const get1 = lineSlots[i + 1];
          const col = i > 4 ? color.new_color(dnCol, 80) : i === 4 ? color.new_color(GRAY, 100) : color.new_color(upCol, 80);
          if (get && get1)
            linefills.push({ line1: get, line2: get1, color: String(col) });
        }
      }
    }
    const v = green ? compare.eq(Math.max(a1, b1), a1) ? h1 : l1 : compare.eq(Math.max(a2, b2), a2) ? h1 : l1;
    if (compare.eq(v, h1)) {
      if (compare.ge(bar.high, v))
        total[6][0] += 1;
      else
        total[6][1] += 1;
    } else if (compare.le(bar.low, v))
      total[6][0] += 1;
    else
      total[6][1] += 1;
  }
  const table = {
    position: "top_right",
    columns: 2,
    rows: 3,
    cells: [],
    frameColor: String(color.new_color(GRAY, 50)),
    frameWidth: 3,
    borderColor: chartBg,
    borderWidth: -2
  };
  if (n > 0 && showStats) {
    const W = total[6][0];
    const L = total[6][1];
    const WR = math.round(W / (W + L) * 100, 2);
    const texts = [`WIN: ${str.tostring(W)}`, `LOSS: ${str.tostring(L)}`, `Profitability: ${str.tostring(WR, "percent")}`];
    const cols = [GREEN, RED, chartFg];
    for (let i = 0; i <= 2; i++) {
      table.cells.push({
        column: 0,
        row: i,
        text: texts[i],
        textHAlign: "center",
        bgColor: chartBg,
        textColor: cols[i],
        textSize: "auto",
        tooltip: TABLE_TIPS[i]
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: lineSlots.filter((l) => l !== null),
    labels: labelSlots.filter((l) => l !== null),
    linefills,
    tables: n > 0 ? [table] : [],
    alertCalls
  };
}
var BreakoutProbability = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  BreakoutProbability,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
