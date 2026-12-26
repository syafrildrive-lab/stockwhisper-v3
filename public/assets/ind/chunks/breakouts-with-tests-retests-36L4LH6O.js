import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/breakouts-with-tests-retests.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  display: "Bullish AND Bearish",
  mult: 1,
  maxBars: 500,
  showReTest: "All",
  minBars: 0,
  setBack: true,
  left: 10,
  right: 1,
  bull1Color: "#08998145",
  bull2Color: "#F2364545",
  bear1Color: "#F2364545",
  bear2Color: "#08998145",
  labSize: "small"
};
var inputConfig = [
  { id: "display", type: "string", title: "Display", defval: "Bullish AND Bearish", options: ["Bullish OR Bearish", "Bullish AND Bearish", "Bearish", "Bullish"] },
  { id: "mult", type: "float", title: "Width", defval: 1, step: 0.1 },
  { id: "maxBars", type: "int", title: "Maximum Bars", defval: 500 },
  { id: "showReTest", type: "string", title: "Display Test/Retest Labels", defval: "All", options: ["All", "Last"] },
  { id: "minBars", type: "int", title: "Minimum Bars", defval: 0, min: 0 },
  { id: "setBack", type: "bool", title: "Set Back To Last Retest", defval: true },
  { id: "left", type: "int", title: "Left", defval: 10, min: 1, group: "Swings" },
  { id: "right", type: "int", title: "Right", defval: 1, min: 1, group: "Swings" },
  { id: "bull1Color", type: "color", title: "Bullish ", defval: "#08998145", inline: "bull", group: "Style" },
  { id: "bull2Color", type: "color", title: "", defval: "#F2364545", inline: "bull", group: "Style" },
  { id: "bear1Color", type: "color", title: "Bearish", defval: "#F2364545", inline: "bear", group: "Style" },
  { id: "bear2Color", type: "color", title: "", defval: "#08998145", inline: "bear", group: "Style" },
  { id: "labSize", type: "string", title: "Label Size", defval: "small", options: ["tiny", "small", "normal", "large"] }
];
var plotConfig = [];
var metadata = {
  title: "Swing Breakouts Tests & Retests [LuxAlgo]",
  shortTitle: "LuxAlgo - Swing Breakouts Tests & Retests",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { display, maxBars, minBars, setBack, right } = cfg;
  const last = cfg.showReTest === "Last";
  const isNa = (v) => v === null || v === void 0 || Number.isNaN(v);
  const limit = (list) => {
    if (list.length > MAX_OBJECTS + 5)
      for (const old of list.splice(0, list.length - MAX_OBJECTS))
        old.deleted = true;
  };
  const newBox = (v, left, top, rightBar, bottom, bg) => {
    const o = { left, top, right: rightBar, bottom, bg, deleted: false };
    v.boxes.push(o);
    limit(v.boxes);
    return o;
  };
  const remove = (list, o) => {
    if (!o || o.deleted)
      return;
    o.deleted = true;
    list.splice(list.indexOf(o), 1);
  };
  const solid = (c) => String(color.rgb(color.r(c), color.g(c), color.b(c)));
  const newLabel = (v, i, bullSide, state, y) => {
    const o = bullSide ? state === 1 ? { x: i, y, text: "\u25B2", textColor: solid(cfg.bull1Color), style: "label_up", deleted: false } : { x: i, y, text: "\u25BD", textColor: solid(cfg.bull2Color), style: "label_down", deleted: false } : state === 1 ? { x: i, y, text: "\u25BC", textColor: solid(cfg.bear1Color), style: "label_down", deleted: false } : { x: i, y, text: "\u25B3", textColor: solid(cfg.bear2Color), style: "label_up", deleted: false };
    v.labels.push(o);
    limit(v.labels);
    return o;
  };
  const mayAdd = (aLab, i) => aLab.length === 0 || last ? true : cfg.showReTest === "All" && i - aLab[0].x > minBars;
  const addLabel = (v, aLab, lab) => {
    aLab.unshift(lab);
    if (last && aLab.length > 1)
      remove(v.labels, aLab.pop());
  };
  const step = (v, b, i, side, up, atr, pivot, boxNow) => {
    const { open, close } = b;
    const { left, right: boxRight, top, bottom } = boxNow;
    if (side.state === 0) {
      if (!isNa(pivot)) {
        side.bx = up ? newBox(v, i - right, pivot + atr, i, pivot, cfg.bull1Color) : newBox(v, i - right, pivot, i, pivot - atr, cfg.bear1Color);
        side.state = 1;
        side.lab1 = [];
        side.lab2 = [];
        side.price = pivot;
      }
    } else if (side.state === 1) {
      if (boxRight - left >= maxBars) {
        if (side.lab1.length === 0)
          remove(v.boxes, side.bx);
        else if (setBack && side.bx)
          side.bx.right = side.lab1[0].x;
        side.state = 0;
      } else {
        if (side.bx)
          side.bx.right = i;
        if (up ? lt(close, bottom) : gt(close, top)) {
          side.bx = newBox(v, i, top, i, bottom, up ? cfg.bull2Color : cfg.bear2Color);
          side.state = 2;
          side.price = up ? top : bottom;
        }
        const test = up ? gt(close, top) && lt(open, top) : lt(close, bottom) && gt(open, bottom);
        if (test && mayAdd(side.lab1, i))
          addLabel(v, side.lab1, newLabel(v, i, up, 1, side.price));
      }
    } else if (side.state === 2) {
      if (boxRight - left >= maxBars) {
        if (side.lab2.length === 0)
          remove(v.boxes, side.bx);
        else if (setBack && side.bx)
          side.bx.right = side.lab2[0].x;
        side.state = 0;
      } else {
        if (side.bx)
          side.bx.right = i;
        if (up ? gt(close, top) : lt(close, bottom))
          side.state = 0;
        const retest = up ? lt(close, bottom) && gt(open, bottom) : gt(close, top) && lt(open, top);
        if (retest && mayAdd(side.lab2, i))
          addLabel(v, side.lab2, newLabel(v, i, up, 2, side.price));
      }
    }
  };
  const snapshot = (b) => b && !b.deleted ? { left: b.left, right: b.right, top: b.top, bottom: b.bottom } : { left: NaN, right: NaN, top: NaN, bottom: NaN };
  return {
    init() {
      const atr = taStep.atr(200);
      const ph = new PivotStep(cfg.left, right, true);
      const pl = new PivotStep(cfg.left, right, false);
      return {
        atr,
        ph,
        pl,
        steps: [atr, ph, pl],
        lists: [],
        series: [],
        vars: {
          boxes: [],
          labels: [],
          cum: 0,
          bull: { bx: null, state: 0, price: NaN, lab1: [], lab2: [] },
          bear: { bx: null, state: 0, price: NaN, lab1: [], lab2: [] }
        }
      };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const a = s.atr.step(b.high, b.low, b.close);
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      v.cum += b.high - b.low;
      const atr = (isNa(a) ? v.cum / (i + 1) : a) * cfg.mult;
      const bullBox = snapshot(v.bull.bx);
      const bearBox = snapshot(v.bear.bx);
      if (display === "Bullish" || display === "Bullish AND Bearish" || display === "Bullish OR Bearish" && v.bear.state === 0) {
        step(v, b, i, v.bull, true, atr, pl, bullBox);
      }
      if (display === "Bearish" || display === "Bullish AND Bearish" || display === "Bullish OR Bearish" && v.bull.state === 0) {
        step(v, b, i, v.bear, false, atr, ph, bearBox);
      }
    },
    // the drawings and the bins pointing at them (one clone keeps the shared objects shared)
    copyVars: (v) => structuredClone(v),
    result(s, bars) {
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        boxes: s.vars.boxes.map((b) => ({
          time1: T(b.left),
          price1: b.top,
          time2: T(b.right),
          price2: b.bottom,
          bgColor: b.bg,
          borderColor: "transparent"
        })),
        labels: s.vars.labels.map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: "transparent",
          textColor: l.textColor,
          style: l.style,
          size: cfg.labSize
        }))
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
var BreakoutsWithTestsRetests = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BreakoutsWithTestsRetests,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
