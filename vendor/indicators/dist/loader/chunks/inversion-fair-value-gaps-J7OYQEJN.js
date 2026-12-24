import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/inversion-fair-value-gaps.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  dispNum: 5,
  signalPref: "Close",
  atrMulti: 0.25,
  green: "rgba(8, 153, 129, 0.2)",
  red: "rgba(242, 54, 69, 0.2)",
  gray: "#787B86"
};
var inputConfig = [
  { id: "dispNum", type: "int", title: "Show Last", defval: 5, min: 1, max: 100 },
  { id: "signalPref", type: "string", title: "Signal Preference", defval: "Close", options: ["Close", "Wick"] },
  { id: "atrMulti", type: "float", title: "ATR Multiplier", defval: 0.25, min: 0, step: 0.25 },
  { id: "green", type: "color", title: "Bull Color", defval: "rgba(8, 153, 129, 0.2)", group: "Colors" },
  { id: "red", type: "color", title: "Bear Color", defval: "rgba(242, 54, 69, 0.2)", group: "Colors" },
  { id: "gray", type: "color", title: "Midline Color", defval: "#787B86", group: "Colors" }
];
var plotConfig = [];
var metadata = {
  title: "Inversion Fair Value Gaps (IFVG) [LuxAlgo]",
  shortTitle: "LuxAlgo - Inversion Fair Value Gaps (IFVG)",
  overlay: true
};
var MAX_OBJECTS = 500;
var BUFFER = 100;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var copyFvgs = (ary) => ary.map((f) => ({ ...f, labs: f.labs.slice() }));
function fvgManage(ary, inv, cTop, cBot, time) {
  if (ary.length >= BUFFER)
    ary.shift();
  for (let k = ary.length - 1; k >= 0; k--) {
    const value = ary[k];
    if (value.dir === 1 && lt(cBot, value.bot)) {
      value.xVal = time;
      inv.push(ary.splice(k, 1)[0]);
    }
    if (value.dir === -1 && gt(cTop, value.top)) {
      value.xVal = time;
      inv.push(ary.splice(k, 1)[0]);
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const wick = cfg.signalPref === "Wick";
  const { green, red, gray } = cfg;
  const invis = String(color.rgb(0, 0, 0, 100));
  return {
    init() {
      const atr = taStep.atr(200);
      const cum = taStep.cum();
      const s = {
        atr,
        cum,
        bullFlags: [],
        bearFlags: [],
        steps: [atr, cum],
        vars: { bullFvg: [], bearFvg: [], bullInv: [], bearInv: [] },
        lists: [],
        series: []
      };
      s.series = [s.bullFlags, s.bearFlags];
      return s;
    },
    copyVars: (v) => ({
      bullFvg: copyFvgs(v.bullFvg),
      bearFvg: copyFvgs(v.bearFvg),
      bullInv: copyFvgs(v.bullInv),
      bearInv: copyFvgs(v.bearInv)
    }),
    bar(s, i, bars) {
      const { bullFvg, bearFvg, bullInv, bearInv } = s.vars;
      const b = bars[i];
      const time = b.time;
      const cTop = Math.max(b.open, b.close);
      const cBot = Math.min(b.open, b.close);
      const close1 = i >= 1 ? bars[i - 1].close : NaN;
      const high2 = i >= 2 ? bars[i - 2].high : NaN;
      const low2 = i >= 2 ? bars[i - 2].low : NaN;
      const scaled = s.atr.step(b.high, b.low, b.close) * cfg.atrMulti;
      const cumHl = s.cum.step(b.high - b.low);
      const atr = Number.isFinite(scaled) ? scaled : cumHl / (i + 1);
      const fvgUp = gt(b.low, high2) && gt(close1, high2);
      const fvgDown = lt(b.high, low2) && lt(close1, low2);
      if (fvgUp && gt(Math.abs(b.low - high2), atr)) {
        bullFvg.push({
          left: bars[i - 1].time,
          top: b.low,
          right: time,
          bot: high2,
          mid: (b.low + high2) / 2,
          dir: 1,
          state: 0,
          labs: [],
          xVal: NaN
        });
      }
      if (fvgDown && gt(Math.abs(low2 - b.high), atr)) {
        bearFvg.push({
          left: bars[i - 1].time,
          top: low2,
          right: time,
          bot: b.high,
          mid: (b.high + low2) / 2,
          dir: -1,
          state: 0,
          labs: [],
          xVal: NaN
        });
      }
      fvgManage(bullFvg, bullInv, cTop, cBot, time);
      fvgManage(bearFvg, bearInv, cTop, cBot, time);
      const invManage = (ary) => {
        let fire = false;
        if (ary.length >= BUFFER)
          ary.shift();
        const ref = (dirUp) => wick ? dirUp ? b.low : b.high : close1;
        for (let k = ary.length - 1; k >= 0; k--) {
          const value = ary[k];
          const { top, bot, dir, state: st } = value;
          if (st === 0 && dir === 1) {
            value.state = 1;
            value.dir = -1;
          }
          if (dir === -1 && st === 0) {
            value.state = 1;
            value.dir = 1;
          }
          if (st >= 1)
            value.right = time;
          if (dir === -1 && st === 1 && lt(b.close, bot) && ge(ref(false), bot) && lt(ref(false), top)) {
            value.labs.push({ x: time, y: top, dir: -1 });
            fire = true;
          }
          if (dir === 1 && st === 1 && gt(b.close, top) && le(ref(true), top) && gt(ref(true), bot)) {
            value.labs.push({ x: time, y: bot, dir: 1 });
            fire = true;
          }
          if (st >= 1 && (dir === -1 && gt(cTop, top) || dir === 1 && lt(cBot, bot)))
            ary.splice(k, 1);
        }
        return fire;
      };
      s.bearFlags[i] = invManage(bullInv);
      s.bullFlags[i] = invManage(bearInv);
    },
    result(s, bars) {
      const n = bars.length;
      const add = (list, o) => {
        list.push(o);
        if (list.length > MAX_OBJECTS + 5)
          list.splice(0, list.length - MAX_OBJECTS);
      };
      const boxes = [];
      const lines = [];
      const labels = [];
      if (n > 0) {
        const i = n - 1;
        const time = bars[i].time;
        const interval = barInterval(bars);
        const sendIt = (ary) => {
          const lastIndex = ary.length - 1;
          ary.forEach((value, index) => {
            if (index <= lastIndex - cfg.dispNum)
              return;
            const col = value.dir === -1 ? green : red;
            const oCol = value.dir === -1 ? red : green;
            const future = barTime(bars, i + 50, interval);
            add(boxes, { time1: value.left, price1: value.top, time2: value.xVal, price2: value.bot, bgColor: col, borderColor: invis });
            add(boxes, { time1: value.xVal, price1: value.top, time2: time, price2: value.bot, bgColor: oCol, borderColor: invis });
            add(lines, { time1: value.left, price1: value.mid, time2: time, price2: value.mid, color: gray, style: "dashed" });
            add(boxes, { time1: time, price1: value.top, time2: future, price2: value.bot, bgColor: oCol, borderColor: invis });
            add(lines, { time1: time, price1: value.mid, time2: future, price2: value.mid, color: gray, style: "dashed" });
            for (const sig of value.labs) {
              if (sig.dir === 1) {
                add(labels, {
                  time: sig.x,
                  price: sig.y,
                  text: "\n\u25B2",
                  style: "text_outline",
                  color: invis,
                  textColor: String(color.new(green, 0)),
                  size: "small"
                });
              } else if (sig.dir === -1) {
                add(labels, {
                  time: sig.x,
                  price: sig.y,
                  text: "\u25BC\n",
                  style: "text_outline",
                  color: invis,
                  textColor: String(color.new(red, 0)),
                  size: "small"
                });
              }
            }
          });
        };
        sendIt(s.vars.bullInv);
        sendIt(s.vars.bearInv);
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        boxes,
        lines,
        labels,
        // alertcondition(bull_signal, "Bullish Signal"); alertcondition(bear_signal, "Bearish Signal")
        alerts: alertStates(alertConditions, bars, [s.bullFlags, s.bearFlags])
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Signal", message: "Alert Fired!" },
  { id: "alert1", title: "Bearish Signal", message: "Alert Fired!" }
];
var InversionFairValueGaps = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  InversionFairValueGaps,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
