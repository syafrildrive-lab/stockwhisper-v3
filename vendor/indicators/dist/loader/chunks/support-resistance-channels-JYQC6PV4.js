import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/support-resistance-channels.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  prd: 10,
  ppsrc: "High/Low",
  channelW: 5,
  minStrength: 1,
  maxNumSR: 6,
  loopback: 290,
  resCol: "#F2364540",
  supCol: "#00E67640",
  inchCol: "#787B8640",
  showPP: false,
  showSRBroken: false,
  showMA1: false,
  ma1Len: 50,
  ma1Type: "SMA",
  showMA2: false,
  ma2Len: 200,
  ma2Type: "SMA"
};
var inputConfig = [
  { id: "prd", type: "int", title: "Pivot Period", defval: 10, min: 4, max: 30 },
  { id: "ppsrc", type: "string", title: "Source", defval: "High/Low", options: ["High/Low", "Close/Open"] },
  { id: "channelW", type: "int", title: "Maximum Channel Width %", defval: 5, min: 1, max: 8 },
  { id: "minStrength", type: "int", title: "Minimum Strength", defval: 1, min: 1 },
  { id: "maxNumSR", type: "int", title: "Maximum Number of S/R", defval: 6, min: 1, max: 10 },
  { id: "loopback", type: "int", title: "Loopback Period", defval: 290, min: 100, max: 400 },
  { id: "resCol", type: "color", title: "Resistance Color", defval: "#F2364540" },
  { id: "supCol", type: "color", title: "Support Color", defval: "#00E67640" },
  { id: "inchCol", type: "color", title: "Color When Price in Channel", defval: "#787B8640" },
  { id: "showPP", type: "bool", title: "Show Pivot Points", defval: false },
  { id: "showSRBroken", type: "bool", title: "Show Broken Support/Resistance", defval: false },
  { id: "showMA1", type: "bool", title: "MA 1", defval: false },
  { id: "ma1Len", type: "int", title: "MA 1 Length", defval: 50 },
  { id: "ma1Type", type: "string", title: "MA 1 Type", defval: "SMA", options: ["SMA", "EMA"] },
  { id: "showMA2", type: "bool", title: "MA 2", defval: false },
  { id: "ma2Len", type: "int", title: "MA 2 Length", defval: 200 },
  { id: "ma2Type", type: "string", title: "MA 2 Type", defval: "SMA", options: ["SMA", "EMA"] }
];
var plotConfig = [
  { id: "plot0", title: "MA 1", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "MA 2", color: "#F23645", lineWidth: 1 }
];
var metadata = {
  title: "Support Resistance Channels",
  shortTitle: "SRchannel",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const {
    prd,
    ppsrc,
    channelW,
    minStrength,
    maxNumSR,
    loopback,
    resCol,
    supCol,
    inchCol,
    showPP,
    showSRBroken,
    showMA1,
    ma1Len,
    ma1Type,
    showMA2,
    ma2Len,
    ma2Type
  } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const maxnumsr = maxNumSR - 1;
  const lastSR = Math.min(9, maxnumsr);
  const closeSeries = new Series(bars, (b) => b.close);
  const maPlot = (show, len, type) => {
    const arr = show ? (type === "SMA" ? ta.sma(closeSeries, len) : ta.ema(closeSeries, len)).toArray() : [];
    return bars.map((b, i) => ({ time: b.time, value: show ? arr[i] ?? NaN : NaN }));
  };
  const src1Series = ppsrc === "High/Low" ? new Series(bars, (b) => b.high) : new Series(bars, (_b) => Math.max(_b.close, _b.open));
  const src2Series = ppsrc === "High/Low" ? new Series(bars, (b) => b.low) : new Series(bars, (_b) => Math.min(_b.close, _b.open));
  const phArr = ta.pivothigh(src1Series, prd, prd).toArray();
  const plArr = ta.pivotlow(src2Series, prd, prd).toArray();
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const highestArr = ta.highest(highSeries, 300).toArray();
  const lowestArr = ta.lowest(lowSeries, 300).toArray();
  const pivotVals = [];
  const pivotLocs = [];
  const srLevels = new Array(20).fill(0);
  const boxes = [];
  const markers = [];
  const resistanceFlags = [];
  const supportFlags = [];
  for (let i = 0; i < n; i++) {
    const ph = phArr[i];
    const pl = plArr[i];
    const isPh = ph != null && !isNaN(ph) && ph !== 0;
    const isPl = pl != null && !isNaN(pl) && pl !== 0;
    if (showPP && i - prd >= 0) {
      if (isPh)
        markers.push({ time: bars[i - prd].time, position: "aboveBar", shape: "labelDown", color: "transparent", text: "H", textColor: "#F23645" });
      if (isPl)
        markers.push({ time: bars[i - prd].time, position: "belowBar", shape: "labelUp", color: "transparent", text: "L", textColor: "#00E676" });
    }
    if (isPh || isPl) {
      pivotVals.unshift(isPh ? ph : pl);
      pivotLocs.unshift(i);
      while (pivotVals.length > 0) {
        const lastIdx = pivotVals.length - 1;
        if (i - pivotLocs[lastIdx] > loopback) {
          pivotVals.pop();
          pivotLocs.pop();
        } else {
          break;
        }
      }
      const prdhighest = highestArr[i] ?? NaN;
      const prdlowest = lowestArr[i] ?? NaN;
      const cwidth = (prdhighest - prdlowest) * channelW / 100;
      const supres = [];
      for (let x = 0; x < pivotVals.length; x++) {
        let lo = pivotVals[x];
        let hi = lo;
        let numpp = 0;
        for (let y = 0; y < pivotVals.length; y++) {
          const cpp = pivotVals[y];
          const wdth = cpp <= hi ? hi - cpp : cpp - lo;
          if (wdth <= cwidth) {
            if (cpp <= hi) {
              lo = Math.min(lo, cpp);
            } else {
              hi = Math.max(hi, cpp);
            }
            numpp += 20;
          }
        }
        supres.push(numpp, hi, lo);
      }
      for (let x = 0; x < pivotVals.length; x++) {
        const h = supres[x * 3 + 1];
        const l = supres[x * 3 + 2];
        let s = 0;
        for (let y = 0; y <= Math.min(i, loopback); y++) {
          const barIdx = i - y;
          if (bars[barIdx].high <= h && bars[barIdx].high >= l || bars[barIdx].low <= h && bars[barIdx].low >= l) {
            s++;
          }
        }
        supres[x * 3] += s;
      }
      srLevels.fill(0);
      const stren = new Array(10).fill(0);
      let src = 0;
      for (let x = 0; x < pivotVals.length; x++) {
        let stv = -1;
        let stl = -1;
        for (let y = 0; y < pivotVals.length; y++) {
          if (supres[y * 3] > stv && supres[y * 3] >= minStrength * 20) {
            stv = supres[y * 3];
            stl = y;
          }
        }
        if (stl >= 0) {
          const hh = supres[stl * 3 + 1];
          const ll = supres[stl * 3 + 2];
          srLevels[src * 2] = hh;
          srLevels[src * 2 + 1] = ll;
          stren[src] = supres[stl * 3];
          for (let y = 0; y < pivotVals.length; y++) {
            if (supres[y * 3 + 1] <= hh && supres[y * 3 + 1] >= ll || supres[y * 3 + 2] <= hh && supres[y * 3 + 2] >= ll) {
              supres[y * 3] = -1;
            }
          }
          src++;
          if (src >= 10)
            break;
        }
      }
      for (let x = 0; x <= 8; x++) {
        for (let y = x + 1; y <= 9; y++) {
          if (stren[y] > stren[x]) {
            stren[y] = stren[x];
            const tmpHi = srLevels[y * 2];
            srLevels[y * 2] = srLevels[x * 2];
            srLevels[x * 2] = tmpHi;
            const tmpLo = srLevels[y * 2 + 1];
            srLevels[y * 2 + 1] = srLevels[x * 2 + 1];
            srLevels[x * 2 + 1] = tmpLo;
          }
        }
      }
    }
    const close = bars[i].close;
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    let notInChannel = true;
    for (let x = 0; x <= lastSR; x++) {
      if (close <= srLevels[x * 2] && close >= srLevels[x * 2 + 1]) {
        notInChannel = false;
      }
    }
    let resistanceBroken = false;
    let supportBroken = false;
    if (notInChannel) {
      for (let x = 0; x <= lastSR; x++) {
        if (prevClose <= srLevels[x * 2] && close > srLevels[x * 2]) {
          resistanceBroken = true;
        }
        if (prevClose >= srLevels[x * 2 + 1] && close < srLevels[x * 2 + 1]) {
          supportBroken = true;
        }
      }
    }
    resistanceFlags.push(resistanceBroken);
    supportFlags.push(supportBroken);
    if (showSRBroken && resistanceBroken) {
      markers.push({ time: bars[i].time, position: "belowBar", shape: "triangleUp", color: "#00E676", size: "tiny" });
    }
    if (showSRBroken && supportBroken) {
      markers.push({ time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: "#F23645", size: "tiny" });
    }
  }
  if (n > 0) {
    const lastClose = bars[n - 1].close;
    for (let x = 0; x <= lastSR; x++) {
      const hi = srLevels[x * 2];
      const lo = srLevels[x * 2 + 1];
      if (hi === 0)
        continue;
      const col = hi > lastClose && lo > lastClose ? resCol : hi < lastClose && lo < lastClose ? supCol : inchCol;
      boxes.push({
        time1: bars[n - 1].time,
        price1: hi,
        time2: barTime(bars, n),
        price2: lo,
        bgColor: col,
        borderColor: col,
        borderWidth: 1,
        extend: "both"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": maPlot(showMA1, ma1Len, ma1Type), "plot1": maPlot(showMA2, ma2Len, ma2Type) },
    boxes,
    markers,
    // alertcondition(resistancebroken, 'Resistance Broken') / alertcondition(supportbroken, 'Support Broken')
    alerts: alertStates(alertConditions, bars, [resistanceFlags, supportFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Resistance Broken", message: "Resistance Broken" },
  { id: "alert1", title: "Support Broken", message: "Support Broken" }
];
var SupportResistanceChannels = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SupportResistanceChannels,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
