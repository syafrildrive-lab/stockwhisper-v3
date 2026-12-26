import {
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/gaps-imbalances-wicks-by-leviathan.ts
import {
  ta,
  str,
  timeframe,
  line,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  boxtype: "Imbalance",
  tfinput: "",
  showmiddleline: true,
  showbottomline: true,
  showtopline: true,
  showup: true,
  showdown: true,
  // input colours: #90bff965 is stored with the alpha 0.4 (byte 102)
  upcol1: "#90BFF966",
  upbordercol: "#4CAF4F00",
  uptextcol: "#787B86",
  downcol1: "#9575CD66",
  downbordercol: "#FF525200",
  downtextcol: "#787B86",
  extendtilfilled: true,
  filledtype: "Touch",
  lookback: true,
  daysBack: 150,
  hidefilled: false,
  showboxes: true,
  conditiontype: "ATR",
  atrlength: 30,
  atrmult: 1,
  pctcond: 0.3,
  pctmult: 1,
  showboxtext: true,
  textType: "Labels + Timeframe",
  textsize: "Size: Tiny",
  textvalign: "Center",
  texthalign: "Middle",
  imbtext: "IMB",
  gaptext: "GAP",
  wicktext: "WICK",
  actionbool: false,
  actiondel: "Stop Zone",
  nmbars: 3500,
  linestyle: "Dotted",
  // color.rgb(178, 181, 190, 31): alpha 0.69, byte 176
  lineCol: "#B2B5BEB0",
  nbars: 4,
  maxBoxes: 499
};
var GEN = "General Settings";
var FIL = "Filter Settings";
var LAB = "Zone Labels";
var OTH = "Other Settings";
var inputConfig = [
  { id: "boxtype", type: "string", title: "Zone Type\u2006\u2002\u2002", defval: "Imbalance", options: ["Imbalance", "Gap", "Wick"], group: GEN, inline: "1" },
  { id: "tfinput", type: "timeframe", title: "\u2002-\u2002", defval: "", group: GEN, inline: "1" },
  { id: "showmiddleline", type: "bool", title: "Middle Line\u2002\u2002", defval: true, inline: "ln", group: GEN },
  { id: "showbottomline", type: "bool", title: "Bottom Line\u2002\u2002", defval: true, inline: "ln", group: GEN },
  { id: "showtopline", type: "bool", title: "Top Line\u2002\u2002", defval: true, inline: "ln", group: GEN },
  { id: "showup", type: "bool", title: "UP Zones\u2002\u2002\u2002\u2002 \u2002\u2002\u2002\u2002\u2002\u2002\u2002", defval: true, inline: "appup", group: GEN },
  { id: "showdown", type: "bool", title: "DOWN Zones\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002", defval: true, inline: "appdown", group: GEN },
  { id: "upcol1", type: "color", title: "\u2002\u2002", defval: "#90BFF966", inline: "appup", group: GEN },
  { id: "upbordercol", type: "color", title: "", defval: "#4CAF4F00", inline: "appup", group: GEN },
  { id: "uptextcol", type: "color", title: "", defval: "#787B86", inline: "appup", group: GEN },
  { id: "downcol1", type: "color", title: "\u2002\u2002", defval: "#9575CD66", inline: "appdown", group: GEN },
  { id: "downbordercol", type: "color", title: "", defval: "#FF525200", inline: "appdown", group: GEN },
  { id: "downtextcol", type: "color", title: "", defval: "#787B86", inline: "appdown", group: GEN },
  { id: "extendtilfilled", type: "bool", title: "", defval: true, group: GEN, inline: "fill" },
  { id: "filledtype", type: "string", title: "Fill Condition\u2002\u2002\u2009\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002", defval: "Touch", options: ["Touch", "Full Fill", "Half Fill"], group: GEN, inline: "fill" },
  { id: "lookback", type: "bool", title: "", defval: true, inline: "lb", group: GEN },
  { id: "daysBack", type: "float", title: "Lookback (D)\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002\u2002", defval: 150, group: GEN, inline: "lb" },
  { id: "hidefilled", type: "bool", title: "Hide Filled Levels", defval: false, inline: "hd", group: GEN },
  { id: "showboxes", type: "bool", title: "Show Boxes", defval: true, inline: "hd", group: GEN },
  { id: "conditiontype", type: "string", title: "Filter Type\u2002\u2002", defval: "ATR", options: ["Percentage", "ATR", "None"], group: FIL },
  { id: "atrlength", type: "int", title: "ATR Length + Mult.", defval: 30, step: 1, group: FIL, inline: "atr" },
  { id: "atrmult", type: "float", title: "", defval: 1, step: 0.1, group: FIL, inline: "atr" },
  { id: "pctcond", type: "float", title: "Percentage + Mult.", defval: 0.3, step: 0.1, group: FIL, inline: "pct" },
  { id: "pctmult", type: "float", title: "", defval: 1, step: 0.1, group: FIL, inline: "pct" },
  { id: "showboxtext", type: "bool", title: "\u2002\u2002\u2002", defval: true, group: LAB, inline: "txt" },
  { id: "textType", type: "string", title: "", defval: "Labels + Timeframe", group: LAB, options: ["Labels", "Volume", "Labels + Timeframe", "Labels + Timeframe + Volume"], inline: "txt" },
  { id: "textsize", type: "string", title: "", defval: "Size: Tiny", options: ["Size: Normal", "Size: Large", "Size: Small", "Size: Tiny", "Size: Auto"], inline: "txt", group: LAB },
  { id: "textvalign", type: "string", title: "Position\u2002", defval: "Center", options: ["Center", "Top", "Bottom"], inline: "pos", group: LAB },
  { id: "texthalign", type: "string", title: "", defval: "Middle", options: ["Middle", "Right", "Left"], inline: "pos", group: LAB },
  { id: "imbtext", type: "string", title: "Imbalance Label", defval: "IMB", group: LAB },
  { id: "gaptext", type: "string", title: "Gap Label", defval: "GAP", group: LAB },
  { id: "wicktext", type: "string", title: "Wick Label", defval: "WICK", group: LAB },
  { id: "actionbool", type: "bool", title: "", defval: false, inline: "act", group: OTH },
  { id: "actiondel", type: "string", title: "", defval: "Stop Zone", options: ["Stop Zone", "Delete Zone"], inline: "act", group: OTH },
  { id: "nmbars", type: "int", title: "after", defval: 3500, inline: "act", group: OTH, tooltip: "Delete/Stop Zone after X number of candles" },
  { id: "linestyle", type: "string", title: "Line Style", defval: "Dotted", options: ["Solid", "Dashed", "Dotted"], inline: "l", group: OTH },
  { id: "lineCol", type: "color", title: "", defval: "#B2B5BEB0", inline: "l", group: OTH },
  { id: "nbars", type: "int", title: "Zone Length", defval: 4, group: OTH, tooltip: "Length of the zone (in bars) if Fill Condition is turned off" },
  { id: "maxBoxes", type: "int", title: "Max Zones", defval: 499, min: 1, max: 500, group: OTH }
];
var plotConfig = [];
var metadata = {
  title: "Gaps + Imbalances + Wicks (MTF) - By Leviathan",
  shortTitle: "Gaps + Imbalances + Wicks (MTF) - By Leviathan",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var MSPD = 24 * 60 * 60 * 1e3;
var SEP = "\u2002\u2022\u2002";
var TEXT_SIZE = {
  "Size: Normal": "normal",
  "Size: Small": "small",
  "Size: Tiny": "tiny",
  "Size: Auto": "auto",
  "Size: Large": "large"
};
var HALIGN = { Middle: "center", Right: "right", Left: "left" };
var VALIGN = { Center: "center", Top: "top", Bottom: "bottom" };
var LINE_STYLE = { Solid: "solid", Dashed: "dashed", Dotted: "dotted" };
var timeframeLabel = (tf, period, isMinutes) => {
  switch (tf) {
    case "":
      return period + (isMinutes ? "m" : "");
    case "1":
      return "1m";
    case "2":
      return "2m";
    case "3":
      return "3m";
    case "4":
      return "4m";
    case "5":
      return "5m";
    case "10":
      return "10m";
    case "15":
      return "15m";
    case "30":
      return "30m";
    case "60":
      return "1H";
    case "120":
      return "2H";
    case "240":
      return "4H";
    case "480":
      return "8H";
    case "720":
      return "12H";
    default:
      return tf;
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const msOf = (t) => t < 1e12 ? t * 1e3 : t;
  const tfIn = cfg.tfinput.trim();
  const chartTf = chartTimeframe(bars, chart);
  const chartInfo = chartTf !== "" ? timeframe.info(chartTf) : null;
  const period = chartInfo ? chartInfo.period.replace(/^1([DWM])$/, "$1") : "";
  const isMinutes = chartInfo ? chartInfo.isminutes : false;
  let src = bars;
  let latest = bars.map((_b, i) => i);
  let starts = bars.map((b) => b.time);
  if (tfIn !== "" && chartTf !== "" && timeframe.in_seconds(tfIn) !== timeframe.in_seconds(chartTf)) {
    if (timeframe.in_seconds(tfIn) < timeframe.in_seconds(chartTf)) {
      throw new Error(`Gaps + Imbalances + Wicks (MTF): the timeframe "${tfIn}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
    }
    const sec = higherTimeframeBars(bars, tfIn, chart);
    src = sec.htf;
    latest = sec.latest;
    starts = sec.starts;
  }
  const srcAtr = ta.atr(src, cfg.atrlength).toArray();
  const at = (i, back) => {
    const k = latest[i] - back;
    return latest[i] >= 0 && k >= 0 ? src[k] : null;
  };
  const tOf = (i) => i >= 0 && at(i, 0) ? msOf(at(i, 0).time) : NaN;
  const volOf = (i) => i >= 0 && at(i, 0) ? at(i, 0).volume ?? NaN : NaN;
  const lastBarDate = Math.floor(nowOf(chart) / 1e3) * 1e3;
  const upcol = cfg.showboxes ? cfg.upcol1 : "#00000000";
  const downcol = cfg.showboxes ? cfg.downcol1 : "#00000000";
  const textSize = TEXT_SIZE[cfg.textsize];
  const halign = HALIGN[cfg.texthalign];
  const valign = VALIGN[cfg.textvalign];
  const style = LINE_STYLE[cfg.linestyle];
  const tfLabel = timeframeLabel(cfg.tfinput, period, isMinutes);
  const sameTf = cfg.tfinput === period;
  resetDrawings({ box: 500, line: 500 });
  let imbboxtext = "";
  let gapboxtext = "";
  let wickboxtext = "";
  let textSet = false;
  let condition = false;
  let condition2 = false;
  let condition3 = false;
  let condition4 = false;
  let condition5 = false;
  let condition6 = false;
  const boxes = [];
  const topLines = [];
  const middleLines = [];
  const bottomLines = [];
  const removeAt = (j) => {
    boxes.splice(j, 1);
    topLines.splice(j, 1);
    middleLines.splice(j, 1);
    bottomLines.splice(j, 1);
  };
  const deleteAt = (j) => {
    for (const l of [topLines[j], middleLines[j], bottomLines[j]])
      if (l)
        line.delete(l);
    box.delete(boxes[j]);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const bar = bars[i];
    const time = msOf(bar.time);
    const c0 = at(i, 0);
    const c1 = at(i, 1);
    const c2 = at(i, 2);
    const h = c0?.high ?? NaN;
    const l = c0?.low ?? NaN;
    const o1 = c1?.open ?? NaN;
    const h1 = c1?.high ?? NaN;
    const l1 = c1?.low ?? NaN;
    const cl1 = c1?.close ?? NaN;
    const h2 = c2?.high ?? NaN;
    const l2 = c2?.low ?? NaN;
    const atr = latest[i] >= 0 ? srcAtr[latest[i]] ?? NaN : NaN;
    const isNew = i > 0 && starts[i] - starts[i - 1] !== 0;
    const t1 = tOf(i - 1);
    const t2 = tOf(i - 2);
    const upimbdist = (l - h2) / h2 * 100;
    const downimbdist = (l2 - h) / h * 100;
    const upgapdist = (l - h1) / h1 * 100;
    const downgapdist = (l1 - h) / h * 100;
    const upwickdist = (h1 - Math.max(o1, cl1)) / Math.max(o1, cl1) * 100;
    const downwickdist = (Math.min(o1, cl1) - l1) / l1 * 100;
    const bodysize = Math.abs(o1 - cl1);
    const upperWickSize = h1 - Math.max(o1, cl1);
    const lowerWickSize = Math.min(o1, cl1) - l1;
    let labeltype = 0;
    if (cfg.boxtype === "Imbalance" || cfg.boxtype === "Wick")
      labeltype = sameTf ? volOf(i - 1) : volOf(i - 2);
    if (cfg.boxtype === "Gap")
      labeltype = sameTf ? volOf(i) : volOf(i - 1);
    const daysLeft = Math.abs(Math.floor((lastBarDate - Math.floor(time / 1e3) * 1e3) / MSPD));
    const inRange = cfg.lookback ? lt(daysLeft, cfg.daysBack) : true;
    if (cfg.showboxtext) {
      const vol = str.tostring(labeltype, "volume");
      if (cfg.textType === "Labels") {
        imbboxtext = cfg.imbtext;
        gapboxtext = cfg.gaptext;
        wickboxtext = cfg.wicktext;
        textSet = true;
      } else if (cfg.textType === "Volume") {
        imbboxtext = vol;
        gapboxtext = vol;
        wickboxtext = vol;
        textSet = true;
      } else if (cfg.textType === "Labels + Timeframe") {
        imbboxtext = cfg.imbtext + SEP + tfLabel;
        gapboxtext = cfg.gaptext + SEP + tfLabel;
        wickboxtext = cfg.wicktext + SEP + tfLabel;
        textSet = true;
      } else {
        imbboxtext = cfg.imbtext + SEP + tfLabel + SEP + vol;
        gapboxtext = cfg.gaptext + SEP + tfLabel + SEP + vol;
        wickboxtext = cfg.wicktext + SEP + tfLabel + SEP + vol;
        textSet = true;
      }
    }
    const pct = cfg.pctcond * cfg.pctmult;
    if (cfg.conditiontype === "Percentage") {
      condition = gt(upimbdist, pct);
      condition2 = gt(downimbdist, pct);
      condition3 = gt(upgapdist, pct);
      condition4 = gt(downgapdist, pct);
      condition5 = gt(upwickdist, pct);
      condition6 = gt(downwickdist, pct);
    }
    if (cfg.conditiontype === "ATR") {
      const lim = cfg.atrmult * atr;
      condition = gt(l - h2, lim);
      condition2 = gt(l2 - h, lim);
      condition3 = gt(l - h1, lim);
      condition4 = gt(l1 - h, lim);
      condition5 = gt(h1 - Math.max(o1, cl1), lim);
      condition6 = gt(Math.min(o1, cl1) - l1, lim);
    }
    if (cfg.conditiontype === "None") {
      condition = condition2 = condition3 = condition4 = condition5 = condition6 = true;
    }
    const zone = (x1, top, bottom, bg, border, text, textColor, topPrice, bottomPrice, midPrice) => {
      const bx = box.new(
        x1,
        top,
        time,
        bottom,
        border,
        1,
        void 0,
        void 0,
        "bar_time",
        bg,
        textSet ? text : "",
        textSize,
        textColor,
        halign,
        valign
      );
      const mk = (show, price) => show ? line.new(x1, price, time, price, "bar_time", void 0, cfg.lineCol, style) : null;
      const topLine = mk(cfg.showtopline, topPrice);
      const bottomLine = mk(cfg.showbottomline, bottomPrice);
      const middleLine = mk(cfg.showmiddleline, midPrice);
      topLines.push(topLine);
      middleLines.push(middleLine);
      bottomLines.push(bottomLine);
      boxes.push(bx);
    };
    if (cfg.boxtype === "Imbalance" && gt(l, h2) && cfg.showup && condition && inRange && isNew) {
      zone(t2, l, h2, upcol, cfg.upbordercol, imbboxtext, cfg.uptextcol, l, h2, (l + h2) / 2);
    }
    if (cfg.boxtype === "Imbalance" && lt(h, l2) && cfg.showdown && condition2 && inRange && isNew) {
      zone(t2, h, l2, downcol, cfg.downbordercol, imbboxtext, cfg.downtextcol, l2, h, (h + l2) / 2);
    }
    if (cfg.boxtype === "Gap" && gt(l, h1) && cfg.showup && condition3 && inRange && isNew) {
      zone(t1, l, h1, upcol, cfg.upbordercol, gapboxtext, cfg.uptextcol, l, h1, (l + h1) / 2);
    }
    if (cfg.boxtype === "Gap" && lt(h, l1) && cfg.showdown && condition4 && inRange && isNew) {
      zone(t1, l1, h, downcol, cfg.downbordercol, gapboxtext, cfg.downtextcol, l1, h, (h + l1) / 2);
    }
    if (cfg.boxtype === "Wick" && gt(upperWickSize, bodysize / 6) && cfg.showup && condition5 && inRange && isNew) {
      const bodyTop = Math.max(o1, cl1);
      zone(
        t1,
        h1,
        bodyTop,
        upcol,
        cfg.upbordercol,
        wickboxtext,
        cfg.uptextcol,
        Math.max(h1, bodyTop),
        Math.min(h1, bodyTop),
        (h1 + bodyTop) / 2
      );
    }
    if (cfg.boxtype === "Wick" && gt(lowerWickSize, bodysize / 6) && cfg.showdown && condition6 && inRange && isNew) {
      const bodyBottom = Math.min(o1, cl1);
      zone(
        t1,
        bodyBottom,
        l1,
        downcol,
        cfg.downbordercol,
        wickboxtext,
        cfg.downtextcol,
        Math.max(l1, bodyBottom),
        Math.min(l1, bodyBottom),
        (l1 + bodyBottom) / 2
      );
    }
    const size = boxes.length;
    for (let k = 0; k < size; k++) {
      const j = size - 1 - k;
      const bx = boxes[j];
      const level = box.get_bottom(bx);
      const level2 = box.get_top(bx);
      const level3 = (level2 + level) / 2;
      const touches = (lv) => gt(bar.high, lv) && lt(bar.low, lv);
      let filled = false;
      if (cfg.filledtype === "Touch")
        filled = touches(level) || touches(level2);
      if (cfg.filledtype === "Half Fill")
        filled = touches(level3);
      if (cfg.filledtype === "Full Fill")
        filled = touches(level);
      if (cfg.hidefilled && filled) {
        deleteAt(j);
        removeAt(j);
        continue;
      }
      if (filled && cfg.extendtilfilled) {
        removeAt(j);
        continue;
      }
      box.set_right(bx, time + 1);
      for (const ln of [topLines[j], middleLines[j], bottomLines[j]])
        if (ln)
          line.set_x2(ln, time + 1);
      if (!filled && !cfg.extendtilfilled) {
        removeAt(j);
        continue;
      }
      const wide = gt(box.get_right(bx) - box.get_left(bx), cfg.nmbars);
      if (!filled && cfg.actionbool && cfg.actiondel === "Delete Zone" && wide)
        deleteAt(j);
      if (!filled && cfg.actionbool && cfg.actiondel === "Stop Zone" && wide) {
        removeAt(j);
        continue;
      }
    }
    if (boxes.length >= cfg.maxBoxes) {
      let k = 0;
      while (boxes.length >= cfg.maxBoxes) {
        if (k >= boxes.length)
          throw new Error(`Index ${k} is out of bounds. Array size is ${boxes.length}`);
        deleteAt(k);
        removeAt(k);
        k += 1;
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var GapsImbalancesWicksByLeviathan = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  GapsImbalancesWicksByLeviathan,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
