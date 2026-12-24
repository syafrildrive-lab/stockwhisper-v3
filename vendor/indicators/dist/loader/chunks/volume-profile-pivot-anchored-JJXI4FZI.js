import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/volume-profile-pivot-anchored.ts
import {
  ta,
  str,
  array,
  callsite,
  Series,
  line,
  box,
  label,
  linefill,
  resetDrawings,
  setDrawingBar,
  holdDrawing
} from "oakscriptjs";
var defaultInputs = {
  pivotLength: 20,
  volumeProfile: true,
  totalVolumeColor: "rgba(251, 192, 45, 0.65)",
  vaVolumeColor: "rgba(67, 70, 81, 0.65)",
  valueArea: 68,
  pointOfControl: true,
  pocColor: "#FF0000",
  pocExtend: "None",
  valueAreaHigh: true,
  vahColor: "#2962FF",
  valueAreaLow: true,
  valColor: "#2962FF",
  vaBackground: true,
  vaBackgroundColor: "rgba(41, 98, 255, 0.11)",
  levels: "Pivot Points",
  labelSize: "Small",
  showPrice: true,
  showChange: true,
  showVolume: true,
  highLabelColor: "#D4A5A5",
  lowLabelColor: "#8FAADC",
  labelTextColor: "#FFFFFF",
  profileLevels: 25,
  profilePlacement: "Left",
  profileWidth: 30,
  backgroundFill: true,
  backgroundColor: "rgba(41, 98, 255, 0.05)",
  volumeBars: true,
  volumeMaLength: 89,
  upperThreshold: 1.618,
  lowerThreshold: 0.618
};
var VP_GROUP = "Pivot Points Volume Profile";
var BARS_GROUP = "Volume Weighted Colored Bars";
var inputConfig = [
  {
    id: "pivotLength",
    type: "int",
    title: "Pivot Points Left / Right Length",
    defval: 20,
    min: 1,
    group: VP_GROUP,
    tooltip: 'Pivot Points (High / Low) are used to identify potential price turning points and market reversals.\n\nThe "Volume Profile, Pivot Points Anchored" indicator additionally analyzes trading activity and volume distribution between consecutive Pivot Points, providing deeper insight into where participation is concentrated.'
  },
  {
    id: "volumeProfile",
    type: "bool",
    title: "Volume Profile (Common Interest)",
    defval: true,
    inline: "BB3",
    group: VP_GROUP,
    tooltip: "Common Interest Profile (Total Volume)\n\nDisplays total traded volume at each price level over the selected range, highlighting areas of strongest market participation.\n\nHigh-volume zones often act as key acceptance, support, or resistance areas."
  },
  { id: "totalVolumeColor", type: "color", title: "", defval: "rgba(251, 192, 45, 0.65)", inline: "BB3", group: VP_GROUP },
  { id: "vaVolumeColor", type: "color", title: "", defval: "rgba(67, 70, 81, 0.65)", inline: "BB3", group: VP_GROUP },
  {
    id: "valueArea",
    type: "float",
    title: "Value Area Volume %",
    defval: 68,
    min: 0,
    max: 100,
    group: VP_GROUP,
    tooltip: "Value Area (VA)\n\nDefines the price range where the selected percentage of total traded volume occurred during the calculation period.\n\nThis zone represents market acceptance and often acts as a key balance, support, or resistance area."
  },
  {
    id: "pointOfControl",
    type: "bool",
    title: "Point of Control (PoC)",
    defval: true,
    inline: "PoC",
    group: VP_GROUP,
    tooltip: "Point of Control (POC)\n\nRepresents the price level with the highest traded volume within the calculation range.\n\nThe POC highlights the area of maximum market participation and often acts as a key magnet, support, or resistance level."
  },
  { id: "pocColor", type: "color", title: "", defval: "#FF0000", inline: "PoC", group: VP_GROUP },
  {
    id: "pocExtend",
    type: "string",
    title: "Extend Point of Control (PoC)",
    defval: "None",
    options: ["Until Last Bar", "Until Bar Cross", "Until Bar Touch", "None"],
    group: VP_GROUP,
    tooltip: "Controls how the Point of Control is projected forward.\n\n\u2022 Until Last Bar \u2192 Extends dynamically to the most recent bar\n\u2022 Until Bar Cross \u2192 Stops when price crosses the POC\n\u2022 Until Bar Touch \u2192 Stops when price touches the POC\n\u2022 None \u2192 No forward extension"
  },
  {
    id: "valueAreaHigh",
    type: "bool",
    title: "Value Area High (VAH)",
    defval: true,
    inline: "VAH",
    group: VP_GROUP,
    tooltip: "Value Area High (VAH)\n\nRepresents the highest price level within the Value Area, where a significant portion of total volume was traded.\n\nVAH often acts as a potential resistance level and marks the upper boundary of fair value for the selected range."
  },
  { id: "vahColor", type: "color", title: "", defval: "#2962FF", inline: "VAH", group: VP_GROUP },
  {
    id: "valueAreaLow",
    type: "bool",
    title: "Value Area Low (VAL)\u2007",
    defval: true,
    inline: "VAL",
    group: VP_GROUP,
    tooltip: "Value Area Low (VAL)\n\nRepresents the lowest price level within the Value Area, where a significant portion of total volume was traded.\n\nVAL often acts as a potential support level and defines the lower boundary of fair value for the selected range."
  },
  { id: "valColor", type: "color", title: "", defval: "#2962FF", inline: "VAL", group: VP_GROUP },
  { id: "vaBackground", type: "bool", title: "Value Area Background Fill", defval: true, inline: "vBG", group: VP_GROUP },
  { id: "vaBackgroundColor", type: "color", title: "", defval: "rgba(41, 98, 255, 0.11)", inline: "vBG", group: VP_GROUP },
  {
    id: "levels",
    type: "string",
    title: "Level Labels",
    defval: "Pivot Points",
    options: ["Pivot Points", "Profile High / Low", "Value Area High / Low"],
    inline: "LB",
    group: VP_GROUP
  },
  { id: "labelSize", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], inline: "LB", group: VP_GROUP },
  { id: "showPrice", type: "bool", title: "Price", defval: true, inline: "Levels", group: VP_GROUP },
  { id: "showChange", type: "bool", title: "Price Change", defval: true, inline: "Levels", group: VP_GROUP },
  { id: "showVolume", type: "bool", title: "Cumulative Volume", defval: true, inline: "Levels", group: VP_GROUP },
  { id: "highLabelColor", type: "color", title: "Label Colors : High", defval: "#D4A5A5", inline: "CNDL", group: VP_GROUP },
  { id: "lowLabelColor", type: "color", title: "Low", defval: "#8FAADC", inline: "CNDL", group: VP_GROUP },
  { id: "labelTextColor", type: "color", title: "Text", defval: "#FFFFFF", inline: "CNDL", group: VP_GROUP },
  { id: "profileLevels", type: "int", title: "Number of Rows", defval: 25, min: 10, max: 100, step: 1, group: VP_GROUP },
  { id: "profilePlacement", type: "string", title: "Placment", defval: "Left", options: ["Right", "Left"], group: VP_GROUP },
  { id: "profileWidth", type: "int", title: "Profile Width %", defval: 30, min: 0, max: 100, group: VP_GROUP },
  { id: "backgroundFill", type: "bool", title: "Profile Range Background Fill", defval: true, inline: "BG", group: VP_GROUP },
  { id: "backgroundColor", type: "color", title: "", defval: "rgba(41, 98, 255, 0.05)", inline: "BG", group: VP_GROUP },
  {
    id: "volumeBars",
    type: "bool",
    title: "Volume Weighted Colored Bars",
    defval: true,
    group: BARS_GROUP,
    tooltip: "Volume Weighted Colored Bars\nColors bars based on the bar's current Volume relative to its Volume Moving Average"
  },
  { id: "volumeMaLength", type: "int", title: "Volume Moving Average Length\u2007\u2007\u2007", defval: 89, inline: "dummy", group: BARS_GROUP },
  { id: "upperThreshold", type: "float", title: "Bold Bars above Volume Average \xD7 ", defval: 1.618, min: 1, step: 0.1, inline: "dummy2", group: BARS_GROUP },
  { id: "lowerThreshold", type: "float", title: "Light Bars below Volume Average \xD7 ", defval: 0.618, min: 0.1, step: 0.1, inline: "dummy3", group: BARS_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Volume Profile, Pivot Anchored by DGT",
  shortTitle: "\u1D18\u1D00VP \xB7 \u263C\u263E",
  overlay: true
};
var MAX_BOXES = 500;
var MAX_LINES = 50;
var MAX_LABELS = 50;
var NO_COLOR = "#00000000";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var pmin = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var pmax = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const pvtLength = cfg.pivotLength;
  const profileLevels = cfg.profileLevels;
  const isValueArea = cfg.valueArea / 100;
  const profileWidth = cfg.profileWidth / 100;
  const labelSize = cfg.labelSize === "Small" ? "small" : cfg.labelSize === "Normal" ? "normal" : "tiny";
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const V = (i) => i >= 0 ? bars[i].volume ?? NaN : NaN;
  const nzV = (i) => i >= 0 ? bars[i].volume || 0 : 0;
  const pvtHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), pvtLength, pvtLength));
  const pvtLow = A(ta.pivotlow(new Series(bars, (b) => b.low), pvtLength, pvtLength));
  resetDrawings({ box: MAX_BOXES, line: MAX_LINES, label: MAX_LABELS });
  const newBox = (o) => box.new(o.left, o.top, o.right, o.bottom, o.color, 1, o.borderStyle ?? "solid", void 0, "bar_index", o.color);
  const newLine = (o) => line.new(o.x1, o.y, o.x2, o.y, "bar_index", "none", o.color, "solid", 2);
  const newLabel = (o) => label.new(o.x, o.y, o.text, "bar_index", "price", o.color, o.style, o.textColor, labelSize, "center", o.tooltip);
  const MINTICK = mintickOf(chart);
  const fmtTick = (v) => str.tostring(v, "mintick", MINTICK);
  const fmtVolume = (v) => str.tostring(v, "volume");
  const fmtPct = (v) => str.tostring(v, "#.##");
  const getHighLow = (i, len, offset) => {
    let lo = L(i - offset);
    let hi = H(i - offset);
    let vol = 0;
    const step = len - 1 >= 0 ? 1 : -1;
    for (let x = 0; step > 0 ? x <= len - 1 : x >= len - 1; x += step) {
      lo = pmin(L(i - offset - x), lo);
      hi = pmax(H(i - offset - x), hi);
      vol += V(i - offset - x);
    }
    lo = pmin(L(i - offset - len), lo);
    hi = pmax(H(i - offset - len), hi);
    return [hi, lo, vol];
  };
  const addVolume = (storage, i, firstBack, count, lowest, highest, step) => {
    for (let k = 0; k < count; k++) {
      const j = i - firstBack - k;
      const barHigh = H(j);
      const barLow = L(j);
      let level = 0;
      for (let priceLevel = lowest; le(priceLevel, highest); priceLevel += step) {
        if (ge(barHigh, priceLevel) && lt(barLow, priceLevel + step)) {
          storage[level] += nzV(j) * (eq(barHigh - barLow, 0) ? 1 : step / (barHigh - barLow));
        }
        level++;
      }
    }
  };
  const valueAreaOf = (storage) => {
    const pocLevel = array.indexof(storage, array.max(storage));
    const totalVolumeTraded = array.sum(storage) * isValueArea;
    let valueArea = storage[pocLevel];
    let above = pocLevel;
    let below = pocLevel;
    while (lt(valueArea, totalVolumeTraded)) {
      if (below === 0 && above === profileLevels - 1)
        break;
      let volumeAbove = 0;
      if (above < profileLevels - 1)
        volumeAbove = storage[above + 1];
      let volumeBelow = 0;
      if (below > 0)
        volumeBelow = storage[below - 1];
      if (eq(volumeBelow, 0) && eq(volumeAbove, 0))
        break;
      if (ge(volumeAbove, volumeBelow)) {
        valueArea += volumeAbove;
        above++;
      } else {
        valueArea += volumeBelow;
        below--;
      }
    }
    return [pocLevel, above, below];
  };
  const rowColor = (level, below, above) => level >= below && level <= above ? cfg.totalVolumeColor : cfg.vaVolumeColor;
  const rowWidth = (storage, level, length) => Math.trunc(storage[level] / array.max(storage) * length * profileWidth);
  const aPoc = [];
  let x1 = 0;
  let x2 = 0;
  let levelAbovePoc = 0;
  let levelBelowPoc = 0;
  let pvtHigh1 = 0;
  let pvtLow1 = 0;
  let pvtLast = "";
  const vSma = A(ta.sma(new Series(bars, (b) => b.volume || 0), cfg.volumeMaLength));
  const barColors = [];
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const noContent = !cfg.showPrice && !cfg.showChange && !cfg.showVolume;
  const alertCalls = [];
  const tickerTxt = tickerOf(chart);
  let pocVar = 0;
  let prevClose = NaN;
  const prevLines = [NaN, NaN, NaN];
  const breakLine = cfg.showPrice || cfg.showChange ? "\n" : "";
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === last);
    const bar = bars[i];
    const nzVolume = nzV(i);
    const volumeStorageT = new Array(profileLevels + 1).fill(0);
    const isHigh = !isNaN(pvtHigh[i]);
    const isLow = !isNaN(pvtLow[i]);
    const proceed = isHigh || isLow;
    if (proceed) {
      x1 = x2;
      x2 = i;
    }
    if (isHigh) {
      pvtHigh1 = pvtHigh[i];
      pvtLast = "H";
    }
    if (isLow) {
      pvtLow1 = pvtLow[i];
      pvtLast = "L";
    }
    let profileLength = x2 - x1;
    let [priceHighest, priceLowest, tradedVolume] = proceed ? getHighLow(i, profileLength, pvtLength) : [NaN, NaN, NaN];
    let priceStep = (priceHighest - priceLowest) / profileLevels;
    if (proceed && nzVolume > 0 && gt(priceStep, 0) && i > profileLength && profileLength > 0) {
      addVolume(volumeStorageT, i, 1 + pvtLength, profileLength, priceLowest, priceHighest, priceStep);
      const [pocLevel, above, below] = valueAreaOf(volumeStorageT);
      levelAbovePoc = above;
      levelBelowPoc = below;
      const pivotBar = i - pvtLength;
      const vahPrice = priceLowest + (levelAbovePoc + 1) * priceStep;
      const valPrice = priceLowest + (levelBelowPoc + 0) * priceStep;
      if (cfg.volumeProfile) {
        for (let level = 0; level <= profileLevels - 1; level++) {
          const width = rowWidth(volumeStorageT, level, profileLength);
          const startBoxIndex = cfg.profilePlacement === "Right" ? i - width : i - profileLength;
          const endBoxIndex = cfg.profilePlacement === "Right" ? i : startBoxIndex + width;
          newBox({
            left: startBoxIndex - pvtLength,
            top: priceLowest + (level + 0.1) * priceStep,
            right: endBoxIndex - pvtLength,
            bottom: priceLowest + (level + 0.9) * priceStep,
            color: rowColor(level, levelBelowPoc, levelAbovePoc)
          });
        }
      }
      if (cfg.backgroundFill) {
        newBox({ left: pivotBar - profileLength, top: priceHighest, right: pivotBar, bottom: priceLowest, color: cfg.backgroundColor, borderStyle: "dotted" });
      }
      if (cfg.pointOfControl) {
        aPoc.push(newBox({
          left: pivotBar - profileLength,
          top: priceLowest + (pocLevel + 0.4) * priceStep,
          right: pivotBar,
          bottom: priceLowest + (pocLevel + 0.6) * priceStep,
          color: cfg.pocColor
        }));
      }
      const vah = newLine({ x1: pivotBar - profileLength, x2: pivotBar, y: vahPrice, color: cfg.valueAreaHigh ? cfg.vahColor : NO_COLOR });
      const val = newLine({ x1: pivotBar - profileLength, x2: pivotBar, y: valPrice, color: cfg.valueAreaLow ? cfg.valColor : NO_COLOR });
      if (cfg.vaBackground)
        linefill.new(vah, val, cfg.vaBackgroundColor);
      const range = priceHighest - priceLowest;
      const statTip = "\n -Traded Volume : " + fmtVolume(tradedVolume) + " (" + str.tostring(profileLength - 1) + " bars)\n  *Average Volume/Bar : " + fmtVolume(tradedVolume / (profileLength - 1)) + "\n\nProfile High : " + fmtTick(priceHighest) + " \u2191 %" + fmtPct(range / priceLowest * 100) + "\nProfile Low : " + fmtTick(priceLowest) + " \u2193 %" + fmtPct(range / priceHighest * 100) + "\n -Point Of Control : " + fmtTick(priceLowest + (pocLevel + 0.5) * priceStep) + "\n\nValue Area High : " + fmtTick(vahPrice) + "\nValue Area Low : " + fmtTick(valPrice) + "\n -Value Area Width : %" + fmtPct((vahPrice - valPrice) / range * 100) + "\n\nNumber of Bars (Profile) : " + str.tostring(profileLength);
      const upChange = (pvtHigh[i] - pvtLow1) * 100 / pvtLow1;
      const downChange = (pvtHigh1 - pvtLow[i]) * 100 / pvtHigh1;
      const volumeText = cfg.showVolume ? breakLine + fmtVolume(tradedVolume) : "";
      if (cfg.levels !== "Pivot Points") {
        const upperPriceLevel = cfg.levels === "Value Area High / Low" ? vahPrice : priceHighest;
        const lowerPriceLevel = cfg.levels === "Value Area High / Low" ? valPrice : priceLowest;
        const upperText = (cfg.showPrice ? fmtTick(upperPriceLevel) : "") + (isHigh ? (cfg.showChange ? (cfg.showPrice ? " \u2191 %" : "\u2191 %") + fmtPct(upChange) : "") + volumeText : "");
        const lowerText = (cfg.showPrice ? fmtTick(lowerPriceLevel) : "") + (isLow ? (cfg.showChange ? (cfg.showPrice ? " \u2193 %" : "\u2193 %") + fmtPct(downChange) : "") + volumeText : "");
        newLabel({
          x: pivotBar - profileLength / 2,
          y: upperPriceLevel,
          text: upperText,
          color: upperText !== "" ? cfg.highLabelColor : NO_COLOR,
          style: "label_down",
          textColor: cfg.labelTextColor,
          tooltip: "Profile High : " + fmtTick(priceHighest) + "\n %" + fmtPct(range / priceLowest * 100) + " higher than the Profile Low" + statTip
        });
        newLabel({
          x: pivotBar - profileLength / 2,
          y: lowerPriceLevel,
          text: lowerText,
          color: lowerText !== "" ? cfg.lowLabelColor : NO_COLOR,
          style: "label_up",
          textColor: cfg.labelTextColor,
          tooltip: "Profile Low : " + fmtTick(priceLowest) + "\n %" + fmtPct(range / priceHighest * 100) + " lower than the Profile High" + statTip
        });
      } else {
        if (isHigh) {
          newLabel({
            x: pivotBar,
            y: pvtHigh[i],
            text: (noContent ? "\u25BC" : "") + (cfg.showPrice ? fmtTick(pvtHigh[i]) : "") + (cfg.showChange ? (cfg.showPrice ? " \u2191 %" : "\u2191 %") + fmtPct(upChange) : "") + volumeText,
            color: noContent ? NO_COLOR : cfg.highLabelColor,
            style: "label_down",
            textColor: noContent ? cfg.highLabelColor : cfg.labelTextColor,
            tooltip: "Pivot High : " + fmtTick(pvtHigh[i]) + "\n -Price Change : %" + fmtPct(upChange) + statTip
          });
        }
        if (isLow) {
          newLabel({
            x: pivotBar,
            y: pvtLow[i],
            text: (noContent ? "\u25B2" : "") + (cfg.showPrice ? fmtTick(pvtLow[i]) : "") + (cfg.showChange ? (cfg.showPrice ? " \u2193 %" : "\u2193 %") + fmtPct(downChange) : "") + volumeText,
            color: noContent ? NO_COLOR : cfg.lowLabelColor,
            style: "label_up",
            textColor: noContent ? cfg.lowLabelColor : cfg.labelTextColor,
            tooltip: "Pivot Low : " + fmtTick(pvtLow[i]) + "\n -Price Change : %" + fmtPct(downChange) + statTip
          });
        }
      }
    }
    if (cfg.pointOfControl && cfg.pocExtend !== "None") {
      const qty = aPoc.length;
      for (let boxNo = 0; boxNo <= qty - 1; boxNo++) {
        if (boxNo >= aPoc.length)
          continue;
        const current = aPoc[boxNo];
        const mid = (box.get_bottom(current) + box.get_top(current)) / 2;
        const prevSide = Math.sign((i > 0 ? bars[i - 1].close : NaN) - mid);
        const differs = (a, b) => !isNaN(a) && !isNaN(b) && a !== b;
        const crossed = differs(prevSide, Math.sign(bar.close - mid));
        const touched = differs(prevSide, Math.sign(bar.low - mid)) || differs(prevSide, Math.sign(bar.high - mid));
        if (crossed && cfg.pocExtend === "Until Bar Cross")
          aPoc.splice(boxNo, 1);
        else if (touched && cfg.pocExtend === "Until Bar Touch")
          aPoc.splice(boxNo, 1);
        else
          box.set_right(current, i);
      }
    }
    profileLength = i === last ? last - x2 + pvtLength : 1;
    priceHighest = highestSite(bar.high, profileLength > 0 ? profileLength + 1 : 1);
    priceLowest = lowestSite(bar.low, profileLength > 0 ? profileLength + 1 : 1);
    priceStep = (priceHighest - priceLowest) / profileLevels;
    if (i === last && nzVolume > 0 && profileLength > 0 && gt(priceStep, 0)) {
      const tradedVolume1 = getHighLow(i, profileLength, 0)[2];
      addVolume(volumeStorageT, i, 1, profileLength, priceLowest, priceHighest, priceStep);
      const [pocLevel, above, below] = valueAreaOf(volumeStorageT);
      pocVar = pocLevel;
      levelAbovePoc = above;
      levelBelowPoc = below;
      const vahPrice = priceLowest + (levelAbovePoc + 1) * priceStep;
      const valPrice = priceLowest + (levelBelowPoc + 0) * priceStep;
      if (cfg.volumeProfile) {
        for (let level = 0; level <= profileLevels - 1; level++) {
          const width = rowWidth(volumeStorageT, level, profileLength);
          const startBoxIndex = cfg.profilePlacement === "Right" ? i - width : i - profileLength;
          const endBoxIndex = cfg.profilePlacement === "Right" ? i : startBoxIndex + width;
          newBox({
            left: startBoxIndex,
            top: priceLowest + (level + 0.1) * priceStep,
            right: endBoxIndex,
            bottom: priceLowest + (level + 0.9) * priceStep,
            color: rowColor(level, levelBelowPoc, levelAbovePoc)
          });
        }
      }
      if (cfg.backgroundFill)
        newBox({ left: i - profileLength, top: priceHighest, right: i, bottom: priceLowest, color: cfg.backgroundColor });
      if (cfg.pointOfControl) {
        newBox({
          left: i - profileLength,
          top: priceLowest + (pocLevel + 0.4) * priceStep,
          right: i,
          bottom: priceLowest + (pocLevel + 0.6) * priceStep,
          color: cfg.pocColor
        });
      }
      const vah = holdDrawing(newLine({ x1: i - profileLength, x2: i, y: vahPrice, color: cfg.valueAreaHigh ? cfg.vahColor : NO_COLOR }));
      const val = holdDrawing(newLine({ x1: i - profileLength, x2: i, y: valPrice, color: cfg.valueAreaLow ? cfg.valColor : NO_COLOR }));
      if (cfg.vaBackground)
        linefill.new(vah, val, cfg.vaBackgroundColor);
      if (cfg.levels !== "Pivot Points") {
        const range = priceHighest - priceLowest;
        const statTip = "\n -Traded Volume : " + fmtVolume(tradedVolume1) + " (" + str.tostring(profileLength - 1) + " bars)\n  *Average Volume/Bar : " + fmtVolume(tradedVolume1 / (profileLength - 1)) + "\n\nProfile High : " + fmtTick(priceHighest) + " \u2191 %" + fmtPct(range / priceLowest * 100) + "\nProfile Low : " + fmtTick(priceLowest) + " \u2193 %" + fmtPct(range / priceHighest * 100) + "\n -Point Of Control : " + fmtTick(priceLowest + (pocLevel + 0.5) * priceStep) + "\n\nValue Area High : " + fmtTick(vahPrice) + "\nValue Area Low : " + fmtTick(valPrice) + "\n -Value Area Width : %" + fmtPct((vahPrice - valPrice) / range * 100) + "\n\nNumber of Bars (Profile) : " + str.tostring(profileLength) + (cfg.showChange ? "\n\n*price change caculated based on last pivot high/low and last price" : "");
        const upperPriceLevel = cfg.levels === "Value Area High / Low" ? vahPrice : priceHighest;
        const lowerPriceLevel = cfg.levels === "Value Area High / Low" ? valPrice : priceLowest;
        const volumeText = cfg.showVolume ? breakLine + fmtVolume(tradedVolume1) : "";
        const upperText = (cfg.showPrice ? fmtTick(upperPriceLevel) : "") + (pvtLast === "L" ? (cfg.showChange ? (cfg.showPrice ? " \u2191 %" : "\u2191 %") + fmtPct((bar.close - pvtLow1) * 100 / pvtLow1) + "*" : "") + volumeText : "");
        const lowerText = (cfg.showPrice ? fmtTick(lowerPriceLevel) : "") + (pvtLast === "H" ? (cfg.showChange ? (cfg.showPrice ? " \u2193 %" : "\u2193 %") + fmtPct((pvtHigh1 - bar.close) * 100 / pvtHigh1) + "*" : "") + volumeText : "");
        holdDrawing(newLabel({
          x: i - profileLength / 2,
          y: upperPriceLevel,
          text: upperText,
          color: upperText !== "" ? cfg.highLabelColor : NO_COLOR,
          style: "label_down",
          textColor: cfg.labelTextColor,
          tooltip: "Profile High : " + fmtTick(priceHighest) + "\n %" + fmtPct(range / priceLowest * 100) + " higher than the Profile Low" + statTip
        }));
        holdDrawing(newLabel({
          x: i - profileLength / 2,
          y: lowerPriceLevel,
          text: lowerText,
          color: lowerText !== "" ? cfg.lowLabelColor : NO_COLOR,
          style: "label_up",
          textColor: cfg.labelTextColor,
          tooltip: "Profile Low : " + fmtTick(priceLowest) + "\n %" + fmtPct(range / priceHighest * 100) + " lower than the Profile High" + statTip
        }));
      }
    }
    if (cfg.volumeBars && nzVolume > 0) {
      const up = lt(bar.open, bar.close);
      const color = gt(nzVolume, vSma[i] * cfg.upperThreshold) ? up ? "#006400" : "#910000" : lt(nzVolume, vSma[i] * cfg.lowerThreshold) ? up ? "#7FFFD4" : "#FF9800" : up ? "#4CAF50" : "#F23645";
      barColors.push({ time: bar.time, color });
    }
    const linesNow = [
      priceLowest + (pocVar + 0.5) * priceStep,
      priceLowest + (levelAbovePoc + 1) * priceStep,
      priceLowest + (levelBelowPoc + 0) * priceStep
    ];
    const cross = (k) => bar.close > linesNow[k] && prevClose <= prevLines[k] || bar.close < linesNow[k] && prevClose >= prevLines[k];
    const priceTxt = fmtTick(bar.close);
    const call = (text) => alertCalls.push({ time: bar.time, message: tickerTxt + text + priceTxt, freq: "once_per_bar" });
    if (cross(0) && cfg.pointOfControl)
      call(" : Pivots Volume Profile : Price touches/crosses Point Of Control Line, price ");
    if (cross(1) && cfg.valueAreaHigh)
      call(" : Pivots Volume Profile : Price touches/crosses Value Area High Line, price ");
    if (cross(2) && cfg.valueAreaLow)
      call(" : Pivots Volume Profile : Price touches/crosses Value Area Low Line, price ");
    if (gt(nzVolume, vSma[i] * cfg.upperThreshold) && cfg.volumeBars)
      call(" high volume, price ");
    prevClose = bar.close;
    linesNow.forEach((v, k) => {
      prevLines[k] = v;
    });
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const time = (x) => barTime(bars, Math.trunc(x), interval);
  const drawn = (...v) => v.every((x) => !isNaN(x));
  const toLine = (l) => ({ time1: time(l.x1), price1: l.y1, time2: time(l.x2), price2: l.y2, color: String(l.color), width: 2 });
  const lineOk = (l) => drawn(l.y1) && l.x1 >= 0 && l.x2 >= 0;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors,
    boxes: box.all().filter((b) => drawn(b.top, b.bottom) && b.left >= 0 && b.right >= 0).map((b) => ({
      time1: time(b.left),
      price1: b.top,
      time2: time(b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: String(b.border_color),
      ...b.border_style === "dotted" ? { borderStyle: "dotted" } : {}
    })),
    lines: line.all().filter(lineOk).map(toLine),
    // a linefill whose lines were deleted is not drawn
    linefills: linefill.all().filter((f) => lineOk(f.line1) && lineOk(f.line2)).map((f) => ({ line1: toLine(f.line1), line2: toLine(f.line2), color: String(f.color) })),
    labels: label.all().filter((l) => drawn(l.y) && l.x >= 0).map((l) => ({
      time: time(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: String(l.textcolor),
      style: l.style,
      size: labelSize,
      tooltip: l.tooltip ?? ""
    })),
    // var table logo = table.new(position.bottom_right, 1, 1), filled on the last bar
    tables: n > 0 ? [{
      position: "bottom_right",
      columns: 1,
      rows: 1,
      cells: [{ column: 0, row: 0, text: "\u263C\u263E  ", textSize: "normal", textColor: "#089981", tooltip: "SoleMare Analytics" }]
    }] : [],
    alertCalls
  };
}
var hasAlertFunction = true;
var VolumeProfilePivotAnchored = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  VolumeProfilePivotAnchored,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
