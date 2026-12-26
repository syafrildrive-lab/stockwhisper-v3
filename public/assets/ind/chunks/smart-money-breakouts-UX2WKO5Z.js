import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/smart-money-breakouts.ts
import { ta, math, str, array, color, Series } from "oakscriptjs";
var defaultInputs = {
  period: 20,
  candleType: "Wicks",
  rr1: 1.1,
  slType: "Close",
  showSL: false,
  linestyle: "Dashed",
  bull: "#028545",
  bear: "#F60707"
};
var CORE = "\u279E Core Settings \u{1F538}";
var inputConfig = [
  { id: "period", type: "int", title: "Length", defval: 20, group: CORE },
  { id: "candleType", type: "string", title: "Type \u279E", defval: "Wicks", options: ["Wicks", "Body"], group: CORE },
  { id: "rr1", type: "float", title: "RR Ratio", defval: 1.1, step: 0.1, group: CORE },
  { id: "slType", type: "string", title: "SL Type", defval: "Close", options: ["Close", "High/Low"], group: CORE },
  { id: "showSL", type: "bool", title: "Show SL", defval: false, group: CORE },
  { id: "linestyle", type: "string", title: "Line Style", defval: "Dashed", options: ["Solid", "Dashed", "Dotted"], group: CORE, inline: "Line" },
  { id: "bull", type: "color", title: "", defval: "#028545", group: CORE, inline: "Line" },
  { id: "bear", type: "color", title: "", defval: "#F60707", group: CORE, inline: "Line" }
];
var plotConfig = [];
var metadata = {
  title: "Smart Money Breakouts [ChartPrime]",
  shortTitle: "Smart Money Breakouts [ChartPrime]",
  overlay: true
};
var GREEN = "#028545";
var TAIL = "#148D9A";
var RED = "#F60707";
var GREEN_2 = "#026A59";
var IDLE = "#343436";
var WICK = "#676363";
var LIME = "#00E676";
var OFF = String(color.new("#FF5252", 100));
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const period = Math.trunc(cfg.period);
  const wicks = cfg.candleType === "Wicks";
  const slOnClose = cfg.slType === "Close";
  const styleSwitch = cfg.linestyle === "Dashed" ? "dashed" : cfg.linestyle === "Dotted" ? "dotted" : "solid";
  const atr = ta.rma(ta.tr(bars, true), 14).toArray();
  const PH = ta.pivothigh(new Series(bars, (b) => b.high), period, period).toArray();
  const PL = ta.pivotlow(new Series(bars, (b) => b.low), period, period).toArray();
  const held = /* @__PURE__ */ new Set();
  const lines = [];
  const labels = [];
  const add = (list, o) => {
    list.push(o);
    if (list.length > MAX_OBJECTS + 5) {
      for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
        if (held.has(list[k]))
          k++;
        else
          list.splice(k, 1);
      }
    }
    return o;
  };
  const hold = (before, now) => {
    if (before)
      held.delete(before);
    held.add(now);
    return now;
  };
  const score = [0, 0];
  let updatedHigh = NaN;
  let updatedLow = NaN;
  let shortTrade = false;
  let tradeIsOn = false;
  let longTrade = false;
  let highIndex = NaN;
  let lowIndex = NaN;
  let phActive = false;
  let plActive = false;
  let hBreak = false;
  let tpLine = null;
  let slLine = null;
  let lab = null;
  let TP = 0;
  let SL = 0;
  let fixPH = NaN;
  let fixPL = NaN;
  const barColors = [];
  const bgColors = [];
  const candles = [];
  const bgBear = String(color.rgb(136, 4, 15, 90));
  const bgBull = String(color.rgb(8, 191, 158, 90));
  const longFlags = [];
  const shortFlags = [];
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    let BUY = false;
    let SELL = false;
    const volume = { total: [], green: [], red: [], scr: [] };
    const volCal = (index) => {
      const count = Math.abs(index - i);
      for (let k = 0; k <= count - 1; k++)
        volume.scr.push(i - k >= 0 ? bars[i - k].close : NaN);
      for (let k = 0; k <= volume.scr.length - 1; k++) {
        const b = i - k >= 0 ? bars[i - k] : null;
        const open = b ? b.open : NaN;
        const vol = b ? b.volume ?? NaN : NaN;
        if (gt(volume.scr[k], open))
          volume.green.push(vol);
        if (lt(volume.scr[k], open))
          volume.red.push(vol);
        volume.total.push(vol);
      }
      const greenRatio = math.round(array.sum(volume.green) / array.sum(volume.total) * 100, 2);
      const redRatio = math.round(array.sum(volume.red) / array.sum(volume.total) * 100, 2);
      return gt(greenRatio, 55) ? "\u{1F7E2}" : gt(redRatio, 55) ? "\u{1F534}" : "\u{1F7E1}";
    };
    const x2 = bar.low - (atr[i] ?? NaN) * 1.5;
    const xz = (atr[i] ?? NaN) * 1.5 + bar.high;
    const longDiffSL2 = Math.abs(bar.close - xz);
    const longDiffSL = Math.abs(bar.close - x2);
    const ph = PH[i] ?? NaN;
    const pl = PL[i] ?? NaN;
    const scrHigh = wicks ? bar.high : bar.close;
    const scrLow = wicks ? bar.low : bar.close;
    const fixPH1 = fixPH;
    if (!isNaN(ph))
      fixPH = ph;
    if (Math.abs(fixPH - fixPH1) > EPS) {
      updatedHigh = ph;
      phActive = true;
      highIndex = i - period;
    }
    const fixPL1 = fixPL;
    if (!isNaN(pl))
      fixPL = pl;
    if (Math.abs(fixPL - fixPL1) > EPS) {
      updatedLow = pl;
      plActive = true;
      lowIndex = i - period;
    }
    if (gt(scrHigh, updatedHigh) && phActive) {
      BUY = true;
      phActive = false;
    }
    if (lt(scrLow, updatedLow) && plActive) {
      SELL = true;
      plActive = false;
    }
    if (BUY && !tradeIsOn) {
      const sign = volCal(highIndex);
      add(lines, { x1: highIndex, y1: updatedHigh, x2: i, y2: updatedHigh, color: cfg.bull, style: styleSwitch, width: 2 });
      add(labels, {
        x: Math.floor(i - (i - highIndex) / 2),
        y: updatedHigh,
        text: (!hBreak ? "CHoCH\n" : "BOS\n") + sign,
        color: OFF,
        textColor: "#FFFFFF",
        style: "label_down",
        size: "tiny"
      });
      add(labels, { x: i, y: bar.low, text: "", color: LIME, style: "label_up", size: "small", yloc: "belowbar" });
      hBreak = true;
    }
    if (SELL && !tradeIsOn) {
      const sign = volCal(lowIndex);
      add(lines, { x1: lowIndex, y1: updatedLow, x2: i, y2: updatedLow, color: cfg.bear, style: styleSwitch, width: 2 });
      add(labels, {
        x: Math.floor(i - (i - lowIndex) / 2),
        y: updatedLow,
        text: (hBreak ? "CHoCH\n" : "BOS\n") + sign,
        color: OFF,
        textColor: "#FFFFFF",
        style: "label_up",
        size: "tiny"
      });
      add(labels, { x: i, y: bar.low, text: "", color: RED, style: "label_down", size: "small", yloc: "abovebar" });
      hBreak = false;
    }
    const long = BUY && !tradeIsOn;
    const short = SELL && !tradeIsOn;
    const tradeFire = long || short;
    longFlags.push(long);
    shortFlags.push(short);
    if (long && !tradeIsOn) {
      longTrade = true;
      shortTrade = false;
    }
    if (short && !tradeIsOn) {
      longTrade = false;
      shortTrade = true;
    }
    if (tradeFire && !tradeIsOn) {
      TP = long ? bar.close + cfg.rr1 * longDiffSL : bar.close - cfg.rr1 * longDiffSL2;
      SL = long ? bar.close - longDiffSL : bar.close + longDiffSL2;
      tradeIsOn = true;
      add(lines, { x1: i, y1: long ? bar.high : bar.low, x2: i, y2: TP, color: TAIL, style: "dashed", width: 2 });
      tpLine = hold(tpLine, add(lines, { x1: i, y1: TP, x2: i + 2, y2: TP, color: TAIL, style: "dashed", width: 1 }));
      if (cfg.showSL) {
        slLine = hold(slLine, add(lines, { x1: i, y1: SL, x2: i + 2, y2: SL, color: RED, style: "dashed", width: 1 }));
      }
      lab = hold(lab, add(labels, {
        x: i,
        y: TP,
        text: "Target",
        color: TAIL,
        textColor: "#FFFFFF",
        style: "label_left",
        size: "small"
      }));
    }
    if (tradeIsOn) {
      if (tpLine)
        tpLine.x2 = i;
      if (lab)
        lab.x = i + 1;
      if (cfg.showSL && slLine)
        slLine.x2 = i;
    }
    const stopped = () => {
      score[1] += 1;
      if (lab) {
        lab.color = String(color.new(RED, 70));
        lab.tooltip = "Stoploss Hit : " + str.tostring(math.round_to_mintick(SL, mintick));
      }
      tradeIsOn = false;
    };
    const won = () => {
      if (lab)
        lab.color = GREEN;
      score[0] += 1;
      tradeIsOn = false;
    };
    if (longTrade && tradeIsOn) {
      if (ge(bar.high, TP))
        won();
      if (le(slOnClose ? bar.close : bar.low, SL))
        stopped();
    } else if (shortTrade && tradeIsOn) {
      if (le(bar.low, TP))
        won();
      if (ge(slOnClose ? bar.close : bar.high, SL))
        stopped();
    }
    const bearCon = tradeIsOn && shortTrade;
    const bullCon = tradeIsOn && longTrade;
    const c = bearCon ? RED : bullCon ? GREEN_2 : IDLE;
    barColors.push({ time: bar.time, color: c });
    candles.push({ time: bar.time, open: bar.open, high: bar.high, low: bar.low, close: bar.close, color: c, wickColor: WICK, borderColor: c });
    if (bearCon || bullCon)
      bgColors.push({ time: bar.time, color: bearCon ? bgBear : bgBull });
  }
  const table = {
    position: "top_right",
    columns: 3,
    rows: 3,
    bgColor: String(color.new("#787B86", 80)),
    cells: n > 0 ? [
      { column: 0, row: 0, text: "Winning Trades", textColor: "#A3A3B1", textSize: "auto" },
      { column: 1, row: 0, text: str.tostring(score[0]), textColor: "#08C09B", textSize: "auto" },
      { column: 0, row: 1, text: "Losing Trades", textColor: "#A3A3B1", textSize: "auto" },
      { column: 1, row: 1, text: str.tostring(score[1]), textColor: "#CD0202", textSize: "auto" }
    ] : []
  };
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors,
    bgColors,
    plotCandles: { plotcandle0: candles },
    // a line with an na price is not drawn
    lines: lines.filter((l) => !isNaN(l.y1) && !isNaN(l.y2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: l.color,
      style: l.style,
      width: l.width
    })),
    labels: labels.filter((l) => !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      ...l.textColor ? { textColor: l.textColor } : {},
      style: l.style,
      size: l.size,
      ...l.yloc ? { yloc: l.yloc } : {},
      ...l.tooltip ? { tooltip: l.tooltip } : {}
    })),
    tables: [table],
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "BUY", message: "Alert Fired!" },
  { id: "alert1", title: "Sell", message: "Alert Fired!" }
];
var SmartMoneyBreakouts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmartMoneyBreakouts,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
