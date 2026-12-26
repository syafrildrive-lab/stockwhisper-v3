import {
  backgroundColorOf,
  currencyOf,
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/delta-flow-profile.ts
import { array, color, compare, math, str } from "oakscriptjs";
var defaultInputs = {
  showProfile: true,
  profileColor: "#5288C4",
  showNormalized: true,
  showDelta: true,
  polarityMethod: "Bar Polarity",
  bullishColor: "#5288C4",
  bearishColor: "#f7525f",
  showLevel: true,
  levelMode: "Developing",
  levelColor: "rgba(242, 54, 69, 0.75)",
  lookback: 360,
  rows: 25,
  profileWidth: 17,
  horizontalOffset: 13,
  profileText: "Tiny",
  showCurrency: false,
  priceLevels: false,
  priceLevelsSize: "Small"
};
var VP_GROUP = "Calculation Settings";
var OT_GROUP = "Display Settings";
var PROFILE_TIP = "MONEY FLOW PROFILE:\n\nDisplays total money flow (both buying and selling) over a specified time period at specific price levels. Row lengths indicate the amount of money flow at specific price levels.\n\nNORMALIZED:\n\nThis profile normalizes the money flow data so that the length of each level is presented as a percentage of the maximum level length. This makes it easier to compare levels relative to the peak money flow.";
var inputConfig = [
  { id: "showProfile", type: "bool", title: "Money Flow Profile", defval: true, inline: "mfp", group: VP_GROUP, tooltip: PROFILE_TIP },
  { id: "profileColor", type: "color", title: "", defval: "#5288C4", inline: "mfp", group: VP_GROUP },
  { id: "showNormalized", type: "bool", title: "Normalized ", defval: true, inline: "mfp", group: VP_GROUP, tooltip: PROFILE_TIP },
  {
    id: "showDelta",
    type: "bool",
    title: "Delta Profile",
    defval: true,
    group: VP_GROUP,
    tooltip: "DELTA PROFILE:\n\nDisplays the delta and the dominant party over a specified time period at specific price levels."
  },
  {
    id: "polarityMethod",
    type: "string",
    title: "\u2003\u2003Polarity Method",
    defval: "Bar Polarity",
    options: ["Bar Polarity", "Bar Buying/Selling Pressure"],
    inline: "pm",
    group: VP_GROUP,
    tooltip: "POLARITY METHOD:\n\nConditions used to calculate the up/down money flow:\n\n* Bar Polarity\n   up => if close > open\n   down => if close <= open\n\n* Bar Buying/Selling Pressure\n   up => if (close - low) > (high - close)\n   down => if (close - low) <= (high - close)"
  },
  { id: "bullishColor", type: "color", title: "", defval: "#5288C4", inline: "pm", group: VP_GROUP },
  { id: "bearishColor", type: "color", title: "", defval: "#f7525f", inline: "pm", group: VP_GROUP },
  {
    id: "showLevel",
    type: "bool",
    title: "Level of Significance",
    defval: true,
    inline: "PoC",
    group: VP_GROUP,
    tooltip: "Displays the price levels with the highest money flow or the changes in these price levels over a specified time period."
  },
  { id: "levelMode", type: "string", title: "", defval: "Developing", options: ["Developing", "Level", "Row"], inline: "PoC", group: VP_GROUP },
  { id: "levelColor", type: "color", title: "", defval: "rgba(242, 54, 69, 0.75)", inline: "PoC", group: VP_GROUP },
  { id: "lookback", type: "int", title: "Lookback Length / Fixed Range", defval: 360, min: 10, max: 1500, step: 10, group: VP_GROUP },
  { id: "rows", type: "int", title: "Number of Rows", defval: 25, min: 10, max: 125, step: 5, group: VP_GROUP },
  { id: "profileWidth", type: "int", title: "Profile Width %", defval: 17, min: 10, max: 50, group: OT_GROUP },
  { id: "horizontalOffset", type: "int", title: "Profile Horizontal Offset", defval: 13, group: OT_GROUP },
  { id: "profileText", type: "string", title: "Profile Text", defval: "Tiny", options: ["Auto", "Tiny", "Small", "None"], inline: "txt", group: OT_GROUP },
  { id: "showCurrency", type: "bool", title: "Currency", defval: false, inline: "txt", group: OT_GROUP },
  { id: "priceLevels", type: "bool", title: "Profile Price Levels", defval: false, inline: "BBe", group: OT_GROUP },
  { id: "priceLevelsSize", type: "string", title: "", defval: "Small", options: ["Tiny", "Small", "Normal"], inline: "BBe", group: OT_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Delta Flow Profile [LuxAlgo]",
  shortTitle: "LuxAlgo - Delta Flow Profile",
  overlay: true
};
var MAX_BOXES = 500;
var GRAY = "#787B86";
var BLUE = "#2962FF";
var YELLOW = "#FFEB3B";
var SIZES = { Tiny: "tiny", Small: "small", Normal: "normal" };
var textSize = (name) => SIZES[name] ?? "auto";
function lastBarDrawings(bars, inputs, chart) {
  const MINTICK = mintickOf(chart);
  const CURRENCY = currencyOf(chart);
  const CHART_FG = foregroundColorOf(chart);
  const CHART_BG = backgroundColorOf(chart);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const boxes = [];
  const lines = [];
  const labels = [];
  const polylines = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    lines,
    labels,
    polylines
  });
  if (n === 0)
    return result();
  const rpLN = last > cfg.lookback ? cfg.lookback - 1 : last;
  const rpNR = cfg.rows;
  const rpW = cfg.profileWidth / 100;
  const vpHO = cfg.horizontalOffset;
  const vpSH = cfg.showProfile;
  const npSH = cfg.showNormalized;
  const spSH = cfg.showDelta;
  const pcSH = cfg.showLevel;
  const rpPC = cfg.levelMode;
  const mfpC = cfg.profileColor;
  const vpHVC = cfg.levelColor;
  const withText = cfg.profileText !== "None";
  const vpS = textSize(cfg.profileText);
  const nzV = (i) => bars[i].volume || 0;
  const bull = (i) => {
    const b = bars[i];
    return cfg.polarityMethod === "Bar Polarity" ? compare.gt(b.close, b.open) : compare.gt(b.close - b.low, b.high - b.close);
  };
  const sI = last - rpLN;
  let pLST = NaN;
  let pHST = NaN;
  for (let i = sI; i <= last; i++) {
    pLST = i === sI ? bars[i].low : Math.min(bars[i].low, pLST);
    pHST = i === sI ? bars[i].high : Math.max(bars[i].high, pHST);
  }
  const pSTP = (pHST - pLST) / rpNR;
  const interval = barInterval(bars);
  const isSeconds = interval > 0 && (bars[0].time >= 1e12 ? interval / 1e3 : interval) < 60;
  if (isSeconds || !(rpLN > 0) || !compare.gt(pSTP, 0) || !(nzV(last) > 0))
    return result();
  const rpVST = new Array(rpNR).fill(0);
  const rpVSB = new Array(rpNR).fill(0);
  const rpVSD = new Array(rpNR).fill(0);
  const row = (l) => {
    if (!(l >= 0 && l < rpNR))
      throw new Error(`Index ${l} is out of bounds, array size is ${rpNR}`);
    return l;
  };
  const pocRow = () => array.indexof(rpVST, array.max(rpVST));
  const pocPoints = [];
  for (let bI = rpLN; bI >= 0; bI--) {
    const b = bars[last - bI];
    const volume = nzV(last - bI);
    let l = 0;
    for (let pLL = pLST; compare.le(pLL, pHST - pSTP); pLL += pSTP) {
      if (compare.ge(b.high, pLL) && compare.lt(b.low, pLL + pSTP)) {
        let vPOR;
        if (compare.ge(b.low, pLL) && compare.gt(b.high, pLL + pSTP))
          vPOR = (pLL + pSTP - b.low) / (b.high - b.low);
        else if (compare.le(b.high, pLL + pSTP) && compare.lt(b.low, pLL))
          vPOR = (b.high - pLL) / (b.high - b.low);
        else if (compare.ge(b.low, pLL) && compare.le(b.high, pLL + pSTP))
          vPOR = 1;
        else
          vPOR = pSTP / (b.high - b.low);
        const amount = volume * vPOR * (pLST + (l + 0.5) * pSTP);
        rpVST[row(l)] += amount;
        if (bull(last - bI) && spSH)
          rpVSB[row(l)] += amount;
      }
      l += 1;
    }
    if (pcSH && rpPC === "Developing")
      pocPoints.push({ x: last - bI, y: pLST + (pocRow() + 0.5) * pSTP });
  }
  const dRP = [];
  const dPR = [];
  const NA = "transparent";
  const third = Math.trunc(rpLN * rpW / 3);
  const profileX = last + Math.trunc(4 * rpLN * rpW / 3);
  const fmtVolume = (v) => str.tostring(v, "volume");
  const fmtPct = (v) => str.tostring(v, "#.##");
  const vtMX = array.max(rpVST);
  const total = array.sum(rpVST);
  for (let l = 0; l < rpNR; l++) {
    const vtLV = rpVST[l];
    const LpM = vtLV / vtMX;
    const bbp = 2 * rpVSB[l] - vtLV;
    rpVSD[l] += bbp * (compare.gt(bbp, 0) ? 1 : -1);
    if (vpSH && npSH) {
      let sBI = profileX;
      dRP.push({
        left: sBI + 1 + vpHO,
        top: pLST + (l + 0.03) * pSTP,
        right: sBI + third + 3 + vpHO,
        bottom: pLST + (l + 0.97) * pSTP,
        border: NA,
        bg: String(color.from_gradient(LpM, 0, 1, color.new(mfpC, 93), color.new(mfpC, 53)))
      });
      dPR.push({ x1: sBI + 1 + vpHO, y1: pLST + (l + 0) * pSTP, x2: sBI + third + 3 + vpHO, y2: pLST + (l + 0) * pSTP, color: GRAY });
      if (l === rpNR - 1) {
        dPR.push({ x1: sBI + 1 + vpHO, y1: pLST + (l + 1) * pSTP, x2: sBI + third + 3 + vpHO, y2: pLST + (l + 1) * pSTP, color: GRAY });
      }
      sBI = sBI + third + 3 + vpHO;
      const eBI = sBI - Math.trunc(LpM * (third + 2));
      dRP.push({
        left: sBI,
        top: pLST + (l + 0.1) * pSTP,
        right: eBI,
        bottom: pLST + (l + 0.9) * pSTP,
        border: NA,
        bg: String(color.from_gradient(LpM, 0, 1, color.new(mfpC, 53), color.new(CHART_FG, 13))),
        text: withText ? str.tostring(LpM * 100, "percent") : "",
        textColor: compare.eq(LpM, 1) ? BLUE : compare.gt(LpM, 0.5) ? CHART_BG : CHART_FG,
        halign: "right",
        size: compare.eq(LpM, 1) ? "small" : "tiny"
      });
    }
  }
  if (spSH) {
    const bbp = 2 * array.sum(rpVSB) - total;
    dPR.push({ x1: sI, y1: pLST, x2: sI, y2: pHST, color: compare.gt(bbp, 0) ? cfg.bullishColor : cfg.bearishColor });
  }
  if (vpSH) {
    dPR.push({ x1: profileX + 1 + vpHO, y1: pLST, x2: profileX + 1 + vpHO, y2: pHST, color: mfpC });
    if (npSH) {
      const x = last + Math.trunc(5 * rpLN * rpW / 3) + 3 + vpHO;
      dPR.push({ x1: x, y1: pLST, x2: x, y2: pHST, color: mfpC });
    }
  }
  const time = (x) => barTime(bars, x, interval);
  if (cfg.priceLevels) {
    const fmtTick = (v) => str.tostring(v, "mintick", MINTICK);
    const totalText = "Total Money Flow (" + CURRENCY + ") : " + fmtVolume(total) + "\nNumber of bars : " + str.tostring(rpLN + 1);
    const x = vpSH ? profileX + 1 + vpHO : last;
    const size = textSize(cfg.priceLevelsSize);
    labels.push({
      time: time(x),
      price: pHST,
      text: "Profile High \xB7 " + fmtTick(pHST),
      color: NA,
      style: "label_down",
      textColor: mfpC,
      size,
      textAlign: "left",
      tooltip: "Profile High \xB7 " + fmtTick(pHST) + "\n %" + fmtPct((pHST - pLST) / pLST * 100) + " higher than the Profile Low\n\n" + totalText
    });
    labels.push({
      time: time(x),
      price: pLST,
      text: "Profile Low \xB7 " + fmtTick(pLST),
      color: NA,
      style: "label_up",
      textColor: mfpC,
      size,
      textAlign: "left",
      tooltip: "Profile Low \xB7 " + fmtTick(pLST) + "\n %" + fmtPct((pHST - pLST) / pHST * 100) + " lower than the Profile High\n\n" + totalText
    });
  }
  const addPolyline = (lineStyle, lineWidth) => {
    polylines.push({
      points: pocPoints.map((p) => ({ time: time(p.x), price: p.y })),
      curved: false,
      closed: false,
      lineColor: vpHVC,
      fillColor: NA,
      lineStyle,
      lineWidth
    });
  };
  const vdMX = array.max(rpVSD);
  const currency = cfg.showCurrency ? " " + CURRENCY : "";
  for (let l = 0; l < rpNR; l++) {
    if (dRP.length >= MAX_BOXES)
      continue;
    const vtLV = rpVST[l];
    const LpM = vtLV / vtMX;
    const DpM = rpVSD[l] / vdMX;
    const top = pLST + (l + 0.1) * pSTP;
    const bottom = pLST + (l + 0.9) * pSTP;
    if (vpSH) {
      const eBI = profileX - Math.trunc(LpM * rpLN * rpW);
      dRP.push({
        left: profileX + vpHO,
        top,
        right: eBI + vpHO,
        bottom,
        border: NA,
        bg: String(color.from_gradient(LpM, 0, 1, color.new(mfpC, 73), color.new(mfpC, 3))),
        text: withText ? fmtVolume(vtLV) + currency + " (" + fmtPct(Math.abs(vtLV / total * 100)) + "%)" : "",
        textColor: compare.eq(LpM, 1) ? YELLOW : CHART_FG,
        halign: "right",
        size: vpS
      });
    }
    if (spSH) {
      const eBI = sI + Math.trunc(DpM * rpLN * rpW);
      const bbp = 2 * rpVSB[l] - vtLV;
      const side = compare.gt(bbp, 0) ? cfg.bullishColor : cfg.bearishColor;
      dRP.push({
        left: sI + 1,
        top,
        right: eBI + 1,
        bottom,
        border: NA,
        bg: String(color.from_gradient(DpM, 0, 1, color.new(side, 80), color.new(side, 20))),
        text: withText ? fmtVolume(bbp) + currency : "",
        textColor: CHART_FG,
        halign: "left",
        size: vpS
      });
    }
    if (pcSH && compare.eq(LpM, 1)) {
      const eBI = vpSH ? last + math.round(rpLN * rpW / 3) + vpHO : last;
      const poc = pocRow();
      const y = (part) => pLST + (poc + part) * pSTP;
      const head = (tip, base) => {
        pocPoints.push({ x: tip, y: y(0.5) }, { x: base, y: y(0.2) }, { x: tip, y: y(0.5) }, { x: base, y: y(0.8) }, { x: tip, y: y(0.5) });
      };
      if (rpPC === "Row" || rpPC === "Level") {
        if (spSH) {
          const sBI = sI + Math.trunc(DpM * rpLN * rpW);
          head(sBI + 3, sBI + 1);
        } else {
          pocPoints.push({ x: last - rpLN, y: y(0.5) });
        }
      }
      if (vpSH)
        head(eBI - 2, eBI);
      else
        pocPoints.push({ x: eBI, y: y(0.5) });
      if (rpPC === "Row" || rpPC === "Level")
        addPolyline(rpPC === "Level" ? "solid" : "dotted", rpPC === "Level" ? 2 : 1);
      if (rpPC === "Row") {
        const rowTop = array.indexof(rpVST, vtMX);
        dRP.push({
          left: spSH ? sI + Math.trunc(DpM * rpLN * rpW) + 1 : last - rpLN,
          top: pLST + (rowTop + 0.1) * pSTP,
          right: eBI,
          bottom: pLST + (rowTop + 0.9) * pSTP,
          border: vpHVC,
          bg: String(color.new(vpHVC, 73))
        });
      }
    }
  }
  if (pcSH && rpPC === "Developing")
    addPolyline("solid", 2);
  for (const b of dRP) {
    if (isNaN(b.left) || isNaN(b.right) || isNaN(b.top) || isNaN(b.bottom))
      continue;
    boxes.push({
      time1: time(b.left),
      price1: b.top,
      time2: time(b.right),
      price2: b.bottom,
      borderColor: b.border,
      bgColor: b.bg,
      ...b.text !== void 0 ? { text: b.text, textColor: b.textColor, textSize: b.size } : {},
      ...b.halign ? { textHAlign: b.halign } : {}
    });
  }
  for (const l of dPR) {
    lines.push({ time1: time(l.x1), price1: l.y1, time2: time(l.x2), price2: l.y2, color: l.color, width: 2 });
  }
  return result();
}
function study(inputs) {
  return {
    init: () => ({ steps: [], vars: {}, lists: [], series: [] }),
    bar() {
    },
    result: (_s, bars, chart) => lastBarDrawings(bars, inputs, chart)
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var DeltaFlowProfile = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DeltaFlowProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
