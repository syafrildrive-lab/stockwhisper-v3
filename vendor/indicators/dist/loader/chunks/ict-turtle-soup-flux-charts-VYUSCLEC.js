import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ict-turtle-soup-flux-charts.ts
import { ta, str, color, timeframe, Series } from "oakscriptjs";
var defaultInputs = {
  mssOffset: 10,
  higherTimeframe: "60",
  breakoutMethod: "Wick",
  entryMethod: "Classic",
  dbgTPSLVersion: "Default",
  showHL: false,
  showLiqGrabs: true,
  showTPSL: true,
  tpslMethod: "Dynamic",
  riskAmount: "Low",
  tpPercent: 0.3,
  slPercent: 0.4,
  backtestDisplayEnabled: true,
  backtestingLocation: "Top Center",
  fillBackgrounds: true,
  screenerColor: "#1B1F2B",
  highColor: "#4CAF50",
  lowColor: "#FF5252",
  textColor: "#FFFFFF",
  buyAlertEnabled: true,
  sellAlertEnabled: true,
  tpAlertEnabled: true,
  slAlertEnabled: true
};
var inputConfig = [
  { id: "mssOffset", type: "int", title: "MSS Swing Length", defval: 10, group: "General Configuration" },
  { id: "higherTimeframe", type: "timeframe", title: "Higher Timeframe", defval: "60", group: "General Configuration" },
  { id: "breakoutMethod", type: "string", title: "Breakout Method", defval: "Wick", options: ["Close", "Wick"], group: "General Configuration" },
  {
    id: "entryMethod",
    type: "string",
    title: "Entry Method",
    defval: "Classic",
    options: ["Classic", "Adaptive"],
    group: "General Configuration",
    tooltip: "The entry method for the indicator to use. Try changing this setting if you are getting poor results."
  },
  { id: "dbgTPSLVersion", type: "string", title: "TP / SL Layout", defval: "Default", options: ["Default", "Alternative"], group: "General Configuration" },
  { id: "showHL", type: "bool", title: "Show Liquidity Zones", defval: false, inline: "3", group: "General Configuration" },
  { id: "showLiqGrabs", type: "bool", title: "Liq Grabs", defval: true, inline: "3", group: "General Configuration" },
  { id: "showTPSL", type: "bool", title: "TP / SL", defval: true, inline: "3", group: "General Configuration" },
  { id: "tpslMethod", type: "string", title: "TP / SL Method", defval: "Dynamic", options: ["Dynamic", "Fixed"], group: "TP / SL" },
  {
    id: "riskAmount",
    type: "string",
    title: "Risk",
    defval: "Low",
    options: ["Highest", "High", "Normal", "Low", "Lowest"],
    group: "TP / SL",
    tooltip: "The risk amount when Dynamic TP / SL method is selected.\n\nDifferent assets may have different volatility so changing this setting may result in change of performance of the indicator."
  },
  { id: "tpPercent", type: "float", title: "Take Profit %", defval: 0.3, group: "TP / SL" },
  { id: "slPercent", type: "float", title: "Stop Loss %", defval: 0.4, group: "TP / SL" },
  { id: "backtestDisplayEnabled", type: "bool", title: "Enabled", defval: true, group: "Backtesting Dashboard" },
  { id: "backtestingLocation", type: "string", title: "Position", defval: "Top Center", options: ["Top Right", "Right Center", "Top Center"], group: "Backtesting Dashboard" },
  { id: "fillBackgrounds", type: "bool", title: "Fill Backgrounds", defval: true, group: "Backtesting Dashboard" },
  { id: "screenerColor", type: "color", title: "Background", defval: "#1B1F2B", inline: "1", group: "Backtesting Dashboard" },
  { id: "highColor", type: "color", title: "Buy", defval: "#4CAF50", inline: "colors", group: "Visuals" },
  { id: "lowColor", type: "color", title: "Sell", defval: "#FF5252", inline: "colors", group: "Visuals" },
  { id: "textColor", type: "color", title: "Text", defval: "#FFFFFF", inline: "colors", group: "Visuals" },
  { id: "buyAlertEnabled", type: "bool", title: "Buy Signal", defval: true, inline: "BS", group: "Alerts" },
  { id: "sellAlertEnabled", type: "bool", title: "Sell Signal", defval: true, inline: "BS", group: "Alerts" },
  { id: "tpAlertEnabled", type: "bool", title: "Take-Profit Signal", defval: true, inline: "TS", group: "Alerts" },
  { id: "slAlertEnabled", type: "bool", title: "Stop-Loss Signal ", defval: true, inline: "TS", group: "Alerts" }
];
var plotConfig = [];
var metadata = {
  title: "ICT Turtle Soup | Flux Charts",
  shortTitle: "Turtle Soup | Flux Charts",
  overlay: true
};
var MAX_DISTANCE_TO_LAST_BAR = 4900;
var ATR_LEN = 5;
var RR = 0.9;
var MAX_SHOWN = 125;
var OPEN_TRADE_BARS = 15;
var RED = "#FF5252";
var BLUE = "#2962FF";
var WHITE = "#FFFFFF";
var BLACK = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var POSITIONS = {
  "Top Right": "top_right",
  "Top Center": "top_center",
  "Right Center": "middle_right"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const markers = [];
  const lines = [];
  const boxes = [];
  const labels = [];
  const tables = [];
  const ticks = [[], [], [], []];
  const alertCalls = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines,
    boxes,
    labels,
    tables,
    alerts: alertStates(alertConditions, bars, ticks),
    alertCalls
  });
  if (n === 0)
    return result();
  const MINTICK = mintickOf(chart);
  const chartSeconds = timeframe.in_seconds(chartTimeframe(bars, chart));
  const htfSeconds = timeframe.in_seconds(cfg.higherTimeframe);
  if (htfSeconds <= chartSeconds)
    throw new Error("Higher timeframe must be higher than current timeframe.");
  const barLength = Math.trunc(htfSeconds / 60 / (chartSeconds / 60));
  const mssOffset = Math.trunc(cfg.mssOffset);
  const closeBreak = cfg.breakoutMethod === "Close";
  const classic = cfg.entryMethod === "Classic";
  const fixed = cfg.tpslMethod === "Fixed";
  const slATRMult = cfg.riskAmount === "Highest" ? 10 : cfg.riskAmount === "High" ? 6.5 : cfg.riskAmount === "Normal" ? 5.5 : cfg.riskAmount === "Low" ? 3.5 : cfg.riskAmount === "Lowest" ? 1.15 : 6.5;
  const arr = (s) => s.toArray().map((v) => v ?? NaN);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const atr = arr(ta.atr(bars, ATR_LEN));
  const high12 = arr(ta.highest(highS, barLength));
  const low12 = arr(ta.lowest(lowS, barLength));
  const highMSS = arr(ta.highest(highS, mssOffset));
  const lowMSS = arr(ta.lowest(lowS, mssOffset));
  const tsList = [];
  let lastTS = null;
  let highBreaks = 0;
  let lowBreaks = 0;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const drawBar = lastConfirmed ? last : last - 1;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const time = b.time;
    let buyAlertTick = false;
    let sellAlertTick = false;
    let tpAlertTick = false;
    let slAlertTick = false;
    if (i > last - MAX_DISTANCE_TO_LAST_BAR) {
      if (lastTS === null || !isNaN(lastTS.exitPrice)) {
        lastTS = {
          state: "Waiting For Liquidity Break",
          startTime: time,
          lastHour: i >= barLength ? bars[i - barLength].time : NaN,
          lastHourHigh: high12[i],
          lastHourLow: low12[i],
          brokenSweep: null,
          slTarget: NaN,
          tpTarget: NaN,
          entryType: null,
          entryTime: NaN,
          exitTime: NaN,
          entryPrice: NaN,
          exitPrice: NaN
        };
        tsList.unshift(lastTS);
      }
      const ts = lastTS;
      if (ts.state === "Waiting For Liquidity Break" && time > ts.startTime) {
        if (lt(closeBreak ? b.close : b.low, ts.lastHourLow)) {
          ts.brokenSweep = { startTime: ts.lastHour, endTime: time, price: ts.lastHourLow };
          ts.entryType = classic || highBreaks > lowBreaks ? "Long" : "Short";
          ts.state = "Waiting For Execution";
        } else if (gt(closeBreak ? b.close : b.high, ts.lastHourHigh)) {
          ts.brokenSweep = { startTime: ts.lastHour, endTime: time, price: ts.lastHourHigh };
          ts.entryType = classic || highBreaks <= lowBreaks ? "Short" : "Long";
          ts.state = "Waiting For Execution";
        }
      }
      if (ts.state === "Waiting For Execution" && ts.brokenSweep !== null && time > ts.brokenSweep.endTime) {
        const prevLow = i > 0 ? lowMSS[i - 1] : NaN;
        const prevHigh = i > 0 ? highMSS[i - 1] : NaN;
        if (ts.entryType === "Short") {
          if (lt(closeBreak ? b.close : b.low, prevLow)) {
            sellAlertTick = true;
            ts.state = "Entry Taken";
            ts.entryTime = time;
            ts.entryPrice = closeBreak ? b.close : prevLow;
            if (fixed) {
              ts.slTarget = ts.entryPrice * (1 + cfg.slPercent / 100);
              ts.tpTarget = ts.entryPrice * (1 - cfg.tpPercent / 100);
            } else {
              ts.slTarget = highMSS[i] + atr[i] * slATRMult;
              ts.tpTarget = ts.entryPrice - Math.abs(ts.entryPrice - ts.slTarget) * RR;
            }
          }
        } else if (gt(closeBreak ? b.close : b.high, prevHigh)) {
          buyAlertTick = true;
          ts.state = "Entry Taken";
          ts.entryTime = time;
          ts.entryPrice = closeBreak ? b.close : prevHigh;
          if (fixed) {
            ts.slTarget = ts.entryPrice * (1 - cfg.slPercent / 100);
            ts.tpTarget = ts.entryPrice * (1 + cfg.tpPercent / 100);
          } else {
            ts.slTarget = lowMSS[i] - atr[i] * slATRMult;
            ts.tpTarget = ts.entryPrice + Math.abs(ts.entryPrice - ts.slTarget) * RR;
          }
        }
      }
      if (ts.state === "Entry Taken") {
        const long = ts.entryType === "Long";
        const exit = (price, state) => {
          if (state === "Take Profit")
            tpAlertTick = true;
          else
            slAlertTick = true;
          ts.exitPrice = price;
          ts.exitTime = time;
          ts.state = state;
        };
        if (fixed) {
          if (long && ge((b.high / ts.entryPrice - 1) * 100, cfg.tpPercent)) {
            exit(ts.entryPrice * (1 + cfg.tpPercent / 100), "Take Profit");
            highBreaks += 1;
          }
          if (!long && le((b.low / ts.entryPrice - 1) * 100, -cfg.tpPercent)) {
            exit(ts.entryPrice * (1 - cfg.tpPercent / 100), "Take Profit");
            lowBreaks += 1;
          }
          if (long && le((b.low / ts.entryPrice - 1) * 100, -cfg.slPercent)) {
            exit(ts.entryPrice * (1 - cfg.slPercent / 100), "Stop Loss");
            highBreaks -= 1;
          }
          if (!long && ge((b.high / ts.entryPrice - 1) * 100, cfg.slPercent)) {
            exit(ts.entryPrice * (1 + cfg.slPercent / 100), "Stop Loss");
            lowBreaks -= 1;
          }
        } else {
          if (long && ge(b.high, ts.tpTarget)) {
            const hi = Math.max(ts.lastHourHigh, ts.tpTarget);
            exit(ge(b.high, hi) ? hi : Math.min(ts.lastHourHigh, ts.tpTarget), "Take Profit");
            highBreaks += 1;
          }
          if (!long && le(b.low, ts.tpTarget)) {
            const lo = Math.min(ts.lastHourLow, ts.tpTarget);
            exit(le(b.low, lo) ? lo : Math.max(ts.lastHourLow, ts.tpTarget), "Take Profit");
            lowBreaks += 1;
          }
          if (long && le(b.low, ts.slTarget)) {
            exit(ts.slTarget, "Stop Loss");
            highBreaks -= 1;
          }
          if (!long && ge(b.high, ts.slTarget)) {
            exit(ts.slTarget, "Stop Loss");
            lowBreaks -= 1;
          }
        }
      }
    }
    if (i >= (lastConfirmed ? last : last - 1)) {
      ticks[0][i] = buyAlertTick;
      ticks[1][i] = sellAlertTick;
      ticks[2][i] = tpAlertTick;
      ticks[3][i] = slAlertTick;
      const call = (on, message) => {
        if (on)
          alertCalls.push({ time, message, freq: "once_per_bar" });
      };
      call(buyAlertTick && cfg.buyAlertEnabled, "Buy Signal");
      call(sellAlertTick && cfg.sellAlertEnabled, "Sell Signal");
      call(tpAlertTick && cfg.tpAlertEnabled, "Take-Profit Signal");
      call(slAlertTick && cfg.slAlertEnabled, "Stop-Loss Signal");
    }
    if (lastTS !== null) {
      const ts = lastTS;
      const mark = (shape, above, col, text) => markers.push({
        time,
        position: above ? "aboveBar" : "belowBar",
        shape,
        color: col,
        text,
        textColor: cfg.textColor,
        size: "tiny"
      });
      if (ts.state === "Stop Loss" && time >= ts.exitTime) {
        mark("circle", ts.entryType !== "Long", RED, "SL");
        ts.state = "Done";
      }
      if (ts.state === "Take Profit") {
        mark("xcross", ts.entryType === "Long", BLUE, "TP");
        ts.state = "Done";
      }
    }
    if (i === drawBar) {
      const lblSize = "normal";
      const offset = atr[i] / 3;
      const endOpen = barTime(bars, i + OPEN_TRADE_BARS);
      const half = (c) => String(color.new(c, 50));
      const textBox = (x1, y, x2, text, bg) => ({
        time1: x1,
        price1: y + offset,
        time2: x2,
        price2: y - offset,
        text,
        textColor: cfg.textColor,
        borderWidth: 0,
        bgColor: half(bg),
        textSize: "small"
      });
      const dashed = (x1, y1, x2, y2, col) => ({
        time1: x1,
        price1: y1,
        time2: x2,
        price2: y2,
        color: col,
        style: "dashed"
      });
      const drawn = (...v) => v.every((x) => !isNaN(x));
      for (let k = 0; k <= Math.min(MAX_SHOWN, tsList.length - 1); k++) {
        const cur = tsList[k];
        const sweep = cur.brokenSweep;
        if (sweep !== null) {
          const buyside = eq(sweep.price, cur.lastHourHigh);
          if (cfg.showHL && drawn(sweep.startTime)) {
            const level = buyside ? cur.lastHourHigh : cur.lastHourLow;
            boxes.push(textBox(sweep.startTime, level, sweep.endTime, `TARGET LIQUIDITY (${cfg.higherTimeframe})`, buyside ? cfg.highColor : cfg.lowColor));
          }
          if (cfg.showLiqGrabs) {
            labels.push(buyside ? { time: sweep.endTime, price: b.high, text: "", yloc: "abovebar", style: "circle", size: "tiny", color: half(cfg.lowColor), textColor: BLACK } : { time: sweep.endTime, price: b.low, text: "", yloc: "belowbar", style: "circle", size: "tiny", color: half(cfg.highColor), textColor: BLACK });
          }
        }
        if (isNaN(cur.entryTime))
          continue;
        labels.push(cur.entryType === "Long" ? { time: cur.entryTime, price: b.close, text: "Buy", yloc: "belowbar", textColor: cfg.textColor, color: cfg.highColor, style: "label_up", size: lblSize } : { time: cur.entryTime, price: b.close, text: "Sell", yloc: "abovebar", textColor: cfg.textColor, color: cfg.lowColor, style: "label_down", size: lblSize });
        if (!cfg.showTPSL)
          continue;
        const endTime = isNaN(cur.exitTime) ? endOpen : cur.exitTime;
        if (cfg.dbgTPSLVersion === "Alternative") {
          boxes.push(textBox(cur.entryTime, cur.tpTarget, endTime, `TAKE PROFIT (${str.tostring(cur.tpTarget, "mintick", MINTICK)})`, cfg.highColor));
          boxes.push(textBox(cur.entryTime, cur.slTarget, endTime, `STOP LOSS (${str.tostring(cur.slTarget, "mintick", MINTICK)})`, cfg.lowColor));
        } else if (cfg.dbgTPSLVersion === "Default") {
          lines.push(dashed(cur.entryTime, cur.entryPrice, cur.entryTime, cur.tpTarget, cfg.highColor));
          lines.push(dashed(cur.entryTime, cur.tpTarget, endTime, cur.tpTarget, cfg.highColor));
          labels.push({ time: endTime, price: cur.tpTarget, text: "TP", textColor: cfg.textColor, color: half(cfg.highColor), style: "label_left", size: lblSize });
          lines.push(dashed(cur.entryTime, cur.entryPrice, cur.entryTime, cur.slTarget, cfg.lowColor));
          lines.push(dashed(cur.entryTime, cur.slTarget, endTime, cur.slTarget, cfg.lowColor));
          labels.push({ time: endTime, price: cur.slTarget, text: "SL", textColor: cfg.textColor, color: half(cfg.lowColor), style: "label_left", size: lblSize });
        }
      }
    }
  }
  if (cfg.backtestDisplayEnabled) {
    let totalProfitPercent = 0;
    let wins = 0;
    let losses = 0;
    const diffPercent = (val1, val2) => Math.abs(val1 - val2) / val2 * 100;
    for (const cur of tsList) {
      if (isNaN(cur.entryPrice))
        continue;
      let isSuccess = false;
      if (!isNaN(cur.exitPrice)) {
        if (cur.entryType === "Long" && gt(cur.exitPrice, cur.entryPrice) || cur.entryType === "Short" && lt(cur.exitPrice, cur.entryPrice)) {
          totalProfitPercent += Math.abs(diffPercent(cur.entryPrice, cur.exitPrice));
          isSuccess = true;
        } else {
          totalProfitPercent -= Math.abs(diffPercent(cur.entryPrice, cur.exitPrice));
        }
      }
      if (isSuccess)
        wins += 1;
      else
        losses += 1;
    }
    const total = wins + losses;
    const cells = [];
    const cell = (column, row, text) => cells.push({
      column,
      row,
      text,
      textColor: WHITE,
      bgColor: cfg.screenerColor,
      textSize: "auto"
    });
    cell(0, 0, "TS Backtesting");
    cell(0, 1, "Total Entries");
    cell(1, 1, str.tostring(total));
    cell(0, 2, "Wins");
    cell(1, 2, str.tostring(wins));
    cell(0, 3, "Losses");
    cell(1, 3, str.tostring(losses));
    cell(0, 4, "Winrate");
    cell(1, 4, `${str.tostring(100 * (wins / total), "#.##")}%`);
    cell(0, 5, "Average Profit");
    cell(1, 5, `${str.tostring(totalProfitPercent / total, "#.##")}%`);
    cell(0, 6, "Total Profit");
    cell(1, 6, `${str.tostring(totalProfitPercent, "#.##")}%`);
    tables.push({
      position: POSITIONS[cfg.backtestingLocation] ?? "top_center",
      columns: 2,
      rows: 10,
      cells,
      merges: [{ startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 }],
      bgColor: cfg.screenerColor,
      frameWidth: 2,
      frameColor: BLACK,
      borderWidth: 1,
      borderColor: BLACK
    });
  }
  return result();
}
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "" },
  { id: "alert1", title: "Sell Signal", message: "" },
  { id: "alert2", title: "Take-Profit Signal", message: "" },
  { id: "alert3", title: "Stop-Loss Signal", message: "" }
];
var hasAlertFunction = true;
var IctTurtleSoupFluxCharts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  IctTurtleSoupFluxCharts,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
