import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  nowOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/momentum-acceleration-by-dgt.ts
import {
  ta,
  str,
  color,
  label,
  line,
  table,
  Series,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var TEAL = "#089981";
var RED = "#F23645";
var GRAY = "#787B86";
var AQUA = "#00BCD4";
var ORANGE = "#FF9800";
var defaultInputs = {
  s: "Price",
  t: 13,
  // input.color(color.new(color.aqua / color.orange, 80)): alpha 0.2 as an input
  colorup: "rgba(0, 188, 212, 0.2)",
  colordown: "rgba(255, 152, 0, 0.2)",
  p: 233,
  price: false,
  oscColor: AQUA,
  obv: false,
  oscColor2: ORANGE,
  scale: 7,
  offset: 3,
  oscPlacement: "Bottom",
  isBackTest: false,
  tradeMode: "Both",
  reverseOnSignal: true,
  dasCapital: 1e3,
  lenBckTst: 1,
  isStopLoss: false,
  stopLoss: 1,
  useCandleL: false,
  useCandleS: false,
  isSudden: true,
  isTest: false,
  lblInOutSL: true,
  lblWarnings: true,
  lblTrdStat: true
};
var EM = "\u2003\u2003";
var SG = "Momentum Acceleration Engine";
var OCS = "Oscillator Projection View";
var BT = "=============\u2003\u2003\u2003Backtest Framework\u2003\u2003\u2003=============";
var inputConfig = [
  {
    id: "s",
    type: "string",
    title: "Data Source",
    defval: "Price",
    options: ["Price", "On Balance Volume"],
    group: SG,
    tooltip: "Select the data used to calculate momentum acceleration.\n\n\u2022 Price \u2192 Uses market price movement\n\u2022 On Balance Volume \u2192 Uses volume flow dynamics"
  },
  {
    id: "t",
    type: "int",
    title: EM + "Acceleration Period",
    defval: 13,
    group: SG,
    tooltip: "Controls how quickly momentum acceleration reacts to market changes.\n\nLower values \u2192 Faster and more sensitive\nHigher values \u2192 Smoother and more stable"
  },
  {
    id: "colorup",
    type: "color",
    title: EM + "Bullish Color",
    defval: "rgba(0, 188, 212, 0.2)",
    inline: "COL",
    group: SG,
    tooltip: "Color used when momentum acceleration is positive."
  },
  {
    id: "colordown",
    type: "color",
    title: "Bearish Color",
    defval: "rgba(255, 152, 0, 0.2)",
    inline: "COL",
    group: SG,
    tooltip: "Color used when momentum acceleration is negative."
  },
  {
    id: "p",
    type: "int",
    title: EM + "Display Length",
    defval: 233,
    min: 1,
    step: 10,
    group: SG,
    tooltip: "Number of recent bars shown for momentum arrows."
  },
  {
    id: "price",
    type: "bool",
    title: "Show Price Acceleration",
    defval: false,
    inline: "price",
    group: OCS,
    tooltip: "Projects price-based momentum acceleration onto the chart."
  },
  { id: "oscColor", type: "color", title: "", defval: AQUA, inline: "price", group: OCS },
  {
    id: "obv",
    type: "bool",
    title: "Show OBV Acceleration",
    defval: false,
    inline: "obv",
    group: OCS,
    tooltip: "Projects On Balance Volume momentum acceleration onto the chart."
  },
  { id: "oscColor2", type: "color", title: "", defval: ORANGE, inline: "obv", group: OCS },
  { id: "scale", type: "int", title: EM + "Scale", defval: 7, min: 1, max: 10, inline: "AA", group: OCS },
  {
    id: "offset",
    type: "int",
    title: "Offset",
    defval: 3,
    min: -3,
    max: 10,
    inline: "AA",
    group: OCS,
    tooltip: "Scale:\nControls vertical scaling of the projected oscillator.\n\nOffset:\nAdjusts vertical placement of the oscillator projection."
  },
  {
    id: "oscPlacement",
    type: "string",
    title: EM + "Placement",
    defval: "Bottom",
    options: ["Top", "Bottom"],
    group: OCS,
    tooltip: "Select where the oscillator is drawn relative to price."
  },
  {
    id: "isBackTest",
    type: "bool",
    title: "Enable Backtest",
    defval: false,
    group: BT,
    tooltip: "Enable or disable the backtest framework.\n\u2022 ON  \u2192 trades simulated using the rules below\n\u2022 OFF \u2192 only live signals shown"
  },
  {
    id: "tradeMode",
    type: "string",
    title: "Trade Mode",
    defval: "Both",
    options: ["Long Only", "Short Only", "Both"],
    group: BT,
    tooltip: "Defines which trade directions are simulated.\n\n\u2022 Long Only  \u2014 enters on long signal, exits on short signal or stop loss\n\u2022 Short Only \u2014 enters on short signal, exits on long signal or stop loss\n\u2022 Both       \u2014 enters on either signal, optionally reverses on the opposite"
  },
  {
    id: "reverseOnSignal",
    type: "bool",
    title: "Reverse on Opposite Signal",
    defval: true,
    group: BT,
    tooltip: "Only applies when Trade Mode is Both.\nWhen enabled, an opposite signal immediately closes the current trade\nand opens a new one in the other direction \u2014 always in trade once started.\nWhen disabled, opposite signal exits only \u2014 no new trade until next entry signal."
  },
  {
    id: "dasCapital",
    type: "float",
    title: "Initial Capital",
    defval: 1e3,
    group: BT,
    tooltip: "Starting capital for the simulation.\nUsed to calculate compounding PnL and final equity."
  },
  {
    id: "lenBckTst",
    type: "float",
    title: "Period (Years)",
    defval: 1,
    min: 0,
    step: 0.1,
    group: BT,
    tooltip: "Lookback window for the simulation in years.\nCapped automatically if the selected timeframe has insufficient history."
  },
  {
    id: "isStopLoss",
    type: "bool",
    title: "Apply Stop Loss",
    defval: false,
    inline: "sl",
    group: BT,
    tooltip: "Exits the trade if price moves against the position intrabar.\nLong SL : low  reaches entry \xD7 (1 \u2212 %)\nShort SL: high reaches entry \xD7 (1 + %)"
  },
  { id: "stopLoss", type: "float", title: "  %", defval: 1, min: 0, step: 0.1, inline: "sl", group: BT },
  {
    id: "useCandleL",
    type: "bool",
    title: "Long Candle Confirmation",
    defval: false,
    group: BT,
    tooltip: "Long entries only taken on bullish bars (close > open)."
  },
  {
    id: "useCandleS",
    type: "bool",
    title: "Short Candle Confirmation",
    defval: false,
    group: BT,
    tooltip: "Short entries only taken on bearish bars (close < open)."
  },
  {
    id: "isSudden",
    type: "bool",
    title: "Avoid Same-Bar Conflicts",
    defval: true,
    group: BT,
    tooltip: "Skips entries when both long and short signals fire on the same bar.\nReduces false entries from volatile spikes."
  },
  {
    id: "isTest",
    type: "bool",
    title: "\u2757 Next Bar Mode (Repaints)",
    defval: false,
    group: BT,
    tooltip: "Uses the next bar's open for simulation instead of the confirmed bar open.\nProduces earlier entries but signals will repaint.\nFor testing and comparison only \u2014 do not use for live alerts."
  },
  {
    id: "lblInOutSL",
    type: "bool",
    title: "Show Entry / Exit Labels",
    defval: true,
    group: BT,
    tooltip: "Displays L / S / SL / TP labels at entry and exit bars with tooltips showing direction, price, change, and capital."
  },
  {
    id: "lblWarnings",
    type: "bool",
    title: "Show Early Warnings",
    defval: true,
    group: BT,
    tooltip: "Shows a \u26A0\uFE0F label when a signal fires but has not yet been confirmed.\nLabel is deleted on the following bar regardless of outcome."
  },
  {
    id: "lblTrdStat",
    type: "bool",
    title: "Show Trade Statistics",
    defval: true,
    group: BT,
    tooltip: "Displays a floating label with full trade summary.\nIncludes win rate, PnL, long/short breakdown, and current trade status."
  }
];
var plotConfig = [
  { id: "plot0", title: "Entry / Exit Price", color: GRAY, lineWidth: 1, style: "circles", forceOverlay: true, editable: false }
];
var arrowConfig = [
  { id: "arrow0", title: "Momentum Acceleration", colorup: defaultInputs.colorup, colordown: defaultInputs.colordown, minheight: 5, maxheight: 100 }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Bull", style: "triangleup", location: "belowbar", color: String(color.new(defaultInputs.colorup, 25)), size: "tiny" },
  { id: "shape1", kind: "shape", title: "Bear", style: "triangledown", location: "abovebar", color: String(color.new(defaultInputs.colordown, 25)), size: "tiny" }
];
var drawingKinds = ["line", "label", "table"];
var metadata = {
  title: "Momentum Acceleration by DGT",
  shortTitle: "SpeedyGonzales \u263C\u263E",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var YEAR = 31556952e3;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const t = Math.trunc(cfg.t);
  const p = Math.trunc(cfg.p);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const past = (x, k, i) => i - k >= 0 ? x[i - k] : NaN;
  const closeS = new Series(bars, (b) => b.close);
  const obvS = ta.obv(bars);
  const speedy = (d) => {
    const ch = A(ta.change(d, t)).map((x) => x / t);
    const v = A(ta.sma(Series.fromArray(bars, ch), 3));
    return v.map((x, i) => x - (x - past(v, t, i)) / t);
  };
  const psgval = speedy(cfg.s === "Price" ? closeS : obvS);
  const psgS = Series.fromArray(bars, psgval);
  const shown = (i) => i >= n - p;
  const arrows = [];
  const markers = [];
  const bullCol = String(color.new(cfg.colorup, 25));
  const bearCol = String(color.new(cfg.colordown, 25));
  for (let i = 0; i < n; i++) {
    if (!shown(i))
      continue;
    const v = psgval[i];
    if (Number.isFinite(v) && v !== 0) {
      arrows.push({ time: bars[i].time, id: "arrow0", value: v, color: v > 0 ? cfg.colorup : cfg.colordown });
    }
    const prev = past(psgval, 1, i);
    if (gt(v, 0) && le(prev, 0)) {
      markers.push({ id: "shape0", time: bars[i].time, position: "belowBar", shape: "triangleUp", color: bullCol, size: "tiny" });
    }
    if (lt(v, 0) && ge(prev, 0)) {
      markers.push({ id: "shape1", time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: bearCol, size: "tiny" });
    }
  }
  const both = ta.cross(psgS, 0).toArray().map(Boolean);
  const longAlert = ta.crossover(psgS, 0).toArray().map(Boolean);
  const shortAlert = ta.crossunder(psgS, 0).toArray().map(Boolean);
  const hist = (x, k, i) => i - k >= 0 ? x[i - k] : false;
  const lag = (x) => x.map((_, i) => hist(x, 1, i));
  const alerts = alertStates(alertConditions, bars, [both, lag(both), longAlert, lag(longAlert), shortAlert, lag(shortAlert)]);
  resetDrawings({ line: 500 });
  const oscHight = 11 - Math.trunc(cfg.scale);
  const oscVerticalOffset = Math.trunc(cfg.offset) / 10;
  const oscLookbackLength = Math.min(last, p);
  const oscPrice = speedy(closeS);
  const oscObv = speedy(obvS);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const hhArr = A(ta.highest(highS, oscLookbackLength));
  const llArr = A(ta.lowest(lowS, oscLookbackLength));
  const oscHighestArr = A(ta.highest(Series.fromArray(bars, oscPrice), oscLookbackLength));
  const oscHighest2Arr = A(ta.highest(Series.fromArray(bars, oscObv), oscLookbackLength));
  const alertCalls = [];
  const tickerid = tickeridOf(chart);
  const now = nowOf(chart);
  const mintick = mintickOf(chart);
  const ms = (time) => time >= 1e12 ? time : time * 1e3;
  const period = chartTimeframe(bars, chart);
  const stopLoss = cfg.stopLoss / 100;
  const canLong = cfg.tradeMode !== "Short Only";
  const canShort = cfg.tradeMode !== "Long Only";
  const fmt2 = (x) => str.tostring(x, "#.##");
  let dir = 0;
  let entry = 0;
  let exit = 0;
  let cap = cfg.dasCapital;
  let trades = 0;
  let winL = 0;
  let lossL = 0;
  let winS = 0;
  let lossS = 0;
  const wLabel = varDrawing();
  let wLabelPrev;
  const statLbl = varDrawing();
  let years = NaN;
  const exitPlot = [];
  const logo = varDrawing();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === last);
    const b = bars[i];
    if (i === last) {
      const hh0 = hhArr[i];
      const ll0 = llArr[i];
      const priceChangeRate = (hh0 - ll0) / hh0;
      const priceLowest = ll0 * (1 - priceChangeRate * oscVerticalOffset);
      const priceHighest = hh0 * (1 + priceChangeRate * oscVerticalOffset);
      const oscHighest = oscHighestArr[i];
      const oscHighest2 = oscHighest2Arr[i];
      const hight = priceChangeRate / oscHight;
      const base = cfg.oscPlacement === "Top" ? priceHighest : priceLowest;
      let count = 0;
      if (cfg.price || cfg.obv) {
        const midLevel = base * (1 + 0 / oscHighest * hight);
        line.new(i - oscLookbackLength, midLevel, i, midLevel, "bar_index", "none", String(color.new(color.gray, 25)), "dashed", 1);
        count += 1;
      }
      for (let k = 0; k <= oscLookbackLength - 1; k++) {
        if (count < 498) {
          if (cfg.price) {
            line.new(
              i - k,
              base * (1 + past(oscPrice, k, i) / oscHighest * hight),
              i - k - 1,
              base * (1 + past(oscPrice, k + 1, i) / oscHighest * hight),
              "bar_index",
              "none",
              cfg.oscColor,
              "solid",
              1
            );
            count += 1;
          }
          if (cfg.obv) {
            line.new(
              i - k,
              base * (1 + past(oscObv, k, i) / oscHighest2 * hight),
              i - k - 1,
              base * (1 + past(oscObv, k + 1, i) / oscHighest2 * hight),
              "bar_index",
              "none",
              cfg.oscColor2,
              "solid",
              1
            );
            count += 1;
          }
        }
      }
    }
    const startBckTst = ms(b.time) > now - cfg.lenBckTst * YEAR;
    const fOpen = (d, lbl) => {
      entry = b.open;
      dir = d;
      trades += 1;
      if (lbl) {
        label.new(
          i,
          d === 1 ? b.low : b.high,
          d === 1 ? "L" : "S",
          "bar_index",
          "price",
          d === 1 ? TEAL : RED,
          d === 1 ? "label_up" : "label_down",
          "#FFFFFF",
          "tiny",
          void 0,
          "Direction .... : " + (d === 1 ? "Long" : "Short") + "\nEntry price .. : " + str.tostring(b.open) + "\nCapital ...... : " + fmt2(cap),
          void 0,
          true
        );
      }
    };
    const fClose = (isSL, lbl) => {
      const d = dir;
      const ep = entry;
      const xp = isSL ? b.close : b.open;
      exit = xp;
      const entrySafe = Math.max(ep, mintick);
      const exitSafe = Math.max(xp, mintick);
      const pnl = d === 1 ? exitSafe / entrySafe : entrySafe / exitSafe;
      const newCap = cap * pnl;
      const profit = gt(pnl, 1);
      cap = newCap;
      if (d === 1) {
        winL += profit ? 1 : 0;
        lossL += profit ? 0 : 1;
      } else {
        winS += profit ? 1 : 0;
        lossS += profit ? 0 : 1;
      }
      if (lbl) {
        label.new(
          i,
          d === 1 ? b.high : b.low,
          isSL ? "SL" : "TP",
          "bar_index",
          "price",
          profit ? TEAL : RED,
          d === 1 ? "label_down" : "label_up",
          "#FFFFFF",
          "tiny",
          void 0,
          "Exit type .... : " + (isSL ? "Stop Loss" : "Take Profit") + "\nDirection .... : " + (d === 1 ? "Long" : "Short") + "\nEntry / Exit . : " + str.tostring(ep) + " / " + str.tostring(xp) + "\nChange ....... : " + fmt2((pnl - 1) * 100) + "%\nCapital ...... : " + fmt2(newCap),
          void 0,
          true
        );
      }
      dir = 0;
    };
    if (cfg.isBackTest) {
      const sigL = cfg.isTest ? hist(longAlert, 1, i) : hist(longAlert, 2, i);
      const sigS = cfg.isTest ? hist(shortAlert, 1, i) : hist(shortAlert, 2, i);
      const candleRef = cfg.isTest ? 0 : 1;
      const conflict = hist(longAlert, candleRef, i) && hist(shortAlert, candleRef, i);
      const ref = i - candleRef >= 0 ? bars[i - candleRef] : null;
      const okL = (!cfg.useCandleL || ref !== null && gt(ref.close, ref.open)) && (!cfg.isSudden || !conflict);
      const okS = (!cfg.useCandleS || ref !== null && lt(ref.close, ref.open)) && (!cfg.isSudden || !conflict);
      const longCond = sigL && okL;
      const shortCond = sigS && okS;
      const slL = cfg.isStopLoss && dir === 1 && le(b.low, entry * (1 - stopLoss));
      const slS = cfg.isStopLoss && dir === -1 && ge(b.high, entry * (1 + stopLoss));
      const slHit = slL || slS;
      if (startBckTst) {
        let reversed = false;
        if (cfg.reverseOnSignal && cfg.tradeMode === "Both") {
          if (dir === 1 && shortCond) {
            fClose(false, cfg.lblInOutSL);
            if (canShort)
              fOpen(-1, cfg.lblInOutSL);
            reversed = true;
          } else if (dir === -1 && longCond) {
            fClose(false, cfg.lblInOutSL);
            if (canLong)
              fOpen(1, cfg.lblInOutSL);
            reversed = true;
          }
        }
        if (!reversed) {
          const exitL = dir === 1 && (shortCond || slHit);
          const exitS = dir === -1 && (longCond || slHit);
          if (exitL || exitS)
            fClose(slHit, cfg.lblInOutSL);
        }
        const call = (what) => alertCalls.push({
          time: b.time,
          message: what + " \u2014 " + tickerid + " | Price: " + str.tostring(b.close),
          freq: "once_per_bar"
        });
        if (dir === 0) {
          if (longCond && canLong) {
            fOpen(1, cfg.lblInOutSL);
            call("Long entry");
          }
          if (shortCond && canShort) {
            fOpen(-1, cfg.lblInOutSL);
            call("Short entry");
          }
        }
        if (slHit)
          call("Stop loss");
      }
      if (cfg.lblWarnings) {
        if (canLong && dir !== 1 && hist(longAlert, 1, i) && !shortAlert[i]) {
          wLabel.value = label.new(
            i,
            b.low,
            "\u26A0\uFE0F",
            "bar_index",
            "price",
            TEAL,
            "none",
            "#FFFFFF",
            "large",
            void 0,
            "Probable long entry \u2014 awaiting confirmation\nIf confirmed, trade executes at next bar open.",
            void 0,
            true
          );
          if (wLabelPrev)
            label.delete(wLabelPrev);
          alertCalls.push({ time: b.time, message: "Long early warning \u2014 " + tickerid + " | Price: " + str.tostring(b.close), freq: "once_per_bar" });
        }
        if (canShort && dir !== -1 && hist(shortAlert, 1, i) && !longAlert[i]) {
          wLabel.value = label.new(
            i,
            b.high,
            "\u26A0\uFE0F",
            "bar_index",
            "price",
            RED,
            "none",
            "#FFFFFF",
            "large",
            void 0,
            "Probable short entry \u2014 awaiting confirmation\nIf confirmed, trade executes at next bar open.",
            void 0,
            true
          );
          if (wLabelPrev)
            label.delete(wLabelPrev);
          alertCalls.push({ time: b.time, message: "Short early warning \u2014 " + tickerid + " | Price: " + str.tostring(b.close), freq: "once_per_bar" });
        }
        if (i > 0 && wLabelPrev)
          label.delete(wLabelPrev);
      }
      if (cfg.lblTrdStat) {
        if (i === 0)
          years = (now - ms(b.time)) / YEAR;
        const totalTrades = trades;
        const totalWin = winL + winS;
        const totalLoss = lossL + lossS;
        const estimated = dir === 1 ? cap * (b.close / entry) : dir === -1 ? cap * (entry / b.close) : cap;
        const winRate = totalTrades > 0 ? totalWin / totalTrades * 100 : 0;
        const gainPct = (estimated / cfg.dasCapital - 1) * 100;
        const tradeDirTxt = dir === 1 ? "Long" : dir === -1 ? "Short" : "Flat";
        const short = lt(years, cfg.lenBckTst);
        const perTxt = short ? fmt2(cfg.lenBckTst) + " Yrs *** (" + str.tostring(i) + " bars max)" : fmt2(cfg.lenBckTst) + " Year(s)";
        const slTxt = cfg.isStopLoss ? str.tostring(stopLoss * 100, "#.#") + "% \u2014 level: " + fmt2(dir === 1 ? entry * (1 - stopLoss) : dir === -1 ? entry * (1 + stopLoss) : 0) : "Off";
        const sep = "\n\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
        const txt = "\u263C\u263E Trade Statistics | " + period + " | " + perTxt + " | Trade Mode : " + cfg.tradeMode + sep + "\nWin Rate : " + str.tostring(winRate, "#.#") + "% | Trades : " + str.tostring(totalTrades) + "\nWin/Loss : " + str.tostring(totalWin) + "/" + str.tostring(totalLoss) + " | Long  W/L : " + str.tostring(winL) + "/" + str.tostring(lossL) + " | Short W/L : " + str.tostring(winS) + "/" + str.tostring(lossS) + sep + "\nGain/Loss : " + fmt2(gainPct) + "% | Initial/Final Capital : " + fmt2(cfg.dasCapital) + "/" + fmt2(estimated) + sep + "\nStatus : " + tradeDirTxt + (dir !== 0 ? " | Entry Price : " + str.tostring(entry) + " | Unrealized : " + fmt2((estimated / cap - 1) * 100) + "%\nStop Loss : " + slTxt : "") + (short ? "\n*** max available history for this timeframe" : "");
        const statCol = gt(gainPct, 0) ? TEAL : lt(gainPct, 0) ? RED : GRAY;
        if (statLbl.value)
          label.delete(statLbl.value);
        statLbl.value = label.new(
          i + 5,
          b.close,
          txt,
          "bar_index",
          "price",
          statCol,
          "label_left",
          "#FFFFFF",
          "small",
          "left",
          void 0,
          void 0,
          true
        );
      }
      wLabelPrev = wLabel.value;
    }
    exitPlot.push({
      time: b.time,
      value: dir !== 0 ? entry : gt(exit, 0) ? exit : NaN,
      color: dir === 1 ? TEAL : dir === -1 ? RED : GRAY
    });
    if (i === 0)
      logo.value = table.new("bottom_right", 1, 1);
    if (i === last && logo.value) {
      table.cell(logo.value, 0, 0, "\u263C\u263E  ", void 0, void 0, TEAL, void 0, void 0, "normal", void 0, "SoleMare Analytics");
    }
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: exitPlot },
    markers,
    arrows,
    labels: drawn.labels ?? [],
    lines: drawn.lines ?? [],
    tables: drawn.tables ?? [],
    alerts,
    alertCalls
  };
}
var alertConditions = [
  { id: "alert0", title: "Early Warning", message: "SpeedyGonzales : Probable Trade Opportunity\n{{exchange}}:{{ticker}}->\nPrice = {{close}},\nTime = {{time}}" },
  { id: "alert1", title: "Trading Opportunity", message: "SpeedyGonzales : Probable Trade Opportunity\n{{exchange}}:{{ticker}}->\nPrice = {{close}},\nTime = {{time}}" },
  { id: "alert2", title: "Long : Early Warning", message: "SpeedyGonzales - Not Confirmed Probable Long Trade Opportunity\n{{exchange}}:{{ticker}}->\nPrice = {{close}},\nTime = {{time}}" },
  { id: "alert3", title: "Long : Trading Opportunity", message: "SpeedyGonzales - Probable Long Trade Opportunity\n{{exchange}}:{{ticker}}->\nPrice = {{close}},\nTime = {{time}}" },
  { id: "alert4", title: "Short : Early Warning", message: "SpeedyGonzales - Not Confirmed Probable Short Trade Opportunity\n{{exchange}}:{{ticker}}->\nPrice = {{close}},\nTime = {{time}}" },
  { id: "alert5", title: "Short : Trading Opportunity", message: "SpeedyGonzales - Probable Short Trade Opportunity\n{{exchange}}:{{ticker}}->\nPrice = {{close}},\nTime = {{time}}" }
];
var MomentumAccelerationByDgt = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  arrowConfig,
  shapeConfig,
  drawingKinds,
  alertConditions,
  hasAlertFunction
};
export {
  MomentumAccelerationByDgt,
  alertConditions,
  arrowConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
