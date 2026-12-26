import {
  foregroundColorOf,
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/swing-levels-and-liquidity-by-leviathan.ts
import { ta, str, Series } from "oakscriptjs";
var defaultInputs = {
  swingSizeR: 10,
  swingSizeL: 15,
  showBoxes: true,
  showSwingLines: true,
  showBubbles: true,
  showVol: false,
  showOId: false,
  extendtilfilled: true,
  hidefilled: false,
  voltresh: 0,
  oitresh: 0,
  pnoid: "/",
  showhighs: true,
  showlows: true,
  sellcol: "#AA2430",
  buycol: "#66BB6A",
  sellcolB: "#AA2430",
  buycolB: "#66BB6A",
  sellboxCol: "rgba(128, 25, 34, 0.19)",
  buyboxCol: "rgba(102, 187, 106, 0.19)",
  lineStyle: "Dotted",
  lineWid: 1,
  boxWid: 0.7,
  boxStyle: "TYPE 1",
  labelsize: "Size: Tiny",
  texthalign: "Right",
  lookback: false,
  daysBack: 150,
  binance: true,
  binance2: true,
  binance3: true,
  bitmex: true,
  bitmex2: true,
  kraken: true
};
var inputConfig = [
  { id: "swingSizeR", type: "int", title: "Bars Right-Left", defval: 10, inline: "brl" },
  { id: "swingSizeL", type: "int", title: "-", defval: 15, inline: "brl" },
  { id: "showBoxes", type: "bool", title: "Show Boxes ", defval: true, inline: "aa" },
  { id: "showSwingLines", type: "bool", title: "Show Lines", defval: true, inline: "aa" },
  { id: "showBubbles", type: "bool", title: "Show Labels ", defval: true, inline: "bb" },
  { id: "showVol", type: "bool", title: "Show Volume", defval: false, inline: "bb" },
  { id: "showOId", type: "bool", title: "Show OI \u0394   ", defval: false, inline: "cc" },
  { id: "extendtilfilled", type: "bool", title: "Extend Until Fill", defval: true, inline: "cc" },
  { id: "hidefilled", type: "bool", title: "Hide Filled", defval: false, group: "Conditions" },
  { id: "voltresh", type: "int", title: "Volume >", defval: 0, group: "Conditions" },
  { id: "oitresh", type: "int", title: "OI \u0394 (abs.) >", defval: 0, group: "Conditions" },
  {
    id: "pnoid",
    type: "string",
    title: "Only Swings With",
    defval: "/",
    options: ["Positive OI Delta", "Negative OI Delta", "/"],
    group: "Conditions"
  },
  { id: "showhighs", type: "bool", title: "", defval: true, inline: "sh", group: "Appearance" },
  { id: "showlows", type: "bool", title: "", defval: true, inline: "sl", group: "Appearance" },
  { id: "sellcol", type: "color", title: "Lows (Line - Label - Box)", defval: "#AA2430", inline: "sh", group: "Appearance" },
  { id: "buycol", type: "color", title: "Highs (Line - Label - Box)", defval: "#66BB6A", inline: "sl", group: "Appearance" },
  { id: "sellcolB", type: "color", title: "", defval: "#AA2430", inline: "sh", group: "Appearance" },
  { id: "buycolB", type: "color", title: "", defval: "#66BB6A", inline: "sl", group: "Appearance" },
  { id: "sellboxCol", type: "color", title: "", defval: "rgba(128, 25, 34, 0.19)", inline: "sh", group: "Appearance" },
  { id: "buyboxCol", type: "color", title: "", defval: "rgba(102, 187, 106, 0.19)", inline: "sl", group: "Appearance" },
  {
    id: "lineStyle",
    type: "string",
    title: "Line Style + Width",
    defval: "Dotted",
    options: ["Solid", "Dashed", "Dotted"],
    inline: "l",
    group: "Appearance"
  },
  { id: "lineWid", type: "int", title: "", defval: 1, inline: "l", group: "Appearance" },
  { id: "boxWid", type: "float", title: "Box Width + Type ", defval: 0.7, step: 0.1, inline: "xx", group: "Appearance" },
  { id: "boxStyle", type: "string", title: "", defval: "TYPE 1", options: ["TYPE 1", "TYPE 2"], inline: "xx", group: "Appearance" },
  {
    id: "labelsize",
    type: "string",
    title: "Text Style        ",
    defval: "Size: Tiny",
    options: ["Size: Normal", "Size: Large", "Size: Small", "Size: Tiny", "Size: Auto"],
    inline: "txt",
    group: "Appearance"
  },
  { id: "texthalign", type: "string", title: "", defval: "Right", options: ["Middle", "Right", "Left"], inline: "txt", group: "Appearance" },
  { id: "lookback", type: "bool", title: "", defval: false, inline: "lb" },
  { id: "daysBack", type: "float", title: "Lookback (D)               ", defval: 150, inline: "lb" },
  { id: "binance", type: "bool", title: "Binance USDT.P", defval: true, inline: "src", group: "Open Interest" },
  { id: "binance2", type: "bool", title: "Binance USD.P", defval: true, inline: "src", group: "Open Interest" },
  { id: "binance3", type: "bool", title: "Binance BUSD.P", defval: true, inline: "src2", group: "Open Interest" },
  { id: "bitmex", type: "bool", title: "BitMEX USD.P", defval: true, inline: "src2", group: "Open Interest" },
  { id: "bitmex2", type: "bool", title: "BitMEX USDT.P ", defval: true, inline: "src3", group: "Open Interest" },
  { id: "kraken", type: "bool", title: "Kraken USD.P", defval: true, inline: "src3", group: "Open Interest" }
];
var plotConfig = [];
var metadata = {
  title: "Swing Points and Liquidity - By Leviathan",
  shortTitle: "Swing Points and Liquidity - By Leviathan",
  overlay: true
};
var MAX_OBJECTS = 500;
var CLEAR = "#00000000";
var MSPD = 24 * 60 * 60 * 1e3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  if (cfg.showOId || cfg.oitresh > 0 || cfg.pnoid !== "/") {
    throw new Error(
      'Swing Levels and Liquidity: "Show OI \u0394", "OI \u0394 (abs.) >" and "Only Swings With" need the open interest of other symbols, which the chart bars do not have'
    );
  }
  const n = bars.length;
  const swingSizeR = Math.trunc(cfg.swingSizeR);
  const swingSizeL = Math.trunc(cfg.swingSizeL);
  const boxWid1 = 1e-3 * cfg.boxWid;
  const type2 = cfg.boxStyle === "TYPE 2";
  const pivHiArr = ta.pivothigh(new Series(bars, (b) => b.high), swingSizeL, swingSizeR).toArray();
  const pivLoArr = ta.pivotlow(new Series(bars, (b) => b.low), swingSizeL, swingSizeR).toArray();
  const now = Math.floor(nowOf(chart) / 1e3) * 1e3;
  const timeMs = (i) => bars[i].time < 1e11 ? bars[i].time * 1e3 : bars[i].time;
  const allBoxes = [];
  const allLines = [];
  const levels = [];
  const markers = [];
  const create = (lv) => {
    allBoxes.push(lv);
    if (allBoxes.length > MAX_OBJECTS + 5) {
      for (const old of allBoxes.splice(0, allBoxes.length - MAX_OBJECTS))
        old.boxDeleted = true;
    }
    allLines.push(lv);
    if (allLines.length > MAX_OBJECTS + 5) {
      for (const old of allLines.splice(0, allLines.length - MAX_OBJECTS))
        old.lineDeleted = true;
    }
    levels.push(lv);
  };
  const deleteLevel = (lv) => {
    if (!lv.boxDeleted) {
      lv.boxDeleted = true;
      allBoxes.splice(allBoxes.indexOf(lv), 1);
    }
    if (!lv.lineDeleted) {
      lv.lineDeleted = true;
      allLines.splice(allLines.indexOf(lv), 1);
    }
  };
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const daysLeft = Math.abs(Math.floor((now - timeMs(i)) / MSPD));
    const inRange = cfg.lookback ? daysLeft < cfg.daysBack : true;
    const pivHi = pivHiArr[i] ?? NaN;
    const pivLo = pivLoArr[i] ?? NaN;
    const h = !isNaN(pivHi);
    const l = !isNaN(pivLo);
    const swingIndex = i - swingSizeR;
    const vol = i >= swingSizeR ? bars[i - swingSizeR].volume ?? NaN : NaN;
    const voltreshcond = cfg.voltresh > 0 ? gt(vol, cfg.voltresh) : true;
    const boxEdge = type2 ? h ? pivHi * (1 - boxWid1) : pivLo * (1 + boxWid1) : h ? pivHi : pivLo;
    const text = (cfg.showVol ? str.tostring(vol, "volume") : "") + " ";
    if (h && inRange && cfg.showhighs && voltreshcond) {
      create({
        x1: swingIndex,
        x2: i,
        y: pivHi,
        top: pivHi * (1 + boxWid1),
        bottom: boxEdge,
        boxColor: cfg.showBoxes ? cfg.sellboxCol : CLEAR,
        lineColor: cfg.showSwingLines ? cfg.sellcol : CLEAR,
        text,
        boxDeleted: false,
        lineDeleted: false
      });
    }
    if (l && inRange && cfg.showhighs && voltreshcond) {
      create({
        x1: swingIndex,
        x2: i,
        y: pivLo,
        top: pivLo * (1 - boxWid1),
        bottom: boxEdge,
        boxColor: cfg.showBoxes ? cfg.buyboxCol : CLEAR,
        lineColor: cfg.showSwingLines ? cfg.buycol : CLEAR,
        text,
        boxDeleted: false,
        lineDeleted: false
      });
    }
    for (let j = levels.length - 1; j >= 0; j--) {
      const lv = levels[j];
      const level = lv.lineDeleted ? NaN : lv.y;
      const filled = ge(bar.high, level) && le(bar.low, level);
      if (filled && cfg.extendtilfilled && !cfg.hidefilled) {
        levels.splice(j, 1);
        continue;
      }
      lv.x2 = i + 1;
      if (filled && cfg.hidefilled) {
        levels.splice(j, 1);
        deleteLevel(lv);
      }
      if (!filled && !cfg.extendtilfilled) {
        levels.splice(j, 1);
        continue;
      }
    }
    if (levels.length >= MAX_OBJECTS) {
      let k = 0;
      while (levels.length >= MAX_OBJECTS) {
        deleteLevel(levels[k]);
        levels.splice(k, 1);
        k += 1;
      }
    }
    if (cfg.showhighs && cfg.showBubbles && h && voltreshcond) {
      markers.push({
        time: bars[swingIndex].time,
        position: "atPriceMiddle",
        price: bars[swingIndex].high,
        shape: "circle",
        color: cfg.sellcolB,
        size: "tiny",
        id: "shape0"
      });
    }
    if (cfg.showlows && cfg.showBubbles && l && voltreshcond) {
      markers.push({
        time: bars[swingIndex].time,
        position: "atPriceMiddle",
        price: bars[swingIndex].low,
        shape: "circle",
        color: cfg.buycolB,
        size: "tiny",
        id: "shape1"
      });
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lineStyle = cfg.lineStyle === "Dashed" ? "dashed" : cfg.lineStyle === "Dotted" ? "dotted" : "solid";
  const textSize = {
    "Size: Normal": "normal",
    "Size: Small": "small",
    "Size: Tiny": "tiny",
    "Size: Auto": "auto",
    "Size: Large": "large"
  }[cfg.labelsize];
  const chartFg = foregroundColorOf(chart);
  const textHAlign = cfg.texthalign === "Middle" ? "center" : cfg.texthalign === "Left" ? "left" : "right";
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    boxes: allBoxes.map((b) => ({
      time1: T(b.x1),
      price1: b.top,
      time2: T(b.x2),
      price2: b.bottom,
      bgColor: b.boxColor,
      borderColor: "transparent",
      text: b.text,
      textSize,
      textColor: chartFg,
      textHAlign,
      textVAlign: "center"
    })),
    lines: allLines.map((l) => ({
      time1: T(l.x1),
      price1: l.y,
      time2: T(l.x2),
      price2: l.y,
      color: l.lineColor,
      style: lineStyle,
      width: Math.trunc(cfg.lineWid)
    }))
  };
}
var SwingLevelsAndLiquidityByLeviathan = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SwingLevelsAndLiquidityByLeviathan,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
