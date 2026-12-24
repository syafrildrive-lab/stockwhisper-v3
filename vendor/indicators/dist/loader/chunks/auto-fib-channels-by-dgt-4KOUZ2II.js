import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/auto-fib-channels-by-dgt.ts
import {
  ta,
  math,
  str,
  color,
  line,
  label,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var hasAlertFunction = true;
var LEVELS = [
  ["0", true, 0, "#787b86", "Level0"],
  ["0236", true, 0.236, "#f44336", "Level0"],
  ["0382", true, 0.382, "#81c784", "Level1"],
  ["05", true, 0.5, "#4caf50", "Level1"],
  ["0618", true, 0.618, "#009688", "Level2"],
  ["065", false, 0.65, "#009688", "Level2"],
  ["0786", true, 0.786, "#64b5f6", "Level3"],
  ["1", true, 1, "#787b86", "Level3"],
  ["1272", false, 1.272, "#81c784", "Level4"],
  ["1414", false, 1.414, "#f44336", "Level4"],
  ["1618", true, 1.618, "#2196f3", "Level5"],
  ["165", false, 1.65, "#2196f3", "Level5"],
  ["2618", false, 2.618, "#f44336", "Level6"],
  ["265", false, 2.65, "#f44336", "Level6"],
  ["3618", false, 3.618, "#9c27b0", "Level7"],
  ["365", false, 3.65, "#9c27b0", "Level7"],
  ["4236", false, 4.236, "#e91e63", "Level8"],
  ["4618", false, 4.618, "#81c784", "Level8"],
  ["Neg0236", false, -0.236, "#f44336", "Level9"],
  ["Neg0382", false, -0.382, "#81c784", "Level9"],
  ["Neg0618", true, -0.618, "#009688", "Level10"],
  ["Neg065", false, -0.65, "#009688", "Level10"]
];
var PROCESS_ORDER = [
  "Neg065",
  "Neg0618",
  "Neg0382",
  "Neg0236",
  "0",
  "0236",
  "0382",
  "05",
  "0618",
  "065",
  "0786",
  "1",
  "1272",
  "1414",
  "1618",
  "165",
  "2618",
  "265",
  "3618",
  "365",
  "4236",
  "4618"
];
var levelDefaults = Object.fromEntries(
  LEVELS.flatMap(([k, show, value, css]) => [[`show${k}`, show], [`value${k}`, value], [`color${k}`, css]])
);
var defaultInputs = {
  thresholdMultiplier: 3,
  depth: 11,
  zigZag: false,
  zzColor: "#FF9800",
  zzWidth: 1,
  zzStyle: "Solid",
  isFibChannel: true,
  fibExtRet: "Fib Retracement",
  isFibRetOrExt: true,
  histPivot: 0,
  extendL: false,
  reverse: false,
  bgChannel: true,
  channelLevels: true,
  retExtLevels: true,
  levelPrices: true,
  levelLevels: true,
  levelFormat: "Values",
  uniColor: false,
  uniColor1: "#0ac9f0",
  uniColor2: "#ffa726",
  ...levelDefaults
};
var G_ZZ = "Zig Zag Settings";
var G_FIB = "Channel / Retracement-Extention Settings";
var G_LEVELS = "Channel / Retracement-Extention Levels";
var inputConfig = [
  {
    id: "thresholdMultiplier",
    type: "float",
    title: "Deviation",
    defval: 3,
    min: 0,
    inline: "Pivots",
    tooltip: "Deviation is a multiplier that affects how much the price should deviate from the previous pivot in order for the bar to become a new pivot\n\nDepth affects the minimum number of bars that will be taken into account when building"
  },
  { id: "depth", type: "int", title: "Depth", defval: 11, min: 1, inline: "Pivots" },
  { id: "zigZag", type: "bool", title: "Zig Zag", defval: false, inline: "ZZ", group: G_ZZ },
  { id: "zzColor", type: "color", title: "", defval: "#FF9800", inline: "ZZ", group: G_ZZ },
  { id: "zzWidth", type: "int", title: "", defval: 1, min: 1, inline: "ZZ", group: G_ZZ },
  { id: "zzStyle", type: "string", title: "", defval: "Solid", options: ["Dashed", "Dotted", "Solid"], inline: "ZZ", group: G_ZZ },
  { id: "isFibChannel", type: "bool", title: "Fib Channel     |   ", defval: true, inline: "FIB", group: G_FIB },
  { id: "fibExtRet", type: "string", title: "", defval: "Fib Retracement", options: ["Fib Retracement", "Fib Extention"], inline: "FIB", group: G_FIB },
  { id: "isFibRetOrExt", type: "bool", title: "", defval: true, inline: "FIB", group: G_FIB },
  { id: "histPivot", type: "int", title: "Historical Channels / Retracements-Extentions", defval: 0, min: 0, inline: "hPVT", group: G_FIB },
  { id: "extendL", type: "bool", title: "Extend Lines", defval: false, group: G_FIB },
  { id: "reverse", type: "bool", title: "Reverse Retracement-Extention Levels", defval: false, group: G_FIB },
  { id: "bgChannel", type: "bool", title: "Channel Background", defval: true, group: G_FIB },
  { id: "channelLevels", type: "bool", title: "Level Labels : Channel | Retracement-Extention", defval: true, inline: "Levels", group: G_FIB },
  { id: "retExtLevels", type: "bool", title: "", defval: true, inline: "Levels", group: G_FIB },
  { id: "levelPrices", type: "bool", title: "Prices    |    Levels", defval: true, inline: "Levels2", group: G_FIB },
  { id: "levelLevels", type: "bool", title: "", defval: true, inline: "Levels2", group: G_FIB },
  { id: "levelFormat", type: "string", title: "", defval: "Values", options: ["Values", "Percent"], inline: "Levels2", group: G_FIB },
  { id: "uniColor", type: "bool", title: "UniColor : Channels | Retracements-Extentions", defval: false, inline: "uni", group: G_FIB },
  { id: "uniColor1", type: "color", title: "", defval: "#0ac9f0", inline: "uni", group: G_FIB },
  { id: "uniColor2", type: "color", title: "", defval: "#ffa726", inline: "uni", group: G_FIB },
  ...LEVELS.flatMap(([k, show, value, css, inline]) => [
    { id: `show${k}`, type: "bool", title: "", defval: show, inline, group: G_LEVELS },
    { id: `value${k}`, type: "float", title: "", defval: value, inline, group: G_LEVELS },
    { id: `color${k}`, type: "color", title: "", defval: css, inline, group: G_LEVELS }
  ])
];
var plotConfig = [];
var metadata = {
  title: "Auto Fib Channels by DGT",
  shortTitle: "FibChannels \u0299\u028F DGT \u263C\u263E",
  overlay: true
};
var MAX_LINES = 144;
var GRAY = "#787B86";
var TEAL = "#00897B";
var ALIGN_PAD = "\n" + " \u200F ".repeat(35) + "\n";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function changeValues() {
  const values = [];
  let prev = NaN;
  return {
    update: (v) => {
      if (Math.abs(v - prev) > EPS)
        values.push(v);
      prev = v;
    },
    get: (occurrence) => occurrence >= 0 && values.length > occurrence ? values[values.length - 1 - occurrence] : NaN
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tick = mintickOf(chart);
  const priceText = (v) => str.tostring(v, "mintick", tick);
  const atr10 = ta.atr(bars, 10).toArray().map((v) => v ?? NaN);
  const ext = cfg.extendL ? "both" : "right";
  const alertCalls = [];
  const ticker = tickerOf(chart);
  let barIdx = 0;
  const half = cfg.depth / 2;
  const back = Math.trunc(half);
  const span = half * 2;
  const pivotAt = (i, isHigh) => {
    const c = i >= back ? isHigh ? bars[i - back].high : bars[i - back].low : 0;
    let ok = true;
    for (let k = 0; k <= span; k++) {
      if (k > i)
        continue;
      if (isHigh ? gt(bars[i - k].high, c) : lt(bars[i - k].low, c))
        ok = false;
    }
    return ok ? [i >= back ? i - back : NaN, c] : [NaN, NaN];
  };
  resetDrawings({ line: MAX_LINES, label: 50 });
  const lineLast = varDrawing();
  let iLast = 0;
  let pLast = 0;
  let isHighLast = false;
  let iPrevPivot = 0;
  let pPrevPivot = 0;
  let iLastPivot = 0;
  let pLastPivot = 0;
  const zzStyle = cfg.zzStyle === "Solid" ? "solid" : cfg.zzStyle === "Dotted" ? "dotted" : "dashed";
  const iPrevChanges = changeValues();
  const pPrevChanges = changeValues();
  const iLastChanges = changeValues();
  const pLastChanges = changeValues();
  const aLn = [];
  const aLf = [];
  const aCl = [];
  const varLines = /* @__PURE__ */ new Map();
  const varLabels = /* @__PURE__ */ new Map();
  const levels = PROCESS_ORDER.map((k) => ({
    key: k,
    show: cfg[`show${k}`],
    value: cfg[`value${k}`],
    css: cfg[`color${k}`]
  }));
  const swing = (i, isHigh, index, price) => {
    const dev = 100 * (price - pLast) / price;
    const devThreshold = atr10[i] / bars[i].close * 100 * cfg.thresholdMultiplier;
    let id;
    let newHigh = isHighLast;
    if (isHighLast === isHigh && lineLast.value) {
      if (isHighLast ? gt(price, pLast) : lt(price, pLast)) {
        line.set_xy2(lineLast.value, index, price);
        id = lineLast.value;
      }
    } else if (gt(Math.abs(dev), devThreshold)) {
      id = cfg.zigZag ? line.new(iLast, pLast, index, price, "bar_index", "none", cfg.zzColor, zzStyle, cfg.zzWidth) : line.new(iLast, pLast, index, price, "bar_index", "none", "transparent", "dashed", 1);
      newHigh = isHigh;
    }
    if (!id)
      return;
    if (id !== lineLast.value) {
      const prev = lineLast.value;
      iPrevPivot = prev ? line.get_x1(prev) : NaN;
      pPrevPivot = prev ? line.get_y1(prev) : NaN;
      iLastPivot = prev ? line.get_x2(prev) : NaN;
      pLastPivot = prev ? line.get_y2(prev) : NaN;
      if (!cfg.zigZag && prev)
        line.delete(prev);
    }
    lineLast.value = id;
    isHighLast = newHigh;
    iLast = index;
    pLast = price;
  };
  const labelText = (level, price, txt) => {
    const l = cfg.levelFormat === "Values" ? txt + str.tostring(level) : txt + str.tostring(level * 100) + "%";
    return (cfg.levelLevels ? l : "") + (cfg.levelPrices ? " (" + priceText(price) + ")" : "");
  };
  const tooltipText = (level, price, tool) => `${tool} Level ${str.tostring(level)} : ${priceText(price)}`;
  const drawLabel = (site, index, price, txt, colorx, txtColor, style, size, align, tooltip) => {
    const last = barIdx === n - 1;
    let v = varLabels.get(site);
    if (!v) {
      v = varDrawing();
      v.value = label.new(index, price, last ? txt() : "", "bar_index", "price", colorx, style, txtColor, size, align);
      varLabels.set(site, v);
    }
    const id = v.value;
    label.set_xy(id, index, price);
    if (last)
      label.set_text(id, txt() + ALIGN_PAD);
    label.set_textcolor(id, txtColor);
    if (last)
      label.set_tooltip(id, tooltip());
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    barIdx = i;
    const close = bars[i].close;
    const closePrev = i > 0 ? bars[i - 1].close : NaN;
    const crossing = (r) => gt(r, close) && lt(r, closePrev) || lt(r, close) && gt(r, closePrev);
    const [iH, pH] = pivotAt(i, true);
    if (!isNaN(iH)) {
      swing(i, true, iH, pH);
    } else {
      const [iL, pL] = pivotAt(i, false);
      if (!isNaN(iL))
        swing(i, false, iL, pL);
    }
    iPrevChanges.update(iPrevPivot);
    pPrevChanges.update(pPrevPivot);
    iLastChanges.update(iLastPivot);
    pLastChanges.update(pLastPivot);
    const hist = cfg.histPivot;
    const zz = lineLast.value;
    const iStartBase = iPrevChanges.get(hist > 0 ? hist : 0);
    const pStartBase = pPrevChanges.get(hist > 0 ? hist : 0);
    const iEndBase = hist > 0 ? iLastChanges.get(hist - 1) : zz ? line.get_x2(zz) : NaN;
    const pEndBase = hist > 0 ? pLastChanges.get(hist - 1) : zz ? line.get_y2(zz) : NaN;
    const iMidPivot = hist > 0 ? iPrevChanges.get(hist - 1) : zz ? line.get_x1(zz) : NaN;
    const pMidPivot = hist > 0 ? pPrevChanges.get(hist - 1) : zz ? line.get_y1(zz) : NaN;
    const slope = (pEndBase - pStartBase) / (iEndBase - iStartBase);
    const iPivotDiff = iMidPivot - iStartBase;
    const pPivotDiff = Math.abs(pMidPivot - pStartBase);
    if (i > 0) {
      while (aLn.length > 0)
        line.delete(aLn.shift());
      while (aLf.length > 0)
        linefill.delete(aLf.shift());
    }
    if (cfg.isFibChannel || cfg.fibExtRet === "Fib Extention" && cfg.isFibRetOrExt) {
      aLn.push(line.new(iStartBase, pStartBase, iMidPivot, pMidPivot, "bar_index", "none", GRAY, "dashed", 1));
      aLn.push(line.new(iMidPivot, pMidPivot, iEndBase, pEndBase, "bar_index", "none", GRAY, "dashed", 1));
    }
    if (cfg.fibExtRet === "Fib Retracement" && cfg.isFibRetOrExt && !cfg.isFibChannel) {
      aLn.push(line.new(iStartBase, pStartBase, iMidPivot, pMidPivot, "bar_index", "none", GRAY, "dashed", 1));
    }
    for (const { key, show, value, css } of levels) {
      if (cfg.isFibChannel && show) {
        const iStart = math.round(iStartBase + iPivotDiff * value);
        const intercept = lt(pStartBase, pMidPivot) ? pStartBase + pPivotDiff * value - slope * iStart : pStartBase - pPivotDiff * value - slope * iStart;
        const pStart = slope * iStart + intercept;
        const iEnd = iStart < iEndBase ? iEndBase : iStart + 1;
        const pEnd = slope * iEnd + intercept;
        const pLastBar = slope * i + intercept;
        const col = cfg.uniColor ? cfg.uniColor1 : css;
        if (iStart < i + 500)
          aLn.push(line.new(iStart, pStart, iEnd, pEnd, "bar_index", ext, col, "solid", 1));
        if (cfg.channelLevels) {
          drawLabel(
            `${key}:chl`,
            i,
            pLastBar,
            () => labelText(value, pLastBar, "CHL "),
            "#00000000",
            col,
            "label_left",
            "normal",
            "left",
            () => tooltipText(value, pLastBar, "Fib Channel")
          );
          drawLabel(`${key}:dot`, i, pLastBar, () => "", col, "#00000000", "circle", "auto", "left", () => "");
        }
        if (crossing(pLastBar)) {
          alertCalls.push({ time: bars[i].time, message: "AutoFibChannel: " + ticker + " crossing level " + str.tostring(value), freq: "once_per_bar" });
        }
        if (cfg.bgChannel) {
          const cLines = aLn.length;
          if (cLines === 3)
            aCl.push(css);
          if (cLines > 3) {
            if (aCl.length === 0)
              throw new Error("Auto Fib Channels by DGT: Cannot call 'array.pop()' on an empty array.");
            aLf.push(linefill.new(aLn[cLines - 2], aLn[cLines - 1], String(color.new(aCl.pop(), 89))));
            aCl.push(css);
          }
        }
      }
      if (cfg.isFibRetOrExt) {
        let r;
        let isExt = false;
        const sign = cfg.reverse ? -1 : 1;
        if (cfg.fibExtRet === "Fib Extention") {
          isExt = true;
          const offset = Math.abs(pMidPivot - pEndBase);
          r = lt(pEndBase, pMidPivot) ? pMidPivot - offset + sign * pPivotDiff * value : pMidPivot + offset - sign * pPivotDiff * value;
        } else {
          const base = cfg.reverse ? pMidPivot : pStartBase;
          r = lt(pStartBase, pMidPivot) ? base + sign * pPivotDiff * value : base - sign * pPivotDiff * value;
        }
        if (show) {
          const col = cfg.uniColor ? cfg.uniColor2 : css;
          let v = varLines.get(key);
          if (!v) {
            v = varDrawing();
            v.value = line.new(iLast, r, i, r, "bar_index", ext, col, "solid", 1);
            varLines.set(key, v);
          }
          if (zz) {
            line.set_xy1(v.value, isExt ? iMidPivot : iStartBase, r);
            line.set_xy2(v.value, line.get_x2(zz), r);
          }
          if (cfg.retExtLevels) {
            drawLabel(
              `${key}:ret`,
              isExt ? iMidPivot : iStartBase,
              r,
              () => labelText(value, r, isExt ? "EXT " : "RET "),
              "#00000000",
              col,
              "label_right",
              "normal",
              "right",
              () => tooltipText(value, r, isExt ? "Fib Extention" : "Fib Retracement")
            );
          }
          if (crossing(r)) {
            alertCalls.push({ time: bars[i].time, message: "Autofib: " + ticker + " crossing level " + str.tostring(value), freq: "once_per_bar" });
          }
        }
      }
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lineData = (ln) => ({
    time1: T(ln.x1),
    price1: ln.y1,
    time2: T(ln.x2),
    price2: ln.y2,
    color: String(ln.color ?? "transparent"),
    width: ln.width ?? 1,
    style: ln.style ?? "solid",
    extend: ln.extend
  });
  const alive = new Set(line.all());
  const drawn = (ln) => !isNaN(ln.x1) && !isNaN(ln.x2) && !isNaN(ln.y1) && !isNaN(ln.y2);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a line with an na coordinate is not drawn
    lines: line.all().filter(drawn).map(lineData),
    // a linefill whose line was deleted by the line limit is not drawn
    linefills: linefill.all().filter((f) => alive.has(f.line1) && alive.has(f.line2)).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: String(f.color) })),
    labels: label.all().filter((lb) => !isNaN(lb.x) && !isNaN(lb.y)).map((lb) => ({
      time: T(lb.x),
      price: lb.y,
      text: lb.text ?? "",
      color: String(lb.color),
      textColor: String(lb.textcolor),
      style: lb.style,
      size: lb.size,
      textAlign: lb.textalign,
      tooltip: lb.tooltip ?? ""
    })),
    // var table logo = table.new(position.bottom_right, 1, 1): the cell is set on every bar
    tables: n > 0 ? [{
      position: "bottom_right",
      columns: 1,
      rows: 1,
      cells: [{ column: 0, row: 0, text: "\u263C\u263E  ", textSize: "normal", textColor: TEAL }]
    }] : [],
    alertCalls
  };
}
var AutoFibChannelsByDgt = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  AutoFibChannelsByDgt,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
