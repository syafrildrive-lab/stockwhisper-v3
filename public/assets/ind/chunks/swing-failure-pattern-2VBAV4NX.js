// src/community/swing-failure-pattern.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  len: 5,
  bull: true,
  bear: true,
  iVal: "None",
  percent: 25,
  auto: true,
  mlt: 50,
  res: "1",
  prem: false,
  showDash: true,
  dashLoc: "Top Right",
  textSize: "Normal",
  dSwingLine: true,
  dOpposLine: true,
  dSFP_Line: true,
  dSFP_Label: true,
  colBl: "#089981",
  colBr: "#f23645",
  colBl2: "#08998180",
  colBr2: "#f2364580"
};
var VALIDATION = "Volume Validation";
var SP = "            ";
var inputConfig = [
  { id: "len", type: "int", title: "Swings", defval: 5, min: 1 },
  { id: "bull", type: "bool", title: "Bullish SFP", defval: true },
  { id: "bear", type: "bool", title: "Bearish SFP", defval: true },
  {
    id: "iVal",
    type: "string",
    title: `Validation${SP}\xA0\xA0\xA0`,
    defval: "None",
    group: VALIDATION,
    options: ["Volume outside swing < Threshold", "Volume outside swing > Threshold", "None"]
  },
  {
    id: "percent",
    type: "float",
    title: "Volume Threshold %",
    defval: 25,
    min: 0,
    max: 100,
    inline: "valy",
    group: VALIDATION,
    tooltip: "% of Total Volume"
  },
  { id: "auto", type: "bool", title: "", defval: true, inline: "auto", group: VALIDATION },
  { id: "mlt", type: "int", title: `\xA0\xA0\xA0\xA0\xA0\xA0Auto${SP}`, defval: 50, inline: "auto", group: VALIDATION },
  { id: "res", type: "timeframe", title: `${SP}\xA0\xA0\xA0LTF${SP}\xA0\xA0`, defval: "1", inline: "ltf", group: VALIDATION },
  { id: "prem", type: "bool", title: "\xA0\xA0\xA0\xA0Premium", defval: false, group: VALIDATION, tooltip: "Premium Plan or higher" },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: "Dashboard" },
  {
    id: "dashLoc",
    type: "string",
    title: "Location",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: "Dashboard"
  },
  { id: "textSize", type: "string", title: "Size", defval: "Normal", options: ["Tiny", "Small", "Normal"], group: "Dashboard" },
  { id: "dSwingLine", type: "bool", title: "Swing Lines", defval: true, group: "Style" },
  { id: "dOpposLine", type: "bool", title: "Confirmation Lines", defval: true, group: "Style" },
  { id: "dSFP_Line", type: "bool", title: "Swing Failure Wick", defval: true, group: "Style" },
  { id: "dSFP_Label", type: "bool", title: "Swing Failure Label", defval: true, group: "Style" },
  { id: "colBl", type: "color", title: "Lines / Labels", defval: "#089981", inline: "lin", group: "Style" },
  { id: "colBr", type: "color", title: "", defval: "#f23645", inline: "lin", group: "Style", tooltip: "Bullish/Bearish" },
  { id: "colBl2", type: "color", title: "SFP Wicks\xA0\xA0\xA0\xA0\xA0\xA0", defval: "#08998180", inline: "wic", group: "Style" },
  {
    id: "colBr2",
    type: "color",
    title: "",
    defval: "#f2364580",
    inline: "wic",
    group: "Style",
    tooltip: "Wick outside Swing, Bullish/Bearish"
  }
];
var plotConfig = [];
var metadata = {
  title: "Swing Failure Pattern [LuxAlgo]",
  shortTitle: "LuxAlgo - Swing Failure Pattern",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  if (cfg.iVal !== "None") {
    throw new Error('Swing Failure Pattern: "Validation" needs the bars of a lower timeframe, which the chart bars do not have');
  }
  const n = bars.length;
  const len = Math.trunc(cfg.len);
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), len, 1).toArray();
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), len, 1).toArray();
  const lines = [];
  const labels = [];
  const limit = (list) => {
    if (list.length <= MAX_OBJECTS + 5)
      return;
    while (list.length > MAX_OBJECTS)
      list.shift().deleted = true;
  };
  const newLine = (x1, y1, x2, y2, color, width = 1, dotted = false) => {
    const o = { x1, y1, x2, y2, color, width, dotted, deleted: false };
    lines.push(o);
    limit(lines);
    return o;
  };
  const newLabel = (x, y, text, textColor, style) => {
    const o = { x, y, text, textColor, style, deleted: false };
    labels.push(o);
    limit(labels);
    return o;
  };
  const remove = (list, o) => {
    if (!o || o.deleted)
      return;
    o.deleted = true;
    list.splice(list.indexOf(o), 1);
  };
  const removeAll = (p) => {
    remove(lines, p.swingLine);
    remove(lines, p.opposLine);
    remove(lines, p.wickyLine);
    remove(labels, p.wickyLabel);
  };
  const side = (bearish) => {
    const pivots = bearish ? ph : pl;
    const css = bearish ? cfg.colBr : cfg.colBl;
    const wickCss = bearish ? cfg.colBr2 : cfg.colBl2;
    const style = bearish ? "label_down" : "label_up";
    let swBix = NaN;
    let swPrc = NaN;
    let piv = {
      swingPrc: NaN,
      swingBix: NaN,
      opposPrc: NaN,
      active: false,
      confirmed: false,
      swingLine: null,
      opposLine: null,
      wickyLine: null,
      wickyLabel: null
    };
    return (i) => {
      const b = bars[i];
      const p = pivots[i] ?? NaN;
      if (!isNaN(p)) {
        swBix = i - 1;
        swPrc = p;
      }
      const sw = swPrc;
      const bx = swBix;
      const extreme = bearish ? b.high : b.low;
      const broken = bearish ? gt(b.high, sw) && lt(b.open, sw) && lt(b.close, sw) : lt(b.low, sw) && gt(b.open, sw) && gt(b.close, sw);
      if (broken) {
        let oppos = sw;
        let opposB = i;
        const to = i - bx - 1;
        for (let k = 1; to >= 1 ? k <= to : k >= to; k += to >= 1 ? 1 : -1) {
          const v = bearish ? bars[i - k].low : bars[i - k].high;
          if (bearish ? lt(v, oppos) : gt(v, oppos)) {
            oppos = v;
            opposB = i - k;
          }
        }
        if (!piv.confirmed)
          removeAll(piv);
        piv = {
          swingPrc: sw,
          swingBix: bx,
          opposPrc: oppos,
          active: true,
          confirmed: false,
          swingLine: null,
          opposLine: null,
          wickyLine: null,
          wickyLabel: null
        };
        if (cfg.dSwingLine)
          piv.swingLine = newLine(bx, sw, i, sw, css);
        if (cfg.dOpposLine)
          piv.opposLine = newLine(opposB, oppos, i, oppos, css, 1, true);
        if (cfg.dSFP_Line)
          piv.wickyLine = newLine(i, extreme, i, sw, wickCss, 3);
        if (cfg.dSFP_Label)
          piv.wickyLabel = newLabel(i, extreme, "SFP", css, style);
      }
      if (piv.active && !piv.confirmed) {
        if (piv.swingLine && !piv.swingLine.deleted)
          piv.swingLine.x2 = i;
        if (piv.opposLine && !piv.opposLine.deleted)
          piv.opposLine.x2 = i;
        if (bearish ? lt(b.close, piv.opposPrc) : gt(b.close, piv.opposPrc)) {
          piv.confirmed = true;
          if (piv.wickyLabel && !piv.wickyLabel.deleted && piv.wickyLabel.x === i) {
            piv.wickyLabel.text = bearish ? "SFP\n\u25BC" : "\u25B2\nSFP";
          } else {
            newLabel(i, extreme, bearish ? "\u25BC" : "\u25B2", css, style);
          }
        }
      }
      if (i - piv.swingBix > 500 || (bearish ? gt(b.close, piv.swingPrc) : lt(b.close, piv.swingPrc))) {
        piv.active = false;
        if (!piv.confirmed)
          removeAll(piv);
      }
    };
  };
  const bear = side(true);
  const bull = side(false);
  for (let i = 0; i < n; i++) {
    if (cfg.bear)
      bear(i);
    if (cfg.bull)
      bull(i);
  }
  const T = (index) => bars[index].time;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: lines.map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: l.color,
      ...l.width !== 1 ? { width: l.width } : {},
      ...l.dotted ? { style: "dotted" } : {}
    })),
    labels: labels.map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: "transparent",
      textColor: l.textColor,
      style: l.style,
      size: "normal"
    })),
    // var tb = table.new(...): the dashboard has a cell only with a validation
    tables: n === 0 ? [] : [{
      position: cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right",
      columns: 2,
      rows: 3,
      cells: [],
      bgColor: "#1e222d",
      borderColor: "#373a46",
      borderWidth: 1,
      frameColor: "#373a46",
      frameWidth: 1
    }]
  };
}
var SwingFailurePattern = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SwingFailurePattern,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
