import {
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/order-blocks-w-realtime-fibs.ts
import {
  str,
  line,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  barsReq: 6,
  percGain: 0,
  opposites: false,
  mitType: "Wicks",
  irrOb: "Length",
  maxObLen: 150,
  showOb: true,
  hideOld: false,
  bullCol: "rgba(76, 175, 80, 0.15)",
  bearCol: "rgba(255, 82, 82, 0.15)",
  showFibs: true,
  retraceMax: true,
  retracelev: "Order Block",
  fibStyle: "Dashed",
  extLines: false,
  textColor: "rgb(255, 253, 253)",
  show236: true,
  color236: "#c2c5ce",
  show382: true,
  color382: "#c2c5ce",
  show50: true,
  color50: "#c2c5ce",
  show618: true,
  color618: "#00ccff",
  show786: true,
  color786: "#c2c5ce",
  showHl: true,
  colorHl: "#c2c5ce"
};
var G0 = "Order Block Settings";
var G1 = "Order Block Display Settings";
var G2 = "Fibs";
var inputConfig = [
  {
    id: "barsReq",
    type: "int",
    title: "Consecutive Bars Required",
    defval: 6,
    group: G0,
    tooltip: "The number of bars required after the last bullish or bearish bar to validate an order block"
  },
  {
    id: "percGain",
    type: "float",
    title: "Percent Gain Required",
    defval: 0,
    step: 0.1,
    group: G0,
    tooltip: "The minimum percent gain or loss of the consecutive bars required to validate an order block"
  },
  {
    id: "opposites",
    type: "bool",
    title: "Require Opposite Order Block",
    defval: false,
    group: G0,
    tooltip: "Requires an order block in the opposite direction of the previous order block before a new order block is marked"
  },
  { id: "mitType", type: "string", title: "Mitigation Type", defval: "Wicks", options: ["Wicks", "Close"] },
  {
    id: "irrOb",
    type: "string",
    title: "Irrelevant Order Block ",
    defval: "Length",
    options: ["Length", "Distance"],
    group: G0,
    tooltip: "Method for considering Order Blocks irrelevant. Either too long (length) or too far away from current price (distance)"
  },
  {
    id: "maxObLen",
    type: "int",
    title: "Max Ob Length or Distance",
    defval: 150,
    group: G0,
    tooltip: "Maximum bar length or % distance away from Order Block to be considered irrelevant"
  },
  { id: "showOb", type: "bool", title: "Show Order Blocks", defval: true, group: G1 },
  { id: "hideOld", type: "bool", title: "Remove Old or Irrelevant Order Blocks", defval: false, group: G1 },
  { id: "bullCol", type: "color", title: "Bullish Color", defval: "rgba(76, 175, 80, 0.15)", group: G1 },
  { id: "bearCol", type: "color", title: "Bearish Color", defval: "rgba(255, 82, 82, 0.15)", group: G1 },
  { id: "showFibs", type: "bool", title: "Show Fibs", defval: true, group: G2 },
  {
    id: "retraceMax",
    type: "bool",
    title: "Stop Fib Recalculation After Retracement",
    defval: true,
    group: G2,
    tooltip: "Will stop fibs from recalculating when a new high or low is made, if the retracement level has been hit"
  },
  { id: "retracelev", type: "string", title: "Rectracement Level", defval: "Order Block", options: ["Order Block", ".50", ".618", ".786"], group: G2 },
  { id: "fibStyle", type: "string", title: "Line style ", defval: "Dashed", options: ["Dashed", "Dotted", "Solid"], group: G2, inline: "2" },
  { id: "extLines", type: "bool", title: "Extend", defval: false, group: G2, inline: "2" },
  { id: "textColor", type: "color", title: "Fib Label Color", defval: "rgb(255, 253, 253)", group: G2 },
  { id: "show236", type: "bool", title: ".236", defval: true, inline: "3", group: G2 },
  { id: "color236", type: "color", title: "", defval: "#c2c5ce", inline: "3", group: G2 },
  { id: "show382", type: "bool", title: ".382", defval: true, inline: "3", group: G2 },
  { id: "color382", type: "color", title: "", defval: "#c2c5ce", inline: "3", group: G2 },
  { id: "show50", type: "bool", title: ".50", defval: true, inline: "3", group: G2 },
  { id: "color50", type: "color", title: "", defval: "#c2c5ce", inline: "3", group: G2 },
  { id: "show618", type: "bool", title: ".618", defval: true, inline: "4", group: G2 },
  { id: "color618", type: "color", title: "", defval: "#00ccff", inline: "4", group: G2 },
  { id: "show786", type: "bool", title: ".786", defval: true, inline: "4", group: G2 },
  { id: "color786", type: "color", title: "", defval: "#c2c5ce", inline: "4", group: G2 },
  { id: "showHl", type: "bool", title: "0 & 1", defval: true, inline: "4", group: G2 },
  { id: "colorHl", type: "color", title: "", defval: "#c2c5ce", inline: "4", group: G2 }
];
var plotConfig = [];
var metadata = {
  title: "Order Blocks W/ Realtime Fibs [QuantVue]",
  shortTitle: "Order Blocks W/ Realtime Fibs [QuantVue]",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 500;
var MAX_BOXES = 50;
var V5_BLUE = "#2962FF";
var V5_TEXT = "#363A45";
var NO_COLOR = "rgba(255, 255, 255, 0)";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && a - b >= -EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && b - a >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const barsReq = cfg.barsReq;
  const mintick = mintickOf(chart);
  const maxObLen = cfg.irrOb === "Distance" ? cfg.maxObLen / 100 : cfg.maxObLen;
  const style = cfg.fibStyle === "Solid" ? "solid" : cfg.fibStyle === "Dotted" ? "dotted" : "dashed";
  const extend = cfg.extLines ? "right" : "none";
  const fibBool = [cfg.showHl, cfg.showHl, cfg.show236, cfg.show382, cfg.show50, cfg.show618, cfg.show786];
  const fibCol = [cfg.colorHl, cfg.colorHl, cfg.color236, cfg.color382, cfg.color50, cfg.color618, cfg.color786];
  const fibLev = ["0", "1", ".236", ".382", ".50", ".618", ".786"];
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS, box: MAX_BOXES });
  const obFibsArr = [];
  const obBoxArr = [];
  let bu = false;
  let be = false;
  let prevBu = false;
  let prevBe = false;
  const alertCalls = [];
  const drawFibs = (f, i) => {
    if (!cfg.showFibs)
      return;
    for (let k = 0; k < f.levArr.length; k++) {
      if (!fibBool[k])
        continue;
      const lev = f.levArr[k];
      f.lineArr.unshift(line.new(f.idx, lev, i, lev, "bar_index", extend, fibCol[k], style));
      f.labArr.unshift(label.new(
        f.idx,
        lev,
        `${fibLev[k]} ($${str.tostring(lev, "mintick", mintick)})`,
        "bar_index",
        "price",
        NO_COLOR,
        "label_right",
        cfg.textColor
      ));
    }
  };
  const deleteFibs = (f) => {
    for (const l of f.lineArr)
      line.delete(l);
    for (const l of f.labArr)
      label.delete(l);
  };
  const bullLevels = (chl, l) => {
    const total = chl - l;
    return [chl, l, chl - total * 0.236, chl - total * 0.382, chl - total * 0.5, chl - total * 0.618, chl - total * 0.786];
  };
  const bearLevels = (chl, h) => {
    const total = h - chl;
    return [chl, h, chl + total * 0.236, chl + total * 0.382, chl + total * 0.5, chl + total * 0.618, chl + total * 0.786];
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const back = i >= barsReq ? bars[i - barsReq] : null;
    const backLow = back ? back.low : NaN;
    const backHigh = back ? back.high : NaN;
    const gainBull = Math.abs(backLow - b.close) / backLow * 100;
    const gainBear = Math.abs(backHigh - b.close) / backHigh * 100;
    const gainCheck = ge(gainBull, cfg.percGain) || ge(gainBear, cfg.percGain);
    const lastDown = back !== null && lt(back.close, back.open);
    const lastUp = back !== null && gt(back.close, back.open);
    let barsCount = 0;
    if (lastDown) {
      for (let k = 0; k <= barsReq; k++)
        if (gt(bars[i - k].close, bars[i - k].open))
          barsCount += 1;
    }
    if (lastUp) {
      for (let k = 0; k <= barsReq; k++)
        if (lt(bars[i - k].close, bars[i - k].open))
          barsCount += 1;
    }
    const bullish = lastDown && barsCount >= barsReq && gainCheck && (cfg.opposites ? !bu : true);
    const bearish = lastUp && barsCount >= barsReq && gainCheck && (cfg.opposites ? !be : true);
    const lines = bullish || bearish ? line.all() : [];
    const labels = bullish || bearish ? label.all() : [];
    if (bullish) {
      for (const l of lines)
        line.delete(l);
      for (const l of labels)
        label.delete(l);
      bu = true;
      be = false;
      const f = {
        a: true,
        bull: true,
        idx: i - barsReq,
        l: back.low,
        h: back.high,
        chl: b.high,
        ret: false,
        levArr: bullLevels(b.high, back.low),
        lineArr: [],
        labArr: []
      };
      drawFibs(f, i);
      obFibsArr.unshift(f);
      if (cfg.showOb) {
        obBoxArr.unshift({ a: true, bull: true, bx: box.new(
          i - barsReq,
          back.high,
          i,
          back.low,
          cfg.bullCol,
          void 0,
          void 0,
          void 0,
          void 0,
          cfg.bullCol,
          void 0,
          void 0,
          V5_TEXT
        ) });
        alertCalls.push({ time: b.time, message: "New Bullish Order Block", freq: "once_per_bar_close" });
      }
    }
    if (bearish) {
      for (const l of lines)
        line.delete(l);
      for (const l of labels)
        label.delete(l);
      be = true;
      bu = false;
      const f = {
        a: true,
        bull: false,
        idx: i - barsReq,
        l: back.low,
        h: back.high,
        chl: b.low,
        ret: false,
        levArr: bearLevels(b.low, back.high),
        lineArr: [],
        labArr: []
      };
      drawFibs(f, i);
      obFibsArr.unshift(f);
      if (cfg.showOb) {
        obBoxArr.unshift({ a: true, bull: false, bx: box.new(
          i - barsReq,
          back.high,
          i,
          back.low,
          cfg.bearCol,
          void 0,
          void 0,
          void 0,
          void 0,
          cfg.bearCol,
          void 0,
          void 0,
          V5_TEXT
        ) });
        alertCalls.push({ time: b.time, message: "New Bearish Order Block", freq: "once_per_bar_close" });
      }
    }
    for (const f of obFibsArr) {
      if (!f.a)
        continue;
      for (const l of f.lineArr)
        line.set_x2(l, i);
      const retlev = cfg.retracelev === "Order Block" ? f.h : cfg.retracelev === ".50" ? f.levArr[4] : cfg.retracelev === ".618" ? f.levArr[5] : f.levArr[6];
      if (f.bull) {
        if (le(b.low, retlev) && cfg.retraceMax && !f.ret) {
          f.ret = true;
          label.new(i, b.low, "\u{1F53A}", "bar_index", "belowbar", V5_BLUE, "none", V5_TEXT);
          alertCalls.push({ time: b.time, message: "Retracement Level Hit", freq: "once_per_bar" });
        }
        if (gt(b.high, f.chl) && !f.ret) {
          f.chl = b.high;
          f.levArr = bullLevels(f.chl, f.l);
          deleteFibs(f);
          drawFibs(f, i);
        }
        const newSame = bullish && i > f.idx + barsReq && !cfg.opposites;
        if (be && !prevBe && cfg.opposites || lt(b.close, f.l) || newSame || cfg.retraceMax && gt(b.high, f.chl)) {
          f.a = false;
          if (newSame)
            deleteFibs(f);
        }
      }
      if (!f.bull) {
        if (ge(b.high, retlev) && cfg.retraceMax && !f.ret) {
          f.ret = true;
          label.new(i, b.low, "\u{1F53B}", "bar_index", "abovebar", V5_BLUE, "none", V5_TEXT);
          alertCalls.push({ time: b.time, message: "Retracement Level Hit", freq: "once_per_bar" });
        }
        if (lt(b.low, f.chl) && !f.ret) {
          f.chl = b.low;
          f.levArr = bearLevels(f.chl, f.h);
          deleteFibs(f);
          drawFibs(f, i);
        }
        const newSame = bearish && i > f.idx + barsReq && !cfg.opposites;
        if (bu && !prevBu && cfg.opposites || gt(b.close, f.h) || newSame || cfg.retraceMax && lt(b.low, f.chl)) {
          f.a = false;
          if (newSame)
            deleteFibs(f);
        }
      }
    }
    for (const o of obBoxArr) {
      if (!o.a)
        continue;
      if (o.a)
        box.set_right(o.bx, i);
      const left = box.get_left(o.bx);
      if (o.bull) {
        const src = cfg.mitType === "Wicks" ? b.low : b.close;
        const top = box.get_top(o.bx);
        if (le(src, top) || cfg.irrOb === "Length" && i - left > maxObLen - 1 || cfg.irrOb === "Distance" && ge(b.low, top * (1 + maxObLen))) {
          o.a = false;
          if (cfg.hideOld)
            box.delete(o.bx);
        }
      } else {
        const src = cfg.mitType === "Wicks" ? b.high : b.close;
        const bottom = box.get_bottom(o.bx);
        if (ge(src, bottom) || cfg.irrOb === "Length" && i - left > maxObLen - 1 || cfg.irrOb === "Distance" && le(b.high, bottom * (1 - maxObLen))) {
          o.a = false;
          if (cfg.hideOld)
            box.delete(o.bx);
        }
      }
    }
    prevBu = bu;
    prevBe = be;
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: drawn.lines ?? [],
    labels: drawn.labels ?? [],
    boxes: drawn.boxes ?? [],
    alertCalls
  };
}
var OrderBlocksWRealtimeFibs = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  OrderBlocksWRealtimeFibs,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
