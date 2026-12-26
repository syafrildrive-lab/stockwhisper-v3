import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/dynamic-structure-indicator.ts
import { ta, color } from "oakscriptjs";
var defaultInputs = {
  atrMovement: 1,
  lookback: 25,
  maxZoneSize: 2.5,
  newStructureReset: 25,
  drawPreviousStructure: true
};
var inputConfig = [
  { id: "atrMovement", type: "float", title: "ATR Movement", defval: 1, min: 0.1, step: 0.1 },
  { id: "lookback", type: "int", title: "Lookback", defval: 25, min: 1 },
  { id: "maxZoneSize", type: "float", title: "Max Zone Size (ATR)", defval: 2.5, min: 0.1, step: 0.1 },
  { id: "newStructureReset", type: "int", title: "New Structure Reset", defval: 25, min: 1 },
  { id: "drawPreviousStructure", type: "bool", title: "Draw Previous Structure", defval: true }
];
var GREEN = color.green;
var RED = color.red;
var plotConfig = [
  { id: "r1", title: "R1", color: RED, lineWidth: 1, style: "linebr" },
  { id: "r2", title: "R2", color: RED, lineWidth: 1, style: "linebr" },
  { id: "s1", title: "S1", color: GREEN, lineWidth: 1, style: "linebr" },
  { id: "s2", title: "S2", color: GREEN, lineWidth: 1, style: "linebr" },
  { id: "ps1", title: "PS1", color: RED, lineWidth: 1, style: "linebr" },
  { id: "ps2", title: "PS2", color: RED, lineWidth: 1, style: "linebr" },
  { id: "pr1", title: "PR1", color: GREEN, lineWidth: 1, style: "linebr" },
  { id: "pr2", title: "PR2", color: GREEN, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Dynamic Structure Indicator",
  shortTitle: "DSI",
  overlay: true
};
function originalLevels(bars, cfg, atr, lastBarOpen) {
  const n = bars.length;
  const out = { res1: [], res2: [], sup1: [], sup2: [], prevRes1: [], prevRes2: [], prevSup1: [], prevSup2: [] };
  const hb = bars.map((b) => b.open > b.close ? b.open : b.close);
  const lb = bars.map((b) => b.open > b.close ? b.close : b.open);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  let r1v = 0, r2v = 0, s1v = 0, s2v = 0;
  let lookRes = true, lookSup = true;
  let prevRes1 = 0, prevRes2 = 0, prevSup1 = 0, prevSup2 = 0;
  let atrSaved = 0, potR1 = 0, potR2 = 0, potS1 = 0, potS2 = 0;
  let supCount = 0, resCount = 0;
  for (let i = 0; i < n; i++) {
    const { high, low, close } = bars[i];
    const confirmed = !(lastBarOpen && i === n - 1);
    let hh = NaN, ll = NaN;
    if (i >= cfg.lookback - 1) {
      hh = -Infinity;
      ll = Infinity;
      for (let j = i - cfg.lookback + 1; j <= i; j++) {
        hh = Math.max(hh, bars[j].high);
        ll = Math.min(ll, bars[j].low);
      }
    }
    const high1 = i > 0 ? bars[i - 1].high : NaN;
    const low1 = i > 0 ? bars[i - 1].low : NaN;
    if (high1 === hh && high < high1 && lookRes) {
      const r1 = high1;
      const r2 = at(hb, i - 2) > at(hb, i - 1) ? at(hb, i - 2) : hb[i] > at(hb, i - 1) ? hb[i] : at(hb, i - 1);
      if ((r1 - r2) / atr[i] <= cfg.maxZoneSize) {
        lookRes = false;
        potR1 = r1;
        potR2 = r2;
        atrSaved = atr[i];
      }
    }
    if (low1 === ll && low > low1 && lookSup) {
      const s1 = low1;
      const s2 = at(lb, i - 2) < at(lb, i - 1) ? at(lb, i - 2) : lb[i] < at(lb, i - 1) ? lb[i] : at(lb, i - 1);
      if ((s2 - s1) / atr[i] <= cfg.maxZoneSize) {
        lookSup = false;
        potS1 = s1;
        potS2 = s2;
        atrSaved = atr[i];
      }
    }
    if (close > potR1 && confirmed) {
      potR1 = NaN;
      potR2 = NaN;
    }
    if (close < potS1 && confirmed) {
      potS1 = NaN;
      potS2 = NaN;
    }
    if (potR1 - low >= atrSaved * cfg.atrMovement) {
      prevRes1 = isNaN(prevRes1) ? potR1 : prevRes1;
      prevRes2 = isNaN(prevRes2) ? potR2 : prevRes2;
      r1v = potR1;
      r2v = potR2;
      potR1 = NaN;
      potR2 = NaN;
    }
    if (high - potS1 >= atrSaved * cfg.atrMovement) {
      prevSup1 = isNaN(prevSup1) ? potS1 : prevSup1;
      prevSup2 = isNaN(prevSup2) ? potS2 : prevSup2;
      s1v = potS1;
      s2v = potS2;
      potS1 = NaN;
      potS2 = NaN;
    }
    if (close >= r1v && confirmed) {
      lookRes = true;
      lookSup = true;
      resCount++;
    }
    if (close <= s1v && confirmed) {
      lookSup = true;
      lookRes = true;
      supCount++;
    }
    if (close > r1v && isNaN(prevRes1) && confirmed || prevRes1 === 0 || supCount >= cfg.newStructureReset) {
      prevRes1 = r1v;
      prevRes2 = r2v;
      supCount = 0;
    }
    if (close < s1v && isNaN(prevSup1) && confirmed || prevSup1 === 0 || resCount >= cfg.newStructureReset) {
      prevSup1 = s1v;
      prevSup2 = s2v;
      resCount = 0;
    }
    if (close < prevRes2 && confirmed) {
      prevRes1 = NaN;
      prevRes2 = NaN;
    }
    if (close > prevSup2 && confirmed) {
      prevSup1 = NaN;
      prevSup2 = NaN;
    }
    out.res1.push(r1v);
    out.res2.push(r2v);
    out.sup1.push(s1v);
    out.sup2.push(s2v);
    out.prevRes1.push(prevRes1);
    out.prevRes2.push(prevRes2);
    out.prevSup1.push(prevSup1);
    out.prevSup2.push(prevSup2);
  }
  return out;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atrNum = ta.atr(bars, 14).toArray().map((v) => v ?? NaN);
  const lv = originalLevels(bars, cfg, atrNum, !lastBarConfirmedOf(chart));
  const { res1, res2, sup1, sup2, prevRes1, prevRes2, prevSup1, prevSup2 } = lv;
  const same = (a, i) => i > 0 && a[i] === a[i - 1];
  const differs = (a, b) => !isNaN(a) && !isNaN(b) && a !== b;
  const point = (i, value, c) => ({ time: bars[i].time, value, color: c });
  const plots = {
    r1: [],
    r2: [],
    s1: [],
    s2: [],
    ps1: [],
    ps2: [],
    pr1: [],
    pr2: []
  };
  const resFill = [];
  const supFill = [];
  const prevSupFill = [];
  const prevResFill = [];
  const red50 = String(color.new(RED, 50));
  const green50 = String(color.new(GREEN, 50));
  const red10 = String(color.new(RED, 10));
  const green10 = String(color.new(GREEN, 10));
  for (let i = 0; i < n; i++) {
    const c = bars[i].close;
    const rOn = same(res1, i);
    const rColor = c >= res1[i] ? GREEN : RED;
    plots.r1.push(point(i, rOn ? res1[i] : NaN, rColor));
    plots.r2.push(point(i, rOn ? res2[i] : NaN, rColor));
    resFill.push(c > res1[i] ? GREEN : red50);
    const sOn = same(sup1, i);
    const sColor = c < sup1[i] ? RED : GREEN;
    plots.s1.push(point(i, sOn ? sup1[i] : NaN, sColor));
    plots.s2.push(point(i, sOn ? sup2[i] : NaN, sColor));
    supFill.push(c < sup1[i] ? RED : green50);
    const psOn = cfg.drawPreviousStructure && same(prevSup1, i) && differs(prevSup1[i], sup1[i]);
    plots.ps1.push(point(i, psOn ? prevSup1[i] : NaN, RED));
    plots.ps2.push(point(i, psOn ? prevSup2[i] : NaN, RED));
    prevSupFill.push(red10);
    const prOn = cfg.drawPreviousStructure && same(prevRes1, i) && differs(prevRes1[i], res1[i]);
    plots.pr1.push(point(i, prOn ? prevRes1[i] : NaN, GREEN));
    plots.pr2.push(point(i, prOn ? prevRes2[i] : NaN, GREEN));
    prevResFill.push(green10);
  }
  const al = {
    resAlert: bars.map((b, i) => b.high >= res2[i]),
    supAlert: bars.map((b, i) => b.low <= sup2[i]),
    resBo: bars.map((b, i) => b.close >= res1[i]),
    supBo: bars.map((b, i) => b.close <= sup1[i])
  };
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills: [
      { plot1: "r1", plot2: "r2", options: { color: GREEN }, colors: resFill },
      { plot1: "s1", plot2: "s2", options: { color: RED }, colors: supFill },
      { plot1: "ps1", plot2: "ps2", options: { color: red10 }, colors: prevSupFill },
      { plot1: "pr1", plot2: "pr2", options: { color: green10 }, colors: prevResFill }
    ],
    alerts: alertStates(alertConditions, bars, [
      bars.map((_, i) => al.resAlert[i] || al.supAlert[i] || al.resBo[i] || al.supBo[i]),
      al.resAlert,
      al.supAlert,
      al.resBo,
      al.supBo
    ])
  };
}
var alertConditions = [
  { id: "alert0", title: "[DSI] Alert!", message: "DSI alert for {{ticker}}" },
  { id: "alert1", title: "[DSI] Resistance Alert", message: "Price has entered current potential resistance zone for {{ticker}}" },
  { id: "alert2", title: "[DSI] Support Alert", message: "Price has entered current potential support zone for {{ticker}}" },
  { id: "alert3", title: "[DSI] Resistance Breakout", message: "Price has broken past potential resistance zone for {{ticker}}" },
  { id: "alert4", title: "[DSI] Support Breakout", message: "Price has broken past potential support zone for {{ticker}}" }
];
var DynamicStructureIndicator = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  DynamicStructureIndicator,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
