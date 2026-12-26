import {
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

// src/community/money-flow-profile.ts
import { array, color, compare, str } from "oakscriptjs";
var defaultInputs = {
  lookback: 200,
  profileSource: "Volume",
  showProfile: true,
  highNodesColor: "rgba(255,235,59,0.5)",
  highNodesThreshold: 53,
  averageNodesColor: "rgba(41,98,255,0.5)",
  lowNodesColor: "rgba(242,54,69,0.5)",
  lowNodesThreshold: 37,
  showSentiment: true,
  polarityMethod: "Bar Polarity",
  bullishNodesColor: "rgba(38,166,154,0.5)",
  bearishNodesColor: "rgba(239,83,80,0.5)",
  showHeatmap: false,
  heatmapSource: "Volume/Money Flow Profile",
  heatmapTransparency: 73,
  levelOfSignificance: "Last(Zone)",
  consolidationZones: false,
  consolidationThreshold: 25,
  consolidationColor: "rgba(41,98,255,0.27)",
  highestSentimentZone: false,
  priceLevels: false,
  priceLevelsColor: "#00bcd4",
  priceLevelsSize: "Small",
  background: false,
  backgroundColor: "rgba(0,188,212,0.05)",
  rows: 25,
  profileWidth: 13,
  profileTextSize: "Auto",
  horizontalOffset: 13
};
var RP_GROUP = "Profile Generic Settings";
var VP_GROUP = "Profile Presentation Settings";
var OTH_GROUP = "Other Presentation Settings";
var OT_GROUP = "Other Profile Settings";
var HM_SOURCE_PROFILE = "Volume/Money Flow Profile";
var inputConfig = [
  { id: "lookback", type: "int", title: "\u2003\u2003Lookback Length / Fixed Range", defval: 200, min: 10, max: 1500, step: 10, group: RP_GROUP },
  { id: "profileSource", type: "string", title: "\u2003\u2003Profile Source", defval: "Volume", options: ["Volume", "Money Flow"], group: RP_GROUP },
  {
    id: "showProfile",
    type: "bool",
    title: "Volume/Money Flow Profile",
    defval: true,
    group: VP_GROUP,
    tooltip: "displays total trading activity/money flow (common interest, both buying and selling trading activity/money flow) over a specified time period at specific price levels\n\n - high traded node rows : high trading activity/money flow price levels - usually represents consolidation levels (value areas)\n - average traded node rows : average trading activity/money flow price levels\n - low traded node rows : low trading activity/money flow price levels - usually represents supply & demand levels or liquidity levels\n\nrow lengths, indicates the amount of the traded activity/money flow at specific price levels"
  },
  { id: "highNodesColor", type: "color", title: "\u2003\u2003High Traded Nodes", defval: "rgba(255,235,59,0.5)", inline: "VP1", group: VP_GROUP },
  {
    id: "highNodesThreshold",
    type: "int",
    title: "Threshold %",
    defval: 53,
    min: 50,
    max: 99,
    step: 1,
    inline: "VP1",
    group: VP_GROUP,
    tooltip: "option range [50-99]"
  },
  { id: "averageNodesColor", type: "color", title: "\u2003\u2003Average Traded Nodes", defval: "rgba(41,98,255,0.5)", group: VP_GROUP },
  { id: "lowNodesColor", type: "color", title: "\u2003\u2003Low Traded Nodes", defval: "rgba(242,54,69,0.5)", inline: "VP2", group: VP_GROUP },
  {
    id: "lowNodesThreshold",
    type: "int",
    title: "Threshold %",
    defval: 37,
    min: 10,
    max: 40,
    step: 1,
    inline: "VP2",
    group: VP_GROUP,
    tooltip: "option range [10-40]"
  },
  {
    id: "showSentiment",
    type: "bool",
    title: "Sentiment Profile",
    defval: true,
    group: VP_GROUP,
    tooltip: "displays the sentiment, the dominat party over a specified time period at the specific price levels\n\n - bullish node rows : buying trading activity/money flow is higher\n - barish node rows : selling trading activity/money flow is higher\n\nrow lengths, indicates the strength of the buyers/sellers at the specific price levels"
  },
  {
    id: "polarityMethod",
    type: "string",
    title: "\u2003\u2003Sentiment Polarity Method",
    defval: "Bar Polarity",
    options: ["Bar Polarity", "Bar Buying/Selling Pressure"],
    group: VP_GROUP,
    tooltip: "conditions used to calculate the up/down volume/money flow\n\n* bar polarity\n   up => if close > open\n   down => if close <= open\n\n* bar buying/selling pressure\n   up => if (close - low) > (high - close)\n   down => if (close - low) <= (high - close)"
  },
  { id: "bullishNodesColor", type: "color", title: "\u2003\u2003Bullish Nodes", defval: "rgba(38,166,154,0.5)", inline: "SP", group: VP_GROUP },
  { id: "bearishNodesColor", type: "color", title: "Bearish Nodes", defval: "rgba(239,83,80,0.5)", inline: "SP", group: VP_GROUP },
  {
    id: "showHeatmap",
    type: "bool",
    title: "Profile Heatmap",
    defval: false,
    group: VP_GROUP,
    tooltip: "tip : higher number of rows results with a better visuals"
  },
  {
    id: "heatmapSource",
    type: "string",
    title: "\u2003\u2003Heatmap Source",
    defval: HM_SOURCE_PROFILE,
    options: [HM_SOURCE_PROFILE, "Sentiment Profile"],
    group: VP_GROUP
  },
  { id: "heatmapTransparency", type: "int", title: "\u2003\u2003Heatmap Transparency", defval: 73, min: 0, max: 100, group: VP_GROUP },
  {
    id: "levelOfSignificance",
    type: "string",
    title: "\u2003\u2003Level of Significance",
    defval: "Last(Zone)",
    options: ["Developing", "Last(Line)", "Last(Zone)", "None"],
    inline: "PoC",
    group: OTH_GROUP,
    tooltip: "displays the price level of the highest traded activity/money flow or the changes of the price levels with the highest traded activity/money flow"
  },
  { id: "consolidationZones", type: "bool", title: "Consolidation Zones", defval: false, group: OTH_GROUP },
  { id: "consolidationThreshold", type: "int", title: "\u2003\u2003Consolidation Threshold %", defval: 25, min: 0, max: 100, inline: "va", group: OTH_GROUP },
  { id: "consolidationColor", type: "color", title: "", defval: "rgba(41,98,255,0.27)", inline: "va", group: OTH_GROUP },
  {
    id: "highestSentimentZone",
    type: "bool",
    title: "Highest Sentiment Zone",
    defval: false,
    inline: "spP",
    group: OTH_GROUP,
    tooltip: "displays the price zone of the highest bullish or bearish sentiment zone"
  },
  { id: "priceLevels", type: "bool", title: "Profile Price Levels", defval: false, inline: "BBe", group: OTH_GROUP },
  { id: "priceLevelsColor", type: "color", title: "", defval: "#00bcd4", inline: "BBe", group: OTH_GROUP },
  { id: "priceLevelsSize", type: "string", title: "", defval: "Small", options: ["Tiny", "Small", "Normal"], inline: "BBe", group: OTH_GROUP },
  { id: "background", type: "bool", title: "Profile Range Background Fill", defval: false, inline: "BG", group: OTH_GROUP },
  { id: "backgroundColor", type: "color", title: "", defval: "rgba(0,188,212,0.05)", inline: "BG", group: OTH_GROUP },
  {
    id: "rows",
    type: "int",
    title: "\u2003\u2003Number of Rows",
    defval: 25,
    min: 10,
    max: 100,
    step: 5,
    group: OT_GROUP,
    tooltip: "option range [10-100]"
  },
  {
    id: "profileWidth",
    type: "int",
    title: "\u2003\u2003Profile Width %",
    defval: 13,
    min: 10,
    max: 50,
    group: OT_GROUP,
    tooltip: "option range [10-50]"
  },
  { id: "profileTextSize", type: "string", title: "\u2003\u2003Profile Text Size", defval: "Auto", options: ["Auto", "Tiny", "Small"], group: OT_GROUP },
  {
    id: "horizontalOffset",
    type: "int",
    title: "\u2003\u2003Profile Horizontal Offset",
    defval: 13,
    group: OT_GROUP,
    tooltip: "option allows negative numbers as well, in case of a use the profiles will overlap with the price chart"
  }
];
var plotConfig = [];
var metadata = {
  title: "Money Flow Profile [LuxAlgo]",
  shortTitle: "LuxAlgo - Money Flow Profile",
  overlay: true
};
var MAX_BOXES = 500;
var SIZES = { Tiny: "tiny", Small: "small", Normal: "normal", Auto: "auto" };
function lastBarDrawings(bars, inputs, chart) {
  const MINTICK = mintickOf(chart);
  const CURRENCY = currencyOf(chart);
  const CHART_FG = foregroundColorOf(chart);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const boxes = [];
  const labels = [];
  const polylines = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    labels,
    polylines
  });
  if (n === 0)
    return result();
  const rpLN = last > cfg.lookback ? cfg.lookback - 1 : last;
  const rpNR = cfg.rows;
  const rpW = cfg.profileWidth / 100;
  const vpHO = cfg.horizontalOffset;
  const vpHVT = cfg.highNodesThreshold / 100;
  const vpLVT = cfg.lowNodesThreshold / 100;
  const vaTH = cfg.consolidationThreshold / 100;
  const hmTR = cfg.heatmapTransparency;
  const moneyFlow = cfg.profileSource === "Money Flow";
  const vpSH = cfg.showProfile;
  const spSH = cfg.showSentiment;
  const rpPC = cfg.levelOfSignificance;
  const vpS = SIZES[cfg.profileTextSize];
  const nzV = (i) => bars[i].volume || 0;
  const bull = (i) => {
    const b = bars[i];
    return cfg.polarityMethod === "Bar Polarity" ? compare.gt(b.close, b.open) : compare.gt(b.close - b.low, b.high - b.close);
  };
  let pLST = NaN;
  let pHST = NaN;
  for (let i = last - rpLN; i <= last; i++) {
    pLST = i === last - rpLN ? bars[i].low : Math.min(bars[i].low, pLST);
    pHST = i === last - rpLN ? bars[i].high : Math.max(bars[i].high, pHST);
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
  const pocPrice = () => pLST + (array.indexof(rpVST, array.max(rpVST)) + 0.5) * pSTP;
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
        const amount = moneyFlow ? volume * vPOR * (pLST + (l + 0.5) * pSTP) : volume * vPOR;
        rpVST[row(l)] += amount;
        if (bull(last - bI) && spSH)
          rpVSB[row(l)] += amount;
      }
      l += 1;
    }
    if (rpPC === "Developing")
      pocPoints.push({ x: last - bI, y: pocPrice() });
  }
  const time = (x) => barTime(bars, Math.trunc(x), interval);
  const addPolyline = (points, lineColor, lineStyle, lineWidth) => {
    polylines.push({
      points: points.map((p) => ({ time: time(p.x), price: p.y })),
      curved: false,
      closed: false,
      lineColor,
      lineStyle,
      lineWidth
    });
  };
  if (rpPC === "Developing")
    addPolyline(pocPoints, cfg.highNodesColor, "solid", 2);
  if (rpPC === "Last(Zone)" || rpPC === "Last(Line)") {
    pocPoints.push({ x: last - rpLN, y: pocPrice() }, { x: last, y: pocPrice() });
    addPolyline(pocPoints, cfg.highNodesColor, rpPC === "Last(Line)" ? "solid" : "dotted", rpPC === "Last(Line)" ? 2 : 1);
  }
  const dRP = [];
  const fmtTick = (v) => str.tostring(v, "mintick", MINTICK);
  const fmtVolume = (v) => str.tostring(v, "volume");
  const fmtPct = (v) => str.tostring(v, "#.##");
  const third = Math.trunc(rpLN * rpW / 3);
  for (let l = 0; l < rpNR; l++) {
    const bbp = 2 * rpVSB[l] - rpVST[l];
    rpVSD[l] += bbp * (compare.gt(bbp, 0) ? 1 : -1);
    if (vpSH || spSH) {
      const sBI = last + (spSH ? rpLN * rpW : 7) + third;
      dRP.push({
        left: sBI - 1 + vpHO,
        top: pLST + (l + 0.1) * pSTP,
        right: sBI - third + 1 + vpHO,
        bottom: pLST + (l + 0.9) * pSTP,
        border: "#2962ff80",
        bg: "#2962ff10",
        text: fmtTick(pLST + (l + 0.5) * pSTP)
      });
    }
  }
  if (cfg.background) {
    dRP.push({ left: last - rpLN, top: pLST, right: last, bottom: pHST, border: cfg.backgroundColor, bg: cfg.backgroundColor });
  }
  const total = array.sum(rpVST);
  if (cfg.priceLevels) {
    const totalText = "Total " + (cfg.profileSource === "Volume" ? "Volume : " : "Money Flow (" + CURRENCY + ") : ") + fmtVolume(total) + "\nNumber of bars : " + str.tostring(rpLN + 1);
    const size = SIZES[cfg.priceLevelsSize];
    labels.push({
      time: time(last),
      price: pHST,
      text: fmtTick(pHST),
      color: "transparent",
      style: "label_down",
      textColor: cfg.priceLevelsColor,
      size,
      textAlign: "left",
      tooltip: "Profile High - " + fmtTick(pHST) + "\n %" + fmtPct((pHST - pLST) / pLST * 100) + " higher than the Profile Low\n\n" + totalText
    });
    labels.push({
      time: time(last),
      price: pLST,
      text: fmtTick(pLST),
      color: "transparent",
      style: "label_up",
      textColor: cfg.priceLevelsColor,
      size,
      textAlign: "left",
      tooltip: "Profile Low - " + fmtTick(pLST) + "\n %" + fmtPct((pHST - pLST) / pHST * 100) + " lower than the Profile High\n\n" + totalText
    });
  }
  const vtMX = array.max(rpVST);
  const vdMX = array.max(rpVSD);
  const heatAlpha = Math.trunc(hmTR / 4);
  for (let l = 0; l < rpNR; l++) {
    if (dRP.length >= MAX_BOXES)
      continue;
    const vtLV = rpVST[l];
    const LpM = vtLV / vtMX;
    const DpM = rpVSD[l] / vdMX;
    const rowLow = pLST + (l + 0) * pSTP;
    const rowHigh = pLST + (l + 1) * pSTP;
    const llC = String(compare.gt(LpM, vpHVT) ? color.from_gradient(LpM, vpHVT, 1, cfg.averageNodesColor, cfg.highNodesColor) : color.from_gradient(LpM, 0, vpLVT, cfg.lowNodesColor, cfg.averageNodesColor));
    const bbp = 2 * rpVSB[l] - vtLV;
    const side = compare.gt(bbp, 0) ? cfg.bullishNodesColor : cfg.bearishNodesColor;
    const lsC = String(color.from_gradient(DpM, 0, 0.7, color.new(side, 70 + heatAlpha), color.new(side, 30 + heatAlpha)));
    if (rpPC === "Last(Zone)" && compare.eq(LpM, 1)) {
      const poc = array.indexof(rpVST, vtMX);
      dRP.push({
        left: last - rpLN,
        top: pLST + (poc + 0) * pSTP,
        right: last,
        bottom: pLST + (poc + 1) * pSTP,
        border: cfg.highNodesColor,
        bg: String(color.new(cfg.highNodesColor, 73))
      });
    }
    if (cfg.consolidationZones && compare.gt(LpM, vaTH) && compare.lt(LpM, 1)) {
      dRP.push({ left: last - rpLN, top: rowLow, right: last, bottom: rowHigh, border: "transparent", bg: cfg.consolidationColor });
    }
    if (cfg.consolidationZones && rpPC !== "Last(Zone)" && compare.eq(LpM, 1)) {
      dRP.push({ left: last - rpLN, top: rowLow, right: last, bottom: rowHigh, border: "transparent", bg: cfg.consolidationColor });
    }
    if (cfg.highestSentimentZone && compare.eq(DpM, 1)) {
      const top = array.indexof(rpVSD, vdMX);
      addPolyline([{ x: last - rpLN, y: pLST + (top + 0.5) * pSTP }, { x: last, y: pLST + (top + 0.5) * pSTP }], lsC, "dotted", 1);
      dRP.push({
        left: last - rpLN,
        top: pLST + (top + 0) * pSTP,
        right: last,
        bottom: pLST + (top + 1) * pSTP,
        border: lsC,
        bg: String(color.new(lsC, 73))
      });
    }
    if (vpSH) {
      const sBI = last + (spSH ? rpLN * rpW : 7) + third;
      const eBI = sBI + Math.trunc(LpM * rpLN * rpW);
      dRP.push({
        left: sBI + vpHO,
        top: pLST + (l + 0.1) * pSTP,
        right: eBI + vpHO,
        bottom: pLST + (l + 0.9) * pSTP,
        border: llC,
        bg: llC,
        text: fmtVolume(moneyFlow ? vtLV : vtLV * (pLST + (l + 0.5) * pSTP)) + " " + CURRENCY + " (" + fmtPct(Math.abs(vtLV / total * 100)) + "%)",
        halign: "left"
      });
    }
    if (spSH) {
      const sBI = last + rpLN * rpW;
      const eBI = sBI - Math.trunc(DpM * rpLN * rpW);
      dRP.push({
        left: sBI + vpHO,
        top: pLST + (l + 0.1) * pSTP,
        right: eBI + vpHO,
        bottom: pLST + (l + 0.9) * pSTP,
        border: lsC,
        bg: lsC,
        text: fmtVolume(bbp) + (moneyFlow ? " " + CURRENCY : "") + " (" + fmtPct(Math.abs(bbp / vtLV * 100)) + "%)",
        halign: "right"
      });
    }
    if (cfg.showHeatmap) {
      const c = cfg.heatmapSource === HM_SOURCE_PROFILE ? String(color.new(llC, hmTR)) : lsC;
      dRP.push({ left: last - rpLN, top: rowLow, right: last, bottom: rowHigh, border: c, bg: c });
    }
  }
  for (const b of dRP) {
    boxes.push({
      time1: time(b.left),
      price1: b.top,
      time2: time(b.right),
      price2: b.bottom,
      borderColor: b.border,
      bgColor: b.bg,
      ...b.text !== void 0 ? { text: b.text, textColor: CHART_FG, textSize: vpS } : {},
      ...b.halign ? { textHAlign: b.halign } : {}
    });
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
var MoneyFlowProfile = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MoneyFlowProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
