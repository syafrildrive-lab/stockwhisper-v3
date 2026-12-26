import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/lance-algo.ts
import {
  ta,
  str,
  color,
  math,
  Series,
  line,
  label,
  linefill,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var STRATEGIES = [
  "MANUAL",
  "UNIVERSAL 15m",
  "===============",
  "-------A-------",
  "-------B-------",
  "-------C-------",
  "-------D-------",
  "-------E-------",
  "-------F-------",
  "-------G-------",
  "-------H-------",
  "-------I-------",
  "-------J-------",
  "-------K-------",
  "-------L-------",
  "-------M-------",
  "-------N-------",
  "-------O-------",
  "-------P-------",
  "-------Q-------",
  "-------R-------",
  "-------S-------",
  "SOL 5m",
  "-------T-------",
  "-------U-------",
  "-------V-------",
  "-------W-------",
  "-------X-------",
  "-------Y-------",
  "-------Z-------"
];
var START_DATE = 16855776e5;
var defaultInputs = {
  strategy: "MANUAL",
  sensitivity: 18,
  startDate: START_DATE,
  showTpEntrySl: true,
  fillPositions: true,
  riskPercent: 1,
  breakEvenTarget: "1",
  initialDeposit: 1e3,
  fixedStop: false,
  slPercent: 0,
  tp1Percent: 1,
  tp1PercentFix: 40,
  tp2Percent: 2,
  tp2PercentFix: 30,
  tp3Percent: 3,
  tp3PercentFix: 20,
  tp4Percent: 4,
  tp4PercentFix: 10,
  showRsi: false,
  len: 14,
  overbought: 78,
  oversold: 22,
  showProfitPanel: true,
  showStrategyPanel: false,
  showOldPanel: false,
  showDevLabels: false
};
var G_POSITION = "POSITION";
var G_STOP = "STOPLOSS";
var G_TP = "TAKE PROFITS";
var G_RSI = "RSI";
var G_PANELS = "INFOPANELS";
var G_DEV = "DEVELOPER MODE";
var inputConfig = [
  {
    id: "strategy",
    type: "string",
    title: "STRATEGY",
    defval: "MANUAL",
    options: STRATEGIES,
    tooltip: "EN:\nTo manually configure the strategy, select MANUAL otherwise, changing the settings won't have any effect\nRU:\n\u0427\u0442\u043E\u0431\u044B \u043D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C \u0441\u0442\u0440\u0430\u0442\u0435\u0433\u0438\u044E \u0432\u0440\u0443\u0447\u043D\u0443\u044E, \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 MANUAL \u0432 \u043F\u0440\u043E\u0442\u0438\u0432\u043D\u043E\u043C \u0441\u043B\u0443\u0447\u0430\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A \u043D\u0435 \u0431\u0443\u0434\u0435\u0442 \u0438\u043C\u0435\u0442\u044C \u043D\u0438\u043A\u0430\u043A\u043E\u0433\u043E \u044D\u0444\u0444\u0435\u043A\u0442\u0430"
  },
  { id: "sensitivity", type: "float", title: "Sensitive", defval: 18, step: 0.1 },
  { id: "startDate", type: "time", title: "Start calculating date", defval: START_DATE },
  { id: "showTpEntrySl", type: "bool", title: "Show", defval: true, group: G_POSITION, inline: "2.1" },
  { id: "fillPositions", type: "bool", title: "Fill", defval: true, group: G_POSITION, inline: "2.1" },
  {
    id: "riskPercent",
    type: "float",
    title: "Risk %",
    defval: 1,
    step: 1,
    group: G_POSITION,
    tooltip: "EN:\nMaximum allowable loss % of the deposit per 1 trade\nRU:\n\u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u043E \u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u0430\u044F \u043F\u043E\u0442\u0435\u0440\u044F % \u043E\u0442 \u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0430 \u043D\u0430 1 \u0441\u0434\u0435\u043B\u043A\u0443"
  },
  { id: "breakEvenTarget", type: "string", title: "BE target", defval: "1", options: ["WITHOUT", "1", "2", "3"], group: G_POSITION },
  { id: "initialDeposit", type: "float", title: "Initial deposit", defval: 1e3, step: 100, group: G_POSITION },
  {
    id: "fixedStop",
    type: "bool",
    title: "Fixed stoploss %",
    defval: false,
    group: G_STOP,
    tooltip: "EN:\nIf choosed: stoploss will be calculated manually \nIf NOT choosed: stoploss will be calculated automatic\nRU:\n\u0415\u0441\u043B\u0438 \u0432\u044B\u0431\u0440\u0430\u043D\u043E: \u0441\u0442\u043E\u043F \u0431\u0443\u0434\u0435\u0442 \u0440\u0430\u0441\u0441\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C\u0441\u044F \u0432\u0440\u0443\u0447\u043D\u0443\u044E \n\u0415\u0441\u043B\u0438 \u041D\u0415 \u0432\u044B\u0431\u0440\u0430\u043D\u043E: \u0441\u0442\u043E\u043F \u0431\u0443\u0434\u0435\u0442 \u0440\u0430\u0441\u0441\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C\u0441\u044F \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438"
  },
  { id: "slPercent", type: "float", title: "SL %", defval: 0, step: 0.1, group: G_STOP },
  { id: "tp1Percent", type: "float", title: "TP 1", defval: 1, step: 0.05, min: 0, group: G_TP, inline: "2.2" },
  { id: "tp1PercentFix", type: "float", title: "Fix %", defval: 40, step: 5, group: G_TP, inline: "2.2" },
  { id: "tp2Percent", type: "float", title: "TP 2", defval: 2, step: 0.05, min: 0, group: G_TP, inline: "2.3" },
  { id: "tp2PercentFix", type: "float", title: "Fix %", defval: 30, step: 5, group: G_TP, inline: "2.3" },
  { id: "tp3Percent", type: "float", title: "TP 3", defval: 3, step: 0.05, min: 0, group: G_TP, inline: "2.4" },
  { id: "tp3PercentFix", type: "float", title: "Fix %", defval: 20, step: 5, group: G_TP, inline: "2.4" },
  { id: "tp4Percent", type: "float", title: "TP 4", defval: 4, step: 0.05, min: 0, group: G_TP, inline: "2.5" },
  { id: "tp4PercentFix", type: "float", title: "Fix %", defval: 10, step: 5, group: G_TP, inline: "2.5" },
  { id: "showRsi", type: "bool", title: "Show", defval: false, group: G_RSI, inline: "3.1" },
  { id: "len", type: "int", title: "Length", defval: 14, group: G_RSI, inline: "3.2" },
  { id: "overbought", type: "int", title: "Overbought", defval: 78, group: G_RSI, inline: "3.3" },
  { id: "oversold", type: "int", title: "Oversold", defval: 22, group: G_RSI, inline: "3.3" },
  { id: "showProfitPanel", type: "bool", title: "Show profit panel", defval: true, group: G_PANELS },
  { id: "showStrategyPanel", type: "bool", title: "Show strategy panel", defval: false, group: G_PANELS },
  { id: "showOldPanel", type: "bool", title: "Show old panel", defval: false, group: G_PANELS },
  { id: "showDevLabels", type: "bool", title: "Show", defval: false, group: G_DEV, tooltip: "Shows all possible events" }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var GRAY = "#787B86";
var WHITE = "#FFFFFF";
var LABEL_TEXT = "#363A45";
var plotConfig = [
  { id: "plot0", title: "Plot", color: GREEN, lineWidth: 3, palette: [GREEN, RED] }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Long", style: "triangleup", location: "belowbar", color: GREEN, size: "small" },
  { id: "shape1", kind: "shape", title: "Short", style: "triangledown", location: "abovebar", color: RED, size: "small" },
  { id: "shape2", kind: "shape", title: "Shapes", style: "cross", location: "abovebar", color: RED, size: "tiny" },
  { id: "shape3", kind: "shape", title: "Shapes", style: "cross", location: "belowbar", color: GREEN, size: "tiny" }
];
var drawingKinds = ["line", "label", "linefill", "table"];
var alertConditions = [
  { id: "alert0", title: "Long signal", message: "Long" },
  { id: "alert1", title: "Short signal", message: "Short" },
  { id: "alert2", title: "New signal", message: "Check chart to see signal direction" }
];
var hasAlertFunction = true;
var metadata = {
  title: "[IMBA] ALGO",
  shortTitle: "[IMBA] ALGO",
  overlay: true
};
var ge = (a, b) => a - b >= -1e-10;
var le = (a, b) => a - b <= 1e-10;
function selector(name) {
  const preset = (sensitivity) => ({
    sensitivity,
    riskPercent: 1,
    breakEvenTarget: "1",
    tp1Percent: 1,
    tp1PercentFix: 40,
    tp2Percent: 2,
    tp2PercentFix: 30,
    tp3Percent: 3,
    tp3PercentFix: 20,
    tp4Percent: 4,
    tp4PercentFix: 10,
    fixedStop: false,
    slPercent: 0
  });
  if (name === "MANUAL")
    return preset(18);
  if (name === "UNIVERSAL 15m" || name === "SOL 5m")
    return preset(20);
  return {
    sensitivity: 0,
    riskPercent: 1,
    breakEvenTarget: "1",
    tp1Percent: 0,
    tp1PercentFix: 0,
    tp2Percent: 0,
    tp2PercentFix: 0,
    tp3Percent: 0,
    tp3PercentFix: 0,
    tp4Percent: 0,
    tp4PercentFix: 0,
    fixedStop: false,
    slPercent: 0
  };
}
var roundUp = (x, decimals) => {
  const factor = Math.pow(10, decimals);
  return Math.ceil(x * factor) / factor;
};
var calcRr = (entry, sl, take) => entry - sl > 1e-10 ? (take - entry) / (entry - sl) : (entry - take) / (sl - entry);
var fmt = (x, f) => Number.isFinite(x) ? str.tostring(x, f) : "NaN";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const toMs = (t) => ms ? t : t * 1e3;
  const mintick = mintickOf(chart);
  const s = cfg.strategy === "MANUAL" ? {
    sensitivity: cfg.sensitivity,
    riskPercent: cfg.riskPercent,
    breakEvenTarget: cfg.breakEvenTarget,
    tp1Percent: cfg.tp1Percent,
    tp1PercentFix: cfg.tp1PercentFix,
    tp2Percent: cfg.tp2Percent,
    tp2PercentFix: cfg.tp2PercentFix,
    tp3Percent: cfg.tp3Percent,
    tp3PercentFix: cfg.tp3PercentFix,
    tp4Percent: cfg.tp4Percent,
    tp4PercentFix: cfg.tp4PercentFix,
    fixedStop: cfg.fixedStop,
    slPercent: cfg.slPercent
  } : selector(cfg.strategy);
  const sensitivity = s.sensitivity * 10;
  const riskPercent = s.riskPercent;
  const breakEvenTarget = s.breakEvenTarget;
  const tp1Percent = s.tp1Percent / 100;
  const tp2Percent = s.tp2Percent / 100;
  const tp3Percent = s.tp3Percent / 100;
  const tp4Percent = s.tp4Percent / 100;
  const tp1PercentFix = s.tp1PercentFix / 100;
  const tp2PercentFix = s.tp2PercentFix / 100;
  const tp3PercentFix = s.tp3PercentFix / 100;
  const tp4PercentFix = s.tp4PercentFix / 100;
  const fixedStop = s.fixedStop;
  const slPercent = s.slPercent / 100;
  const length = Math.trunc(sensitivity);
  if (n > 0 && !(length >= 1)) {
    throw new Error(`Invalid value of the 'length' argument (${length}) in the 'highest' function. It must be > 0.`);
  }
  const num = (v) => v === null || v === void 0 ? NaN : v;
  const A = (x) => x.toArray().map(num);
  const highLine = n > 0 ? A(ta.highest(new Series(bars, (b) => b.high), length)) : [];
  const lowLine = n > 0 ? A(ta.lowest(new Series(bars, (b) => b.low), length)) : [];
  const rsi = A(ta.rsi(new Series(bars, (b) => b.close), Math.trunc(cfg.len)));
  resetDrawings({ line: 500, label: 500 });
  const plot0 = [];
  const markers = [];
  const alertFlags = [[], [], []];
  const alertCalls = [];
  let totalProfit = 0;
  let tradeCount = 0;
  let profitTrades = 0;
  let lossTrades = 0;
  let lossStreak = 0;
  let lossInARow = 0;
  let winStreak = 0;
  let winsInARow = 0;
  let firstTradeDate = NaN;
  let trade = null;
  let isLongTrendStarted = false;
  let isShortTrendStarted = false;
  let isLongTrend = false;
  let isShortTrend = false;
  let canLong = false;
  let canShort = false;
  let prevIsLongTrend = false;
  const tp1Line = varDrawing();
  const tp1Label = varDrawing();
  const tp2Line = varDrawing();
  const tp2Label = varDrawing();
  const tp3Line = varDrawing();
  const tp3Label = varDrawing();
  const tp4Line = varDrawing();
  const tp4Label = varDrawing();
  const entryLine = varDrawing();
  const entryLabel = varDrawing();
  const closeLine = varDrawing();
  const slLine = varDrawing();
  const slLabel = varDrawing();
  const labelAtSignal = varDrawing();
  const profitTable = varDrawing();
  const strategyTable = varDrawing();
  let dep = cfg.initialDeposit;
  let oldPanel = null;
  const del = (l) => {
    if (l)
      label.delete(l);
  };
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const { high, low, open, close } = b;
    const isLast = i === n - 1;
    setDrawingBar(i, isLast);
    const channelRange = highLine[i] - lowLine[i];
    const fib236 = highLine[i] - channelRange * 0.236;
    const fib5 = highLine[i] - channelRange * 0.5;
    const fib786 = highLine[i] - channelRange * 0.786;
    const imbaTrendLine = fib5;
    if (toMs(b.time) >= cfg.startDate) {
      canLong = ge(close, imbaTrendLine) && ge(close, fib236) && !isLongTrend;
      canShort = le(close, imbaTrendLine) && le(close, fib786) && !isShortTrend;
    }
    if (canLong) {
      isLongTrend = true;
      isShortTrend = false;
      isLongTrendStarted = !isLongTrendStarted;
    } else if (canShort) {
      isShortTrend = true;
      isLongTrend = false;
      isShortTrendStarted = !isShortTrendStarted;
    } else {
      canLong = false;
      canShort = false;
      isShortTrendStarted = false;
      isLongTrendStarted = false;
    }
    const isTrendChange = isShortTrendStarted || isLongTrendStarted;
    const shapeOn = (v) => !Number.isNaN(v) && v !== 0;
    if (isLongTrend && isLongTrendStarted && shapeOn(imbaTrendLine)) {
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: GREEN, size: "small", id: "shape0" });
    }
    if (isShortTrend && isShortTrendStarted && shapeOn(imbaTrendLine)) {
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: RED, size: "small", id: "shape1" });
    }
    plot0.push({ time: b.time, value: imbaTrendLine, color: prevIsLongTrend ? GREEN : RED });
    if (trade !== null) {
      const t = trade;
      {
        let entryHitLabel = null;
        let tradeInfoLabel = null;
        let tp1HitLabel = null;
        let tp2HitLabel = null;
        let tp3HitLabel = null;
        let tp4HitLabel = null;
        let slHitLabel = null;
        let beHitLabel = null;
        let profit = 0;
        const long = t.side === "LONG";
        const info = () => `Trade info:
Entry: ${str.tostring(t.entryPrice)}
Tp1: ${str.tostring(t.tp1Price)}
Tp2: ${str.tostring(t.tp2Price)}
Tp3:${str.tostring(t.tp3Price)}
Tp4: ${str.tostring(t.tp4Price)}
Sl: ${str.tostring(t.slPrice)}`;
        const hitText = (k) => `TP${k} HIT +${fmt(profit, "#.##")}%
Position size %: ${str.tostring(t.positionSizeLeft)}`;
        const hitLabel = (k, price) => label.new(t.startBarIndex, price, hitText(k), "bar_index", "price", void 0, "label_right", LABEL_TEXT);
        const reach = (p) => long ? ge(high, p) : le(low, p);
        if ((long ? le(low, t.entryPrice) : ge(high, t.entryPrice)) && !t.entryHit) {
          t.startBarIndex = i;
          t.entryHit = true;
          entryHitLabel = label.new(t.startBarIndex, t.entryPrice, "ENTRY HIT", "bar_index", "price", void 0, "label_right", LABEL_TEXT);
          tradeInfoLabel = label.new(i, high, info(), "bar_index", "price", void 0, void 0, LABEL_TEXT);
        }
        if (reach(t.tp1Price) && !t.tp1Hit && t.entryHit) {
          t.tp1Hit = true;
          t.positionSizeLeft -= t.tp1PercentFix;
          profit += calcRr(t.entryPrice, t.slPrice, t.tp1Price) * t.tp1PercentFix / 100 * t.riskPercent;
          tp1HitLabel = hitLabel(1, t.tp1Price);
        }
        if (reach(t.tp2Price) && !t.tp2Hit && t.entryHit) {
          t.tp2Hit = true;
          if (long)
            t.canBreakEven = true;
          t.positionSizeLeft -= t.tp2PercentFix;
          profit += calcRr(t.entryPrice, t.slPrice, t.tp2Price) * t.tp2PercentFix / 100 * t.riskPercent;
          tp2HitLabel = hitLabel(2, t.tp2Price);
        }
        if (reach(t.tp3Price) && !t.tp3Hit && t.entryHit) {
          t.tp3Hit = true;
          t.positionSizeLeft -= t.tp3PercentFix;
          profit += calcRr(t.entryPrice, t.slPrice, t.tp3Price) * t.tp3PercentFix / 100 * t.riskPercent;
          tp3HitLabel = hitLabel(3, t.tp3Price);
        }
        if (reach(t.tp4Price) && !t.tp4Hit && t.entryHit) {
          t.tp4Hit = true;
          t.isClosed = true;
          t.positionSizeLeft -= t.tp4PercentFix;
          profit += calcRr(t.entryPrice, t.slPrice, t.tp4Price) * t.tp4PercentFix / 100 * t.riskPercent;
          tp4HitLabel = hitLabel(4, t.tp4Price);
        }
        if (reach(t.breakEvenPrice) && !t.canBreakEven && t.entryHit)
          t.canBreakEven = true;
        if (t.canBreakEven && t.entryHit) {
          const back = long ? le(low, t.entryPrice) && !ge(close, open) : ge(high, t.entryPrice) && !le(close, open);
          if (back && i !== t.startBarIndex) {
            t.isClosed = true;
            beHitLabel = label.new(i, t.entryPrice, "BE HIT", "bar_index", "price", void 0, "label_left", LABEL_TEXT);
          }
        }
        const slReached = long ? le(low, t.slPrice) : ge(high, t.slPrice);
        if (slReached && !t.canBreakEven && t.entryHit && i !== t.startBarIndex) {
          t.slHit = true;
          t.isClosed = true;
          profit += -t.riskPercent * t.positionSizeLeft / 100;
          slHitLabel = label.new(i, t.slPrice, `SL HIT ${fmt(profit, "#.##")}%`, "bar_index", "price", RED, "label_left", LABEL_TEXT);
        }
        t.profit += profit;
        if (!cfg.showDevLabels) {
          del(entryHitLabel);
          del(tp1HitLabel);
          del(tp2HitLabel);
          del(tp3HitLabel);
          del(tp4HitLabel);
          del(slHitLabel);
          del(beHitLabel);
          del(tradeInfoLabel);
        }
      }
      if (isTrendChange && !t.isClosed) {
        let profit = 0;
        let closedLabel = null;
        t.forceClosed = true;
        if (!t.slHit) {
          t.isClosed = true;
          t.closePrice = close;
          if (t.side === "SHORT") {
            profit = calcRr(t.entryPrice, t.slPrice, close) * t.positionSizeLeft / 100 * t.riskPercent;
            const sign = ge(profit, 0) ? "+" : "";
            closedLabel = label.new(
              i,
              high,
              `TRADE CLOSED ${sign}${fmt(profit, "#.##")}%`,
              "bar_index",
              "price",
              void 0,
              void 0,
              LABEL_TEXT
            );
          } else {
            if (le(close, t.entryPrice)) {
              const pctClose = Math.abs((close / t.entryPrice - 1) * 100);
              const pctSl = Math.abs((t.entryPrice / t.slPrice - 1) * 100);
              profit = -t.riskPercent * (pctClose / pctSl) * t.positionSizeLeft / 100 + t.profit;
            } else {
              profit = calcRr(t.entryPrice, t.slPrice, close) * t.positionSizeLeft / 100 * t.riskPercent;
            }
            const sign = ge(profit, 0) ? "+" : "";
            closedLabel = label.new(
              i,
              low,
              `TRADE CLOSED ${sign}${fmt(profit, "#.##")}%`,
              "bar_index",
              "price",
              void 0,
              "label_up",
              LABEL_TEXT
            );
          }
        }
        if (!cfg.showDevLabels)
          del(closedLabel);
        t.profit += profit;
      }
      if (!t.isClosed) {
        const setLabel = (l, text) => {
          if (!l)
            return;
          label.set_x(l, i - 3);
          label.set_text(l, text);
        };
        setLabel(entryLabel.value, `\u{1F530}${str.tostring(t.entryPrice)}`);
        setLabel(slLabel.value, `\u26D4${str.tostring(t.slPrice)}`);
        setLabel(tp1Label.value, `${t.tp1Hit ? "\u2705" : "1\uFE0F\u20E3"}${str.tostring(t.tp1Price)}`);
        setLabel(tp2Label.value, `${t.tp2Hit ? "\u2705" : "2\uFE0F\u20E3"}${str.tostring(t.tp2Price)}`);
        setLabel(tp3Label.value, `${t.tp3Hit ? "\u2705" : "3\uFE0F\u20E3"}${str.tostring(t.tp3Price)}`);
        setLabel(tp4Label.value, `${t.tp4Hit ? "\u2705" : "4\uFE0F\u20E3"}${str.tostring(t.tp4Price)}`);
        const setLine = (l, price) => {
          if (!l)
            return;
          line.set_xy1(l, t.startBarIndex, price);
          line.set_xy2(l, i + 1, price);
        };
        setLine(tp1Line.value, t.tp1Price);
        setLine(tp2Line.value, t.tp2Price);
        setLine(tp3Line.value, t.tp3Price);
        setLine(tp4Line.value, t.tp4Price);
        setLine(entryLine.value, t.entryPrice);
        setLine(slLine.value, t.slPrice);
      }
      const sig = labelAtSignal.value;
      if (sig) {
        label.set_x(sig, Math.trunc((i + t.startBarIndex) / 2));
        label.set_text(sig, `${ge(t.profit, 0) ? "+" : ""}${fmt(t.profit, "#.##")}%`);
        label.set_color(sig, ge(t.profit, 0) ? GREEN : RED);
      }
      if (cfg.fillPositions) {
        const fill = (a, c, col) => {
          if (a && c)
            linefill.new(a, c, col);
        };
        const green85 = String(color.new(GREEN, 85));
        const red85 = String(color.new(RED, 85));
        if (t.tp1Hit)
          fill(entryLine.value, tp1Line.value, green85);
        if (t.tp2Hit)
          fill(tp1Line.value, tp2Line.value, green85);
        if (t.tp3Hit)
          fill(tp2Line.value, tp3Line.value, green85);
        if (t.tp4Hit)
          fill(tp3Line.value, tp4Line.value, green85);
        if (t.slHit)
          fill(slLine.value, entryLine.value, red85);
        if (t.forceClosed) {
          closeLine.value = line.new(t.startBarIndex, t.closePrice, i, t.closePrice, "bar_index", "none", WHITE, "dotted", 2);
          if (le(t.profit, 0))
            fill(closeLine.value, entryLine.value, red85);
        }
      }
      if (t.isClosed) {
        dep = t.profit / 100 * dep + dep;
        del(entryLabel.value);
        del(slLabel.value);
        del(tp1Label.value);
        del(tp2Label.value);
        del(tp3Label.value);
        del(tp4Label.value);
        totalProfit += t.profit;
        tradeCount += 1;
        if (ge(t.profit, 0)) {
          profitTrades += 1;
          winsInARow += 1;
          lossInARow = 0;
          winStreak = winsInARow > winStreak ? winsInARow : winStreak;
        } else {
          lossTrades += 1;
          lossInARow += 1;
          winsInARow = 0;
          lossStreak = lossInARow > lossStreak ? lossInARow : lossStreak;
        }
        trade = null;
      }
    }
    alertFlags[0].push(canLong && trade === null);
    alertFlags[1].push(canShort && trade === null);
    alertFlags[2].push(canShort || canLong && trade === null);
    if (canLong || canShort && trade === null) {
      firstTradeDate = tradeCount === 0 ? toMs(b.time) : firstTradeDate;
      const entry = close;
      const r = (x) => math.round_to_mintick(x, mintick);
      const t = {
        startBarIndex: i,
        side: canLong ? "LONG" : "SHORT",
        entryPrice: entry,
        entryHit: true,
        slPrice: r(canLong ? fixedStop ? entry * (1 - slPercent) : fib786 * (1 - slPercent) : fixedStop ? entry * (1 + slPercent) : fib236 * (1 + slPercent)),
        tp1Price: r(canLong ? entry * (1 + tp1Percent) : entry * (1 - tp1Percent)),
        tp1PercentFix: tp1PercentFix * 100,
        tp2Price: r(canLong ? entry * (1 + tp2Percent) : entry * (1 - tp2Percent)),
        tp2PercentFix: tp2PercentFix * 100,
        tp3Price: r(canLong ? entry * (1 + tp3Percent) : entry * (1 - tp3Percent)),
        tp3PercentFix: tp3PercentFix * 100,
        tp4Price: r(canLong ? entry * (1 + tp4Percent) : entry * (1 - tp4Percent)),
        tp4PercentFix: tp4PercentFix * 100,
        breakEvenPrice: NaN,
        slHit: false,
        tp1Hit: false,
        tp2Hit: false,
        tp3Hit: false,
        tp4Hit: false,
        positionSizeLeft: 100,
        riskPercent,
        isClosed: false,
        closePrice: 0,
        canBreakEven: false,
        forceClosed: false,
        profit: 0,
        riskReward: NaN
      };
      t.breakEvenPrice = breakEvenTarget === "1" ? t.tp1Price : breakEvenTarget === "2" ? t.tp2Price : breakEvenTarget === "3" ? t.tp3Price : breakEvenTarget === "WITHOUT" ? t.tp4Price : NaN;
      t.riskReward = calcRr(t.entryPrice, t.slPrice, t.tp4Price);
      trade = t;
      const winrate = fmt(roundUp(profitTrades / tradeCount * 100, 2));
      const message = `
{
    "side": "${t.side}",
    "entry": "${str.tostring(t.entryPrice)}",
    "tp1": "${str.tostring(t.tp1Price)}",
    "tp2": "${str.tostring(t.tp2Price)}",
    "tp3": "${str.tostring(t.tp3Price)}",
    "tp4": "${str.tostring(t.tp4Price)}",
    "winrate": "${winrate}%",
    "strategy": "${cfg.strategy}",
    "beTargetTrigger": "${breakEvenTarget}",
    "stop": "${str.tostring(t.slPrice)}"
}
`;
      alertCalls.push({ time: b.time, message, freq: "once_per_bar_close" });
      if (cfg.showTpEntrySl) {
        const levelLine = (price, col, style) => line.new(i, price, i, price, "bar_index", "none", col, style, 2);
        const priceLabel = (price, textColor) => label.new(i, price, str.tostring(price), "bar_index", "price", String(color.rgb(255, 255, 255, 100)), "label_left", textColor);
        const tpColor = String(color.new(GREEN, 30));
        entryLine.value = levelLine(t.entryPrice, String(color.rgb(120, 123, 134, 30)), "solid");
        entryLabel.value = priceLabel(t.entryPrice, GRAY);
        slLine.value = levelLine(t.slPrice, String(color.new(RED, 30)), "dotted");
        slLabel.value = priceLabel(t.slPrice, RED);
        tp1Line.value = levelLine(t.tp1Price, tpColor, "dotted");
        tp1Label.value = priceLabel(t.tp1Price, GREEN);
        tp2Line.value = levelLine(t.tp2Price, tpColor, "dotted");
        tp2Label.value = priceLabel(t.tp2Price, GREEN);
        tp3Line.value = levelLine(t.tp3Price, tpColor, "dotted");
        tp3Label.value = priceLabel(t.tp3Price, GREEN);
        tp4Line.value = levelLine(t.tp4Price, tpColor, "dotted");
        tp4Label.value = priceLabel(t.tp4Price, GREEN);
        labelAtSignal.value = label.new(
          i,
          isLongTrend ? t.tp4Price * 1.004 : t.tp4Price * 0.996,
          "",
          "bar_index",
          "price",
          void 0,
          "label_center",
          WHITE
        );
      }
    }
    if (ge(rsi[i], cfg.overbought) && cfg.showRsi) {
      markers.push({ time: b.time, position: "aboveBar", shape: "cross", color: RED, size: "tiny", id: "shape2" });
    }
    if (le(rsi[i], cfg.oversold) && cfg.showRsi) {
      markers.push({ time: b.time, position: "belowBar", shape: "cross", color: GREEN, size: "tiny", id: "shape3" });
    }
    const winrateText = `${fmt(roundUp(profitTrades / tradeCount * 100, 2))}%`;
    const dateLong = (t) => str.format("{0,date,long}", t);
    if (cfg.showOldPanel) {
      const lim = "-------------------------------------------------------";
      const highIdk = "\u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557";
      const lowIdk = "\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D";
      const first = str.format("{0,date,hh:mm} {0,date,long}", firstTradeDate);
      const text = [
        `${highIdk}
[IMBA] ALGO
${lowIdk}`,
        `First signal: ${first}
${lim}`,
        `Signal closed: ${str.tostring(tradeCount)}                 Winrate: ${winrateText}`,
        `Profit signals: ${str.tostring(profitTrades)}              Loss signals: ${str.tostring(tradeCount - profitTrades)}`,
        `Win streak: ${str.tostring(winStreak)}                  Loss streak: ${str.tostring(lossStreak)}
${lim}`,
        `\u{1F4B0} Profit: ${fmt(totalProfit, "#.##")}% \u{1F4B0}`,
        "\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D"
      ].join("\n");
      const l = label.new(
        i + 20,
        close,
        text,
        "bar_index",
        "price",
        String(color.rgb(0, 0, 0, 87)),
        "label_left",
        String(color.rgb(76, 187, 72)),
        void 0,
        "center"
      );
      del(oldPanel);
      oldPanel = l;
    }
    if (isLast && cfg.showProfitPanel) {
      const bg = String(color.rgb(0, 0, 0, 87));
      const tb = table.new("top_right", 3, 10, void 0, void 0, void 0, GREEN, 0);
      profitTable.value = tb;
      const cell = (c, r, text, w, h, halign, valign) => table.cell(tb, c, r, text, w, h, GREEN, halign, valign, "normal", bg);
      const bar29 = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
      cell(0, 0, `${bar29}
[IMBA] ALGO
${bar29}`, 6, 5);
      cell(1, 0, "", 6, 3);
      table.merge_cells(tb, 0, 0, 1, 0);
      cell(0, 1, "First trade:", 8, 3, "left");
      cell(1, 1, dateLong(firstTradeDate), 8, 3);
      cell(0, 2, "Total trades:", 5, 3, "left");
      cell(1, 2, str.tostring(tradeCount), 5, 3);
      cell(0, 3, "Profit trades:", 5, 3, "left");
      cell(1, 3, str.tostring(profitTrades), 5, 3);
      cell(0, 4, "Loss trades:", 5, 3, "left");
      cell(1, 4, str.tostring(lossTrades), 5, 3);
      cell(0, 5, "Winrate:", 5, 3, "left");
      cell(1, 5, winrateText, 5, 3);
      cell(0, 6, "Win streak:", 5, 3, "left");
      cell(1, 6, str.tostring(winStreak), 5, 3);
      cell(0, 7, "Loss streak:", 5, 3, "left");
      cell(1, 7, str.tostring(lossStreak), 5, 3);
      cell(0, 8, "Deposit: ", 5, 3, "left");
      cell(1, 8, fmt(dep, "##.##"), 5, 3);
      cell(0, 9, `${bar29}
\u{1F4B0} Profit: ${fmt(totalProfit, "#.##")}% \u{1F4B0}
${bar29}`, 5, 10, "center", "top");
      cell(1, 9, "", 5, 3);
      table.merge_cells(tb, 0, 9, 1, 9);
    }
    if (isLast && cfg.showStrategyPanel) {
      const bg = String(color.rgb(0, 0, 0, 87));
      const tb = table.new("bottom_right", 5, 6, void 0, void 0, void 0, GREEN);
      strategyTable.value = tb;
      const cell = (c, r, text, w, h, halign, valign) => table.cell(tb, c, r, text, w, h, GREEN, halign, valign, "normal", bg);
      const bar42 = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
      const period = chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1");
      const wr = fmt(profitTrades / (profitTrades + (tradeCount - profitTrades)) * 100, "##,##");
      cell(1, 0, `${bar42}
${tickerOf(chart)} ${period} | WR: ${wr}% | TT: ${str.tostring(tradeCount)} | P: ${fmt(totalProfit, "#.##")}%
${bar42}`, 6, 7, void 0, "bottom");
      cell(2, 0, "", 6, 3);
      cell(3, 0, "", 6, 3);
      cell(4, 0, "", 6, 3);
      table.merge_cells(tb, 1, 0, 4, 0);
      cell(1, 1, "Strategy:", 6, 3, "left");
      cell(2, 1, cfg.strategy, 6, 3);
      cell(1, 2, "Sensitivity:", 5, 3, "left");
      cell(2, 2, str.tostring(sensitivity / 10), 5, 3);
      cell(1, 3, "Risk:", 5, 3, "left");
      cell(2, 3, `${str.tostring(riskPercent)}%`, 5, 3);
      cell(1, 4, "BE target:", 5, 3, "left");
      cell(2, 4, breakEvenTarget, 5, 3);
      cell(1, 5, "Fixed stop:", 5, 3, "left");
      cell(2, 5, String(fixedStop), 5, 3);
      const tpText = (p, f) => `${str.tostring(p * 100)}% (${str.tostring(f * 100)}%)`;
      cell(3, 1, "TP1:", 4, 3);
      cell(4, 1, tpText(tp1Percent, tp1PercentFix), 5, 3);
      cell(3, 2, "TP2:", 4, 3);
      cell(4, 2, tpText(tp2Percent, tp2PercentFix), 5, 3);
      cell(3, 3, "TP3:", 4, 3);
      cell(4, 3, tpText(tp3Percent, tp3PercentFix), 5, 3);
      cell(3, 4, "TP4:", 4, 3);
      cell(4, 4, tpText(tp4Percent, tp4PercentFix), 5, 3);
      cell(3, 5, "Stop:", 4, 3);
      cell(4, 5, `${str.tostring(slPercent * 100)}%`, 8, 3);
    }
    prevIsLongTrend = isLongTrend;
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: plot0.map((p) => Number.isFinite(p.value) ? p : { ...p, value: NaN }) },
    markers,
    alerts: alertStates(alertConditions, bars, alertFlags),
    alertCalls,
    ...drawingOutputs(bars, ms ? "ms" : "s")
  };
}
var LanceAlgo = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  drawingKinds,
  alertConditions,
  hasAlertFunction
};
export {
  LanceAlgo,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
