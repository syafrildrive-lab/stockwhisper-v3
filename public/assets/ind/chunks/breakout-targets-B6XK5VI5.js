import {
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/breakout-targets.ts
import { taStep, color, str, barTime } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Breakout", message: "Bullish Breakout Detected" },
  { id: "alert1", title: "Bearish Breakout", message: "Bearish Breakout Detected" },
  { id: "alert2", title: "TP1 Hit", message: "Take Profit 1 Hit" },
  { id: "alert3", title: "TP2 Hit", message: "Take Profit 2 Hit" },
  { id: "alert4", title: "TP3 Hit", message: "Take Profit 3 Hit" },
  { id: "alert5", title: "SL Hit", message: "Stop Loss Hit" }
];
var defaultInputs = {
  len: 99,
  preventOverlap: true,
  showTp: true,
  atrPeriod: 14,
  slMultiplier: 5,
  tp1Multiplier: 0.5,
  tp2Multiplier: 1,
  tp3Multiplier: 1.5,
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  {
    id: "len",
    type: "int",
    title: "Range Detection Period",
    defval: 99,
    group: "Main Settings",
    tooltip: "The period used to calculate the range for breakout detection."
  },
  {
    id: "preventOverlap",
    type: "bool",
    title: "Prevent Overlap",
    defval: true,
    group: "Main Settings",
    tooltip: "If enabled, prevents new boxes from overlapping with existing ones."
  },
  {
    id: "showTp",
    type: "bool",
    title: "Show Take Profit Levels",
    defval: true,
    group: "Targets",
    tooltip: "Toggle visibility of take profit target levels."
  },
  {
    id: "atrPeriod",
    type: "int",
    title: "Volatility (ATR) period",
    defval: 14,
    min: 1,
    group: "Targets",
    tooltip: "Period for Average True Range (ATR) calculation used for volatility."
  },
  {
    id: "slMultiplier",
    type: "float",
    title: "Stop Loss ATR Multiplier",
    defval: 5,
    min: 0.1,
    step: 0.1,
    group: "Targets",
    tooltip: "Multiplier for ATR to calculate Stop Loss distance."
  },
  {
    id: "tp1Multiplier",
    type: "float",
    title: "TP1 Multiplier",
    defval: 0.5,
    min: 0.1,
    step: 0.1,
    group: "Targets",
    tooltip: "Multiplier for risk distance to calculate Take Profit 1."
  },
  {
    id: "tp2Multiplier",
    type: "float",
    title: "TP2 Multiplier",
    defval: 1,
    min: 0.1,
    step: 0.1,
    group: "Targets",
    tooltip: "Multiplier for risk distance to calculate Take Profit 2."
  },
  {
    id: "tp3Multiplier",
    type: "float",
    title: "TP3 Multiplier",
    defval: 1.5,
    min: 0.1,
    step: 0.1,
    group: "Targets",
    tooltip: "Multiplier for risk distance to calculate Take Profit 3."
  },
  {
    id: "green",
    type: "color",
    title: "Bullish Colour",
    defval: "#00ffbb",
    group: "Appearance",
    tooltip: "Color used for bullish visuals and positive sentiment texts."
  },
  {
    id: "red",
    type: "color",
    title: "Bearish Colour",
    defval: "#ff1100",
    group: "Appearance",
    tooltip: "Color used for bearish visuals and negative sentiment texts."
  }
];
var plotConfig = [];
var metadata = {
  title: "Breakout Targets [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Breakout Targets",
  overlay: true
};
var MAX_BOXES = 500;
var MAX_LINES = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var lt = (a, b) => gt(b, a);
var le = (a, b) => ge(b, a);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function register(list, obj, max) {
  list.push(obj);
  if (list.length > max + 5) {
    let excess = list.length - max;
    for (let k = 0; k < list.length && excess > 0; ) {
      if (list[k].kept) {
        k++;
      } else {
        list[k].dead = true;
        list.splice(k, 1);
        excess--;
      }
    }
  }
  return obj;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, green, red } = cfg;
  const overlap = !cfg.preventOverlap;
  const half = Math.trunc(len / 2);
  const red70 = String(color.new(red, 70));
  const green70 = String(color.new(green, 70));
  const red80 = String(color.new(red, 80));
  const green80 = String(color.new(green, 80));
  const red95 = String(color.new(red, 95));
  const green95 = String(color.new(green, 95));
  let chartFg = "";
  let mintick = 0.01;
  let fg90 = "";
  let fg50 = "";
  const priceText = (v) => str.tostring(v, "mintick", mintick);
  return {
    init(_bars, chart) {
      chartFg = foregroundColorOf(chart);
      mintick = mintickOf(chart);
      fg90 = String(color.new(chartFg, 90));
      fg50 = String(color.new(chartFg, 50));
      const s = {
        pivh: new PivotStep(half, half, true),
        pivl: new PivotStep(half, half, false),
        v1: taStep.wma(),
        v2: taStep.ema(len),
        cross: taStep.crossunder(),
        volatility: taStep.atr(cfg.atrPeriod),
        atrLen: taStep.atr(len),
        markers: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [],
        vars: {
          allBoxes: [],
          allLines: [],
          boxes: [],
          boxesU: [],
          boxesL: [],
          centerLines: [],
          tradeLines: [],
          tradeLabels: [],
          fills: [],
          tradeDir: 0,
          tp3Hit: false,
          pivhLvl: NaN,
          pivhIndex: NaN,
          pivlLvl: NaN,
          pivlIndex: NaN,
          wede: 0
        },
        lists: [],
        series: []
      };
      s.steps = [s.pivh, s.pivl, s.v1, s.v2, s.cross, s.volatility, s.atrLen];
      s.lists = [s.markers, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { allBoxes, allLines, boxes, boxesU, boxesL, centerLines } = v;
      const newBox = (left, top, right, bottom, bg) => register(allBoxes, { dead: false, left, top, right, bottom, bg }, MAX_BOXES);
      const bar = bars[i];
      const { close } = bar;
      const pivh = s.pivh.step(i, bar.high);
      const pivl = s.pivl.step(i, bar.low);
      const body = Math.abs(bar.close - bar.open);
      const crossunder = s.cross.step(s.v1.step(body, len), s.v2.step(body));
      const volatility = s.volatility.step(bar.high, bar.low, bar.close);
      const atrLen = s.atrLen.step(bar.high, bar.low, bar.close);
      if (!Number.isNaN(pivh)) {
        v.pivhLvl = bars[i - half].high;
        v.pivhIndex = i - half;
      }
      if (!Number.isNaN(pivl)) {
        v.pivlLvl = bars[i - half].low;
        v.pivlIndex = i - half;
      }
      const vola = atrLen / 2;
      if (boxes.length > 0)
        v.wede = boxes[0].dead ? NaN : boxes[0].right;
      if (crossunder) {
        let h = NaN;
        let l = NaN;
        let startIdx;
        if (v.pivhIndex > v.pivlIndex) {
          h = v.pivhLvl;
          startIdx = v.pivhIndex;
          const dist = i - startIdx;
          if (dist > 0) {
            let minVal = bar.high;
            for (let k = 0; k <= dist - 1; k++)
              minVal = Math.min(minVal, bars[i - k].low);
            l = minVal;
          }
        } else {
          l = v.pivlLvl;
          startIdx = v.pivlIndex;
          const dist = i - startIdx;
          if (dist > 0) {
            let maxVal = bar.low;
            for (let k = 0; k <= dist - 1; k++)
              maxVal = Math.max(maxVal, bars[i - k].high);
            h = maxVal;
          }
        }
        if (!Number.isNaN(h) && !Number.isNaN(l) && ge(h, close) && ge(close, l) && (overlap || startIdx > v.wede)) {
          boxes.unshift(newBox(startIdx, h, i, l, fg90));
          boxesU.unshift(newBox(startIdx, h, i, h - vola, red70));
          boxesL.unshift(newBox(startIdx, l + vola, i, l, green70));
          const centerY = (h + l) / 2;
          centerLines.unshift(register(
            allLines,
            { dead: false, x1: startIdx, y1: centerY, x2: i, y2: centerY, color: fg50, width: 1, style: "dashed" },
            MAX_LINES
          ));
        }
      }
      let upbreak = 0;
      let downbreak = 0;
      let newBreakout = false;
      for (let k = boxes.length - 1; k >= 0; k--) {
        const b = boxes[k];
        const top = b.dead ? NaN : b.top;
        const bot = b.dead ? NaN : b.bottom;
        const isUp = gt(close, top);
        if (isUp || gt(bot, close)) {
          if (isUp)
            upbreak = bot;
          else
            downbreak = top;
          boxes.splice(k, 1);
          boxesU.splice(k, 1);
          boxesL.splice(k, 1);
          centerLines.splice(k, 1);
          if (cfg.showTp) {
            newBreakout = true;
            v.tradeDir = isUp ? 1 : -1;
            v.tp3Hit = false;
            const sl = isUp ? bar.low - volatility * cfg.slMultiplier : bar.high + volatility * cfg.slMultiplier;
            const risk = Math.abs(close - sl);
            const sign = isUp ? 1 : -1;
            const tp1 = close + sign * risk * cfg.tp1Multiplier;
            const tp2 = close + sign * risk * cfg.tp2Multiplier;
            const tp3 = close + sign * risk * cfg.tp3Multiplier;
            for (const ln of v.tradeLines) {
              ln.dead = true;
              allLines.splice(allLines.indexOf(ln), 1);
            }
            const entryColor = isUp ? green : red;
            const levels = [
              [close, entryColor, "Entry \u25B8 "],
              [sl, red80, "\u2718 SL \u25B8 "],
              [tp1, green80, " \u2714 TP1 \u25B8 "],
              [tp2, green80, " \u2714 TP2 \u25B8 "],
              [tp3, green80, " \u2714 TP3 \u25B8 "]
            ];
            v.tradeLines = [];
            v.tradeLabels = [];
            for (const [y, col, text] of levels) {
              v.tradeLines.push(register(
                allLines,
                { dead: false, kept: true, x1: i, y1: y, x2: i, y2: y, color: col, width: 3, style: "solid" },
                MAX_LINES
              ));
              v.tradeLabels.push({ dead: false, x: i, y, text: text + priceText(y), color: col });
            }
            v.fills = [
              { line1: v.tradeLines[0], line2: v.tradeLines[1], color: red95 },
              { line1: v.tradeLines[0], line2: v.tradeLines[4], color: green95 }
            ];
          }
        } else {
          for (const box of [b, boxesU[k], boxesL[k]])
            if (!box.dead)
              box.right = i;
          if (!centerLines[k].dead)
            centerLines[k].x2 = i;
        }
      }
      const { tradeLines, tradeLabels, tradeDir } = v;
      if (!newBreakout && !v.tp3Hit) {
        for (const ln of tradeLines)
          ln.x2 = i;
        for (const lb of tradeLabels)
          lb.x = i;
        const tp3Level = tradeLines.length > 0 ? tradeLines[4].y1 : NaN;
        if (!Number.isNaN(tp3Level)) {
          if (tradeDir === 1 && ge(bar.high, tp3Level))
            v.tp3Hit = true;
          else if (tradeDir === -1 && ge(tp3Level, bar.low))
            v.tp3Hit = true;
        }
      }
      const isUpbreak = !Number.isNaN(upbreak) && !eq(upbreak, 0);
      const isDownbreak = !Number.isNaN(downbreak) && !eq(downbreak, 0);
      const [slVal, tp1Val, tp2Val, tp3Val] = tradeLines.length > 0 ? [tradeLines[1].y1, tradeLines[2].y1, tradeLines[3].y1, tradeLines[4].y1] : [NaN, NaN, NaN, NaN];
      const high1 = i > 0 ? bars[i - 1].high : NaN;
      const low1 = i > 0 ? bars[i - 1].low : NaN;
      let tp1HitCond = false;
      let tp2HitCond = false;
      let tp3HitCondAlert = false;
      let slHitCond = false;
      if (!Number.isNaN(tp1Val)) {
        if (tradeDir === 1) {
          tp1HitCond = ge(bar.high, tp1Val) && lt(high1, tp1Val);
          tp2HitCond = ge(bar.high, tp2Val) && lt(high1, tp2Val);
          tp3HitCondAlert = ge(bar.high, tp3Val) && lt(high1, tp3Val);
          slHitCond = le(bar.low, slVal) && gt(low1, slVal);
        } else if (tradeDir === -1) {
          tp1HitCond = le(bar.low, tp1Val) && gt(low1, tp1Val);
          tp2HitCond = le(bar.low, tp2Val) && gt(low1, tp2Val);
          tp3HitCondAlert = le(bar.low, tp3Val) && gt(low1, tp3Val);
          slHitCond = ge(bar.high, slVal) && lt(high1, slVal);
        }
      }
      const flags = [isUpbreak, isDownbreak, tp1HitCond, tp2HitCond, tp3HitCondAlert, slHitCond];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(bar.time);
      }
      if (isUpbreak) {
        s.markers.push({
          time: bar.time,
          position: "atPriceBottom",
          price: upbreak,
          shape: "labelUp",
          color: green,
          text: "\u25B2",
          textColor: chartFg
        });
      }
      if (isDownbreak) {
        s.markers.push({
          time: bar.time,
          position: "atPriceTop",
          price: downbreak,
          shape: "labelDown",
          color: red,
          text: "\u25BC",
          textColor: chartFg
        });
      }
    },
    copyVars: (v) => {
      const copies = /* @__PURE__ */ new Map();
      const cp = (o) => {
        if (o.dead)
          return o;
        let c = copies.get(o);
        if (!c) {
          c = { ...o };
          copies.set(o, c);
        }
        return c;
      };
      const tradeLines = v.tradeLines.map(cp);
      return {
        allBoxes: v.allBoxes.map(cp),
        allLines: v.allLines.map(cp),
        boxes: v.boxes.map(cp),
        boxesU: v.boxesU.map(cp),
        boxesL: v.boxesL.map(cp),
        centerLines: v.centerLines.map(cp),
        tradeLines,
        tradeLabels: v.tradeLabels.map((l) => ({ ...l })),
        fills: v.fills.map((f) => ({ line1: cp(f.line1), line2: cp(f.line2), color: f.color })),
        tradeDir: v.tradeDir,
        tp3Hit: v.tp3Hit,
        pivhLvl: v.pivhLvl,
        pivhIndex: v.pivhIndex,
        pivlLvl: v.pivlLvl,
        pivlIndex: v.pivlIndex,
        wede: v.wede
      };
    },
    result(s, bars) {
      const n = bars.length;
      const { allBoxes, allLines, tradeLabels, fills } = s.vars;
      const time = (index) => barTime(bars, index);
      const lineOut = (ln) => ({
        time1: time(ln.x1),
        price1: ln.y1,
        time2: time(ln.x2),
        price2: ln.y2,
        color: ln.color,
        width: ln.width,
        style: ln.style
      });
      const boxOut = allBoxes.map((b) => ({
        time1: time(b.left),
        price1: b.top,
        time2: time(b.right),
        price2: b.bottom,
        bgColor: b.bg,
        borderColor: "transparent",
        textColor: "#FFFFFF"
      }));
      const drawn = (ln) => !Number.isNaN(ln.y1) && !Number.isNaN(ln.y2);
      const labels = tradeLabels.filter((lb) => !Number.isNaN(lb.y)).map((lb) => ({
        time: time(lb.x),
        price: lb.y,
        text: lb.text,
        color: lb.color,
        textColor: "#FFFFFF",
        style: "label_left"
      }));
      const linefills = fills.filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: lineOut(f.line1), line2: lineOut(f.line2), color: f.color }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        boxes: boxOut,
        lines: allLines.filter(drawn).map(lineOut),
        labels,
        linefills,
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var BreakoutTargets = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  BreakoutTargets,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
