import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-swing-indicator-v2.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiSource: "close",
  rsiLength: 7,
  rsiOverbought: 70,
  rsiOversold: 30
};
var inputConfig = [
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 7 },
  { id: "rsiOverbought", type: "int", title: "RSI Overbought", defval: 70, min: 51, max: 100 },
  { id: "rsiOversold", type: "int", title: "RSI Oversold", defval: 30, min: 1, max: 49 }
];
var plotConfig = [];
var metadata = {
  title: "RSI Swing Indicator",
  shortTitle: "RSI Swing Indicator",
  overlay: true
};
var MAX_OBJECTS = 50;
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var RED = "#FF5252";
var GREEN = "#4CAF50";
var BLUE = "#2196F3";
var TEXT = "#363A45";
function copySwingVars(v) {
  const map = /* @__PURE__ */ new Map();
  const labels = v.labels.map((l) => {
    const c = { ...l };
    map.set(l, c);
    return c;
  });
  const lines = v.lines.map((l) => {
    const c = { ...l };
    map.set(l, c);
    return c;
  });
  const held = (o) => o === null ? null : map.get(o) ?? { ...o };
  return {
    ...v,
    labels,
    lines,
    labelll: held(v.labelll),
    labelhh: held(v.labelhh),
    lineUp: held(v.lineUp),
    lineDown: held(v.lineDown)
  };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSource);
  const limit = (list) => {
    if (list.length > MAX_OBJECTS + 5)
      list.splice(0, list.length - MAX_OBJECTS);
  };
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      return {
        rsi,
        steps: [rsi],
        lists: [],
        series: [],
        vars: {
          labels: [],
          lines: [],
          laststate: 0,
          hh: NaN,
          ll: NaN,
          labelll: null,
          labelhh: null,
          lineUp: null,
          lineDown: null,
          lastHhPrice: 0,
          lastLlPrice: 0
        }
      };
    },
    copyVars: copySwingVars,
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low } = bars[i];
      const rsi = s.rsi.step(value(bars[i]));
      if (i === 0) {
        v.hh = low;
        v.ll = high;
      }
      const isOverbought = ge(rsi, cfg.rsiOverbought);
      const isOversold = le(rsi, cfg.rsiOversold);
      const obLabelText = () => lt(v.lastHhPrice, high) ? "HH" : "LH";
      const osLabelText = () => lt(v.lastLlPrice, low) ? "HL" : "LL";
      const moveOversold = () => {
        if (v.labelll) {
          v.labelll.x = i;
          v.labelll.y = low;
          v.labelll.text = osLabelText();
        }
        if (v.lineDown) {
          v.lineDown.x1 = i;
          v.lineDown.y1 = low;
        }
      };
      const moveOverbought = () => {
        if (v.labelhh) {
          v.labelhh.x = i;
          v.labelhh.y = high;
          v.labelhh.text = obLabelText();
        }
        if (v.lineUp) {
          v.lineUp.x1 = i;
          v.lineUp.y1 = high;
        }
      };
      if (v.laststate === 2 && isOverbought) {
        v.hh = high;
        v.labelhh = { x: i, y: NaN, text: obLabelText(), above: true };
        v.labels.push(v.labelhh);
        limit(v.labels);
        v.lastLlPrice = v.labelll ? v.labelll.y : NaN;
        v.lineUp = { x1: i, y1: high, x2: v.labelll ? v.labelll.x : NaN, y2: v.labelll ? v.labelll.y : NaN };
        v.lines.push(v.lineUp);
        limit(v.lines);
      }
      if (v.laststate === 1 && isOversold) {
        v.ll = low;
        v.labelll = { x: i, y: NaN, text: osLabelText(), above: false };
        v.labels.push(v.labelll);
        limit(v.labels);
        v.lastHhPrice = v.labelhh ? v.labelhh.y : NaN;
        v.lineDown = { x1: i, y1: high, x2: v.labelhh ? v.labelhh.x : NaN, y2: v.labelhh ? v.labelhh.y : NaN };
        v.lines.push(v.lineDown);
        limit(v.lines);
      }
      if (isOverbought) {
        if (ge(high, v.hh)) {
          v.hh = high;
          moveOverbought();
        }
        v.laststate = 1;
      }
      if (isOversold) {
        if (le(low, v.ll)) {
          v.ll = low;
          moveOversold();
        }
        v.laststate = 2;
      }
      if (v.laststate === 1 && le(v.hh, high)) {
        v.hh = high;
        moveOverbought();
      }
      if (v.laststate === 2 && ge(v.ll, low)) {
        v.ll = low;
        moveOversold();
      }
    },
    result(s, bars) {
      const T = (index) => bars[index].time;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        labels: s.vars.labels.map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: l.above ? RED : GREEN,
          textColor: TEXT,
          style: l.above ? "label_down" : "label_up",
          size: "tiny",
          yloc: l.above ? "abovebar" : "belowbar"
        })),
        // a line with an na coordinate is not drawn
        lines: s.vars.lines.filter((l) => !isNaN(l.x2) && !isNaN(l.y2)).map((l) => ({
          time1: T(l.x1),
          price1: l.y1,
          time2: T(l.x2),
          price2: l.y2,
          color: BLUE,
          width: 1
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
var RsiSwingIndicatorV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiSwingIndicatorV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
