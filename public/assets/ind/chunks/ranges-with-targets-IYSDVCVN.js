import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  periodStarts
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ranges-with-targets.ts
import { ta, math, str, color, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  filter: false,
  target: 1.3,
  slType: "Close",
  risk: 100,
  showSL: false,
  lineStyle: "Dashed",
  bull: "#04BF65",
  bear: "#F60707"
};
var CORE = "\u279E Core Settings \u{1F538}";
var inputConfig = [
  { id: "filter", type: "bool", title: "ATR Body Filter", defval: false, group: CORE },
  { id: "target", type: "float", title: "Target", defval: 1.3, step: 0.1, group: CORE, tooltip: "Target And stop Multiplyer" },
  { id: "slType", type: "string", title: "SL Type", defval: "Close", options: ["Close", "High/Low"], group: CORE, tooltip: "Activate SL on candle close or high/low" },
  { id: "risk", type: "float", title: "Risk Per Trade (USD)", defval: 100, group: CORE },
  { id: "showSL", type: "bool", title: "Show SL", defval: false, group: CORE },
  { id: "lineStyle", type: "string", title: "Line Style", defval: "Dashed", options: ["Solid", "Dashed", "Dotted"], group: CORE, inline: "Line" },
  { id: "bull", type: "color", title: "", defval: "#04BF65", group: CORE, inline: "Line" },
  { id: "bear", type: "color", title: "", defval: "#F60707", group: CORE, inline: "Line" }
];
var plotConfig = [];
var metadata = {
  title: "Ranges with Targets [ChartPrime]",
  shortTitle: "Ranges with Targets [ChartPrime]",
  overlay: true
};
var MAX_OBJECTS = 500;
var GREEN = String(color.rgb(4, 191, 101));
var TAIL = String(color.rgb(20, 141, 154));
var RED = String(color.rgb(246, 7, 7));
var DARK_GREEN = String(color.rgb(2, 106, 89));
var NEUTRAL = String(color.rgb(52, 52, 54));
var WICK = String(color.rgb(103, 99, 99));
var RED_70 = String(color.new(RED, 70));
var BG_BEAR = String(color.rgb(136, 4, 15, 90));
var BG_BULL = String(color.rgb(8, 191, 158, 90));
var RANGE_COLOR = "#5c439a";
var TABLE_BG = String(color.new("#787B86", 80));
var TITLE_TEXT = "#a3a3b1";
var LOSS_TEXT = "#cd0202";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const MINTICK = mintickOf(chart);
  const slOnClose = cfg.slType === "Close";
  const meta = { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay };
  if (n === 0) {
    return { metadata: meta, plots: {}, lines: [], labels: [], linefills: [], tables: [], barColors: [], bgColors: [], plotCandles: { candles: [] }, alerts: alertStates(alertConditions, bars, []) };
  }
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const starts = periodStarts(bars, "D", chart);
  const atr5 = cfg.filter ? A(ta.atr(bars, 5)) : [];
  const lowest5 = A(ta.lowest(new Series(bars, (b) => b.low), 5));
  const highest10 = A(ta.highest(new Series(bars, (b) => b.high), 10));
  const lines = [];
  const labels = [];
  let res = null;
  let sup = null;
  let tpLine = null;
  let slLine = null;
  let lab = null;
  const newLine = (x1, y1, x2, y2, css, width, dashed) => {
    const o = { x1, y1, x2, y2, color: css, width, dashed, deleted: false };
    lines.push(o);
    if (lines.length > MAX_OBJECTS + 5) {
      for (let k = 0; k < lines.length && lines.length > MAX_OBJECTS; ) {
        const l = lines[k];
        if (l === res || l === sup || l === tpLine || l === slLine)
          k++;
        else
          lines.splice(k, 1)[0].deleted = true;
      }
    }
    return o;
  };
  const newLabel = (x, y) => {
    const o = { x, y, color: TAIL, tooltip: "", deleted: false };
    labels.push(o);
    if (labels.length > MAX_OBJECTS + 5) {
      for (let k = 0; k < labels.length && labels.length > MAX_OBJECTS; ) {
        if (labels[k] === lab)
          k++;
        else
          labels.splice(k, 1)[0].deleted = true;
      }
    }
    return o;
  };
  const ATR_LEN = 30;
  let atrPrev = NaN;
  let atrSum = 0;
  let atrCount = 0;
  const volHistory = new Array(n).fill(NaN);
  let volLast = NaN;
  const volAdj = (i) => {
    const b = bars[i];
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    const tr = Number.isNaN(prevClose) ? b.high - b.low : Math.max(b.high - b.low, Math.abs(b.high - prevClose), Math.abs(b.low - prevClose));
    let atr = NaN;
    if (Number.isNaN(atrPrev)) {
      atrSum += tr;
      atrCount += 1;
      if (atrCount === ATR_LEN)
        atr = atrSum / ATR_LEN;
    } else {
      atr = (tr + (ATR_LEN - 1) * atrPrev) / ATR_LEN;
    }
    atrPrev = atr;
    volLast = Number.isNaN(atr) ? NaN : Math.min(atr * 0.3, b.close * (0.3 / 100));
    return (i >= 20 ? volHistory[i - 20] : NaN) / 2;
  };
  let scr = 0;
  let resPrice = 0;
  let tradeOn = false;
  let shortTrade = false;
  let tradeIsOn = false;
  let longTrade = false;
  let tp = 0;
  let sl = 0;
  const score = [0, 0];
  const crossOver = callsite.crossover();
  const crossUnder = callsite.crossunder();
  const stopText = () => "Stoploss Hit : " + str.tostring(math.round_to_mintick(sl, MINTICK));
  const barColors = [];
  const bgColors = [];
  const candles = [];
  const longFlags = [];
  const shortFlags = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const time = b.time;
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    const bodyCon = i > 100;
    const bodyCon1 = cfg.filter ? lt(Math.abs(b.close - b.open), atr5[i] * 1) : true;
    if (i > 0 && starts[i] !== starts[i - 1] && !tradeIsOn) {
      const atr = volAdj(i);
      scr = (b.high + b.low) / 2 - atr * 15;
      tradeOn = true;
      resPrice = scr + atr * 25;
      res = newLine(i, resPrice, i, resPrice, RANGE_COLOR, 1, false);
      sup = newLine(i, scr, i, scr, RANGE_COLOR, 1, false);
    }
    volHistory[i] = volLast;
    if (tradeOn && res && sup) {
      if (!res.deleted)
        res.x2 = i;
      if (!sup.deleted)
        sup.x2 = i;
    }
    const buy = crossOver(prevClose, resPrice) && bodyCon && bodyCon1;
    const sell = crossUnder(prevClose, scr) && bodyCon && bodyCon1;
    if (res && sup) {
      res.other = sup;
      res.fill = String(color.new(color.from_gradient(b.close, lowest5[i], highest10[i], "#3a6186", "#89253e"), 80));
    }
    const longDiffSL2 = Math.abs(b.close - resPrice);
    const longDiffSL = Math.abs(b.close - scr);
    const long = buy && !tradeIsOn;
    const short = sell && !tradeIsOn;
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
      tp = long ? b.close + cfg.target * longDiffSL : b.close - cfg.target * longDiffSL2;
      sl = long ? b.close - longDiffSL : b.close + longDiffSL2;
      tradeIsOn = true;
      newLine(i, long ? b.high : b.low, i, tp, TAIL, 2, true);
      tpLine = newLine(i, tp, i + 2, tp, TAIL, 1, true);
      if (cfg.showSL)
        slLine = newLine(i, sl, i + 2, sl, RED, 1, true);
      lab = newLabel(i, tp);
    }
    if (tradeIsOn) {
      if (tpLine && !tpLine.deleted)
        tpLine.x2 = i;
      if (lab && !lab.deleted)
        lab.x = i + 1;
      if (cfg.showSL && slLine && !slLine.deleted)
        slLine.x2 = i;
    }
    if (longTrade && tradeIsOn) {
      if (ge(b.high, tp)) {
        if (lab && !lab.deleted)
          lab.color = GREEN;
        score[0] += 1;
        tradeIsOn = false;
      }
      if (le(slOnClose ? b.close : b.low, sl)) {
        score[1] += 1;
        if (lab && !lab.deleted) {
          lab.color = RED_70;
          lab.tooltip = stopText();
        }
        tradeIsOn = false;
      }
    } else if (shortTrade && tradeIsOn) {
      if (le(b.low, tp)) {
        if (lab && !lab.deleted)
          lab.color = GREEN;
        score[0] += 1;
        tradeIsOn = false;
      }
      if (ge(slOnClose ? b.close : b.high, sl)) {
        score[1] += 1;
        if (lab && !lab.deleted) {
          lab.color = RED_70;
          lab.tooltip = stopText();
        }
        tradeIsOn = false;
      }
    }
    const bearCon = tradeIsOn && shortTrade;
    const bullCon = tradeIsOn && longTrade;
    const css = bearCon ? RED : bullCon ? DARK_GREEN : NEUTRAL;
    barColors.push({ time, color: css });
    candles.push({ time, open: b.open, high: b.high, low: b.low, close: b.close, color: css, wickColor: WICK, borderColor: css });
    if (bearCon || bullCon)
      bgColors.push({ time, color: bearCon ? BG_BEAR : BG_BULL });
  }
  const grossP = score[0] * (cfg.risk * cfg.target);
  const grossL = score[1] * cfg.risk;
  const pnl = grossP - grossL;
  const cell = (column, row, text, textColor) => ({ column, row, text, textColor, textSize: "auto" });
  const tables = [{
    position: "top_right",
    columns: 6,
    rows: 6,
    bgColor: TABLE_BG,
    cells: [
      cell(0, 0, "Winning Trades", TITLE_TEXT),
      cell(1, 0, str.tostring(score[0]), "#08c09b"),
      cell(0, 1, "Losing Trades", TITLE_TEXT),
      cell(1, 1, str.tostring(score[1]), LOSS_TEXT),
      cell(0, 2, "Gross Profit", TITLE_TEXT),
      cell(1, 2, str.tostring(grossP), gt(grossP, 0) ? "#1eddd4" : LOSS_TEXT),
      cell(0, 3, "Gross Loss", TITLE_TEXT),
      cell(1, 3, str.tostring(-grossL), LOSS_TEXT),
      cell(0, 4, "Final PNL", TITLE_TEXT),
      cell(1, 4, str.tostring(pnl), "#ba7726")
    ]
  }];
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const drawn = (l) => !Number.isNaN(l.y1) && !Number.isNaN(l.y2);
  const lineOf = (l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: l.color,
    ...l.width !== 1 ? { width: l.width } : {},
    ...l.dashed ? { style: "dashed" } : {}
  });
  return {
    metadata: meta,
    plots: {},
    lines: lines.filter(drawn).map(lineOf),
    labels: labels.map((l) => ({
      time: T(l.x),
      price: l.y,
      text: "Target",
      color: l.color,
      textColor: "#FFFFFF",
      style: "label_left",
      size: "small",
      ...l.tooltip ? { tooltip: l.tooltip } : {}
    })),
    linefills: lines.filter((l) => l.fill !== void 0 && l.other && !l.other.deleted && drawn(l) && drawn(l.other)).map((l) => ({ line1: lineOf(l), line2: lineOf(l.other), color: l.fill })),
    tables,
    barColors,
    bgColors,
    plotCandles: { candles },
    // alertcondition(Long, "BUY") / alertcondition(Short, "Sell")
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "BUY", message: "Alert Fired!" },
  { id: "alert1", title: "Sell", message: "Alert Fired!" }
];
var RangesWithTargets = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RangesWithTargets,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
