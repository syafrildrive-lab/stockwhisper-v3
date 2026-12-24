import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fvg-ifvg-ict-inversion-fair-value-gap-signal.ts
import { taStep, color, barInterval, barTime } from "oakscriptjs";
var defaultInputs = {
  showAllFvg: true,
  showAllIfvg: true,
  validityPeriod: 500,
  themeMode: "Light",
  showBullFvg: true,
  showBearFvg: true,
  bullFvgColor: "rgba(76, 175, 79, 0.4)",
  bearFvgColor: "rgba(255, 82, 82, 0.57)",
  mitigationFvg: "50 % OB",
  showBearIfvg: true,
  showBullIfvg: true,
  bearIfvgColor: "rgba(255, 82, 82, 0.18)",
  bullIfvgColor: "rgba(76, 175, 79, 0.15)",
  mitigationIfvg: "50 % OB",
  fvgFilter: true,
  fvgFilterType: "Very Defensive",
  alertName: "FVG & IFVG Inversion [TradingFinder]",
  alertFvg: "On",
  alertIfvg: "On",
  frequency: "Once Per Bar",
  alertTimezone: "UTC",
  moreInfo: "On"
};
var LEVELS = ["Proximal", "50 % OB", "Distal"];
var inputConfig = [
  { id: "showAllFvg", type: "bool", title: "Show All FVG", defval: true, group: "Global Setting" },
  { id: "showAllIfvg", type: "bool", title: "Show All Inversion FVG", defval: true, group: "Global Setting" },
  {
    id: "validityPeriod",
    type: "int",
    title: "FVG & IFVG Validity Period (Bar)",
    defval: 500,
    min: 10,
    max: 4998,
    group: "Global Setting",
    tooltip: "You can set the validity period of each FVG & IFVG based on the number of candles that have passed since the origin of the Order Block."
  },
  { id: "themeMode", type: "string", title: "Switching Colors Theme Mode", defval: "Light", options: ["Off", "Light", "Dark"] },
  { id: "showBullFvg", type: "bool", title: " Show Bullish FVG", defval: true, group: "FVG", inline: "DFVG" },
  { id: "showBearFvg", type: "bool", title: " Show Bearish FVG", defval: true, group: "FVG", inline: "SFVG" },
  { id: "bullFvgColor", type: "color", title: "", defval: "rgba(76, 175, 79, 0.4)", group: "FVG", inline: "DFVG" },
  { id: "bearFvgColor", type: "color", title: "", defval: "rgba(255, 82, 82, 0.57)", group: "FVG", inline: "SFVG" },
  {
    id: "mitigationFvg",
    type: "string",
    title: "Mitigation Level FVG",
    defval: "50 % OB",
    options: LEVELS,
    group: "FVG",
    tooltip: "Using this entry, you can determine which level the price reacts to in a FVG."
  },
  { id: "showBearIfvg", type: "bool", title: " Show Bearish Inversion FVG", defval: true, group: "Inversion FVG", inline: "IDFVG" },
  { id: "showBullIfvg", type: "bool", title: " Show Bullish Inversion FVG", defval: true, group: "Inversion FVG", inline: "ISFVG" },
  { id: "bearIfvgColor", type: "color", title: "", defval: "rgba(255, 82, 82, 0.18)", group: "Inversion FVG", inline: "IDFVG" },
  { id: "bullIfvgColor", type: "color", title: "", defval: "rgba(76, 175, 79, 0.15)", group: "Inversion FVG", inline: "ISFVG" },
  {
    id: "mitigationIfvg",
    type: "string",
    title: "Mitigation Level IFVG",
    defval: "50 % OB",
    options: LEVELS,
    group: "Inversion FVG",
    tooltip: "Using this entry, you can determine which level the price reacts to in a Inversion FVG."
  },
  { id: "fvgFilter", type: "bool", title: "FVG Filter ............", defval: true, group: "FVG", inline: "FVG Filter" },
  {
    id: "fvgFilterType",
    type: "string",
    title: "",
    defval: "Very Defensive",
    options: ["Very Aggressive", "Aggressive", "Defensive", "Very Defensive"],
    group: "FVG",
    inline: "FVG Filter",
    tooltip: 'If it is "On", this filter will filter "FVGs" based on the width of the Zone.From "Very Aggressive" to "Very Defensive" the width of the "FVG" decreases.'
  },
  { id: "alertName", type: "string", title: "Alerts Name", defval: "FVG & IFVG Inversion [TradingFinder]", group: "Alert" },
  {
    id: "alertFvg",
    type: "string",
    title: "Alert FVG Mitigation",
    defval: "On",
    options: ["On", "Off"],
    group: "Alert",
    tooltip: 'If you turn on the Alert FVG Mitigation,you can receive alerts and notifications after setting the "Alert".'
  },
  {
    id: "alertIfvg",
    type: "string",
    title: "Alert Inversion FVG Mitigation",
    defval: "On",
    options: ["On", "Off"],
    group: "Alert",
    tooltip: 'If you turn on the Alert Inversion FVG Mitigation,you can receive alerts and notifications after setting the "Alert".'
  },
  {
    id: "frequency",
    type: "string",
    title: "Message Frequency",
    defval: "Once Per Bar",
    options: ["All", "Once Per Bar", "Per Bar Close"],
    group: "Alert",
    tooltip: "The triggering frequency. Possible values are: All (all function calls trigger the alert), Once Per Bar (the first function call during the bar triggers the alert),  Per Bar Close (the function call triggers the alert only when it occurs during the last script iteration of the real-time bar, when it closes). The default is alert.freq_once_per_bar.)"
  },
  { id: "alertTimezone", type: "string", title: "Show Alert time by Time Zone", defval: "UTC", group: "Alert" },
  { id: "moreInfo", type: "string", title: "Display More Info", defval: "On", options: ["On", "Off"], group: "Alert" }
];
var plotConfig = [];
var metadata = {
  title: "FVG & IFVG ICT [TradingFinder] Inversion Fair Value Gap Signal",
  shortTitle: "Inversion FVG TFlab",
  overlay: true
};
var MAX_LINES = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var COLOUR_CLASSES = {
  r0g0b0: ["Dark", 7, 7, 7],
  r0g0b1: ["Dark", 2.5, 2.3, 2.1],
  r0g0b2: ["Dark", 2.2, 2.2, 2.2],
  r0g0b3: ["Dark", 3, 2.1, 2.2],
  r0g0b4: ["Dark", 2.5, 2, 1.75],
  r0g0b5: ["Dark", 3.1, 2.1, 1.7],
  r0g0b6: ["Dark", 3.5, 2.2, 1.25],
  r0g0b7: ["Dark", 4, 2.5, 1.5],
  r0g1b0: ["Dark", 5, 5, 8],
  r0g1b1: ["Dark", 3, 1.75, 2.5],
  r0g1b2: ["Dark", 3.5, 1.75, 2.2],
  r0g1b3: ["Dark", 3, 1.8, 1.8],
  r0g1b4: ["Dark", 2.5, 1.5, 1.3],
  r0g1b5: ["Dark", 3, 1.3, 1.3],
  r0g1b6: ["Dark", 3, 1.3, 1.15],
  r0g1b7: ["Dark", 4, 1.3, 1],
  r0g2b0: ["N", 1, 1, 1],
  r0g2b1: ["N", 1, 1, 1],
  r0g2b2: ["N", 1, 1, 1],
  r0g2b3: ["N", 1, 1, 1],
  r0g2b4: ["N", 1, 1, 1],
  r0g2b5: ["N", 1, 1, 1],
  r0g2b6: ["N", 1, 1, 1],
  r0g2b7: ["Dark", 1, 1, 1],
  r1g0b0: ["Dark", 2.5, 3, 4],
  r1g0b1: ["Dark", 3, 3, 3],
  r1g0b2: ["Dark", 2.75, 2.75, 2.75],
  r1g0b3: ["Dark", 2.2, 2.2, 2],
  r1g0b4: ["Dark", 2, 2, 1.5],
  r1g0b5: ["Dark", 2, 2, 1.5],
  r1g0b6: ["Dark", 1.5, 2, 1.2],
  r1g0b7: ["N", 1, 1, 1],
  r1g1b0: ["N", 1, 1, 1],
  r1g1b1: ["N", 1, 1, 1],
  r1g1b2: ["N", 1, 1, 1],
  r1g1b3: ["Dark", 1.5, 1.75, 1.5],
  r1g1b4: ["Dark", 1, 1.35, 1.35],
  r1g1b5: ["N", 1, 1, 1],
  r1g1b6: ["N", 1, 1, 1],
  r1g1b7: ["N", 1, 1, 1],
  r1g2b0: ["N", 1, 1, 1],
  r1g2b1: ["N", 1, 1, 1],
  r1g2b2: ["N", 1, 1, 1],
  r1g2b3: ["N", 1, 1, 1],
  r1g2b4: ["N", 1, 1, 1],
  r1g2b5: ["Light", 0.9, 0.85, 0.85],
  r1g2b6: ["Light", 0.9, 0.85, 0.9],
  r1g2b7: ["Light", 0.9, 0.85, 0.8],
  r2g0b0: ["Dark", 1.45, 1.75, 3],
  r2g0b1: ["Dark", 2, 1.25, 1.25],
  r2g0b2: ["Dark", 1.75, 2, 2],
  r2g0b3: ["Dark", 2, 1.5, 1.75],
  r2g0b4: ["Dark", 1.5, 2, 1.5],
  r2g0b5: ["Dark", 1.25, 1.5, 1.3],
  r2g0b6: ["Dark", 1.3, 2, 1.2],
  r2g0b7: ["Dark", 1.5, 3, 1.2],
  r2g1b0: ["Dark", 1.25, 1.25, 1],
  r2g1b1: ["Dark", 1.75, 1.75, 1.5],
  r2g1b2: ["Dark", 1.5, 1.5, 1],
  r2g1b3: ["Light", 0.33, 0.33, 0.33],
  r2g1b4: ["Light", 0.5, 0.5, 0.65],
  r2g1b5: ["Light", 0.75, 0.75, 0.65],
  r2g1b6: ["Light", 0.5, 0.75, 0.85],
  r2g1b7: ["Light", 0.75, 0.75, 1.15],
  r2g2b0: ["Light", 0.9, 0.8, 0.85],
  r2g2b1: ["Light", 0.8, 0.7, 0.6],
  r2g2b2: ["Light", 0.7, 0.7, 0.6],
  r2g2b3: ["Light", 0.75, 0.75, 0.8],
  r2g2b4: ["Light", 0.8, 0.8, 0.8],
  r2g2b5: ["Light", 0.6, 0.8, 0.7],
  r2g2b6: ["Light", 0.8, 0.8, 0.8],
  r2g2b7: ["Light", 0.6, 0.8, 0.8],
  r3g0b0: ["Dark", 1.3, 1.2, 1.7],
  r3g0b1: ["Dark", 1.3, 1.1, 1.1],
  r3g0b2: ["Dark", 1.3, 1.8, 1.3],
  r3g0b3: ["Dark", 1.4, 1.9, 1.4],
  r3g0b4: ["Dark", 1.3, 1.5, 1.2],
  r3g0b5: ["Dark", 1.25, 1.75, 1.25],
  r3g0b6: ["Dark", 1.3, 1.75, 1.1],
  r3g0b7: ["Dark", 1.75, 2.5, 1.1],
  r3g1b0: ["Dark", 1.75, 1.75, 2.5],
  r3g1b1: ["Dark", 1.55, 1.55, 1.1],
  r3g1b2: ["Dark", 1.75, 1.75, 1.4],
  r3g1b3: ["Dark", 1.75, 1.75, 1.75],
  r3g1b4: ["Dark", 1.3, 1.3, 1.5],
  r3g1b5: ["Dark", 1.3, 1.3, 1.4],
  r3g1b6: ["Dark", 1.5, 1.5, 1.2],
  r3g1b7: ["Dark", 1.2, 1.2, 1],
  r3g2b0: ["Light", 0.95, 0.95, 0.95],
  r3g2b1: ["Light", 0.85, 0.85, 0.85],
  r3g2b2: ["Light", 0.8, 0.8, 0.9],
  r3g2b3: ["Light", 0.7, 0.7, 0.8],
  r3g2b4: ["Light", 0.8, 0.8, 0.65],
  r3g2b5: ["Light", 0.75, 0.8, 0.8],
  r3g2b6: ["Light", 0.65, 0.75, 0.75],
  r3g2b7: ["Light", 0.65, 0.75, 0.75],
  r4g0b0: ["N", 1, 1, 1],
  r4g0b1: ["N", 1, 1, 1],
  r4g0b2: ["N", 1, 1, 1],
  r4g0b3: ["N", 1, 1, 1],
  r4g0b4: ["N", 1, 1, 1],
  r4g0b5: ["N", 1, 1, 1],
  r4g0b6: ["Light", 0.7, 0.6, 0.7],
  r4g0b7: ["Light", 0.7, 0.6, 0.7],
  r4g1b0: ["N", 1, 1, 1],
  r4g1b1: ["N", 1, 1, 1],
  r4g1b2: ["N", 1, 1, 1],
  r4g1b3: ["Light", 0.9, 0.9, 0.9],
  r4g1b4: ["Light", 0.85, 0.85, 0.85],
  r4g1b5: ["Light", 0.65, 0.65, 0.8],
  r4g1b6: ["Light", 0.6, 0.5, 0.7],
  r4g1b7: ["Light", 0.7, 0.4, 0.7],
  r4g2b0: ["N", 1, 1, 1],
  r4g2b1: ["Light", 0.95, 0.95, 0.25],
  r4g2b2: ["Light", 0.8, 0.7, 0.25],
  r4g2b3: ["Light", 0.7, 0.7, 0.5],
  r4g2b4: ["Light", 0.9, 0.8, 0.5],
  r4g2b5: ["Light", 0.9, 0.8, 0.45],
  r4g2b6: ["Light", 0.5, 0.4, 0.4],
  r4g2b7: ["Light", 0.4, 0.35, 0.45]
};
function switchingColorMode(css, mode) {
  const r = color.r(css);
  const g = color.g(css);
  const b = color.b(css);
  const t = color.t(css);
  const rS = b <= 51 ? "r0" : b <= 102 ? "r1" : b <= 153 ? "r2" : b <= 204 ? "r3" : "r4";
  const gS = g <= 85 ? "g0" : g <= 170 ? "g1" : "g2";
  const bS = b <= 32 ? "b0" : b <= 64 ? "b1" : b <= 96 ? "b2" : b <= 128 ? "b3" : b <= 160 ? "b4" : b <= 196 ? "b5" : b <= 224 ? "b6" : "b7";
  let type;
  let rC = 0;
  let gC = 0;
  let bC = 0;
  if (r < 30 && g < 30 && b < 30)
    type = "HardDark";
  else if (r > 220 && g > 220 && b > 220)
    type = "HardLight";
  else
    [type, rC, gC, bC] = COLOUR_CLASSES[rS + gS + bS];
  const clamp = (v) => Math.max(0, Math.min(255, v));
  let rNew = r;
  let gNew = g;
  let bNew = b;
  if (type === "HardDark" && mode === "Dark") {
    rNew = gNew = bNew = 220;
  } else if (type === "HardLight" && mode === "Light") {
    rNew = gNew = bNew = 30;
  } else if (type === "Dark" && mode === "Dark") {
    const up = (v) => clamp(v) >= 250 ? clamp(v) - 10 : clamp(v);
    rNew = up(r * rC);
    gNew = up(g * gC);
    bNew = up(b * bC);
  } else if (type === "Light" && mode === "Light") {
    const down = (v) => clamp(v) < 15 ? clamp(v) + 10 : clamp(v);
    rNew = down(r * rC);
    gNew = down(g * gC);
    bNew = down(b * bC);
  }
  return String(color.rgb(rNew, gNew, bNew, t));
}
var noZone = () => ({ distal: null, proximal: null, mid: null, fill: null });
var newObState = () => ({
  distalPrice: 0,
  proximalPrice: 0,
  check: true,
  zone: noZone(),
  distalPriceBB: 0,
  proximalPriceBB: 0,
  indexBB: 0,
  checkBB: true,
  zoneBB: noZone(),
  prevCheck: null,
  prevCheckBB: null,
  cbbHistory: []
});
function copyFvgVars(v) {
  const c = structuredClone(v);
  c.fills = c.fills.filter((f) => !f.deleted && !f.line1.deleted && !f.line2.deleted);
  return c;
}
var hold = (v, before, now) => {
  if (before) {
    const k = (v.held.get(before) ?? 1) - 1;
    if (k > 0)
      v.held.set(before, k);
    else
      v.held.delete(before);
  }
  v.held.set(now, (v.held.get(now) ?? 0) + 1);
  return now;
};
var newLine = (v, x1, y, x2, css, style) => {
  const lines = v.lines;
  const o = { x1, y, x2, color: css, style, deleted: false };
  lines.push(o);
  if (lines.length > MAX_LINES + 5) {
    for (let k = 0; k < lines.length && lines.length > MAX_LINES; ) {
      if (v.held.has(lines[k]))
        k++;
      else
        lines.splice(k, 1)[0].deleted = true;
    }
  }
  return o;
};
var deleteLine = (v, l) => {
  if (!l || l.deleted)
    return;
  l.deleted = true;
  v.lines.splice(v.lines.indexOf(l), 1);
};
var setX2 = (l, x) => {
  if (l && !l.deleted)
    l.x2 = x;
};
var level = (kind, proximal, distal) => kind === "Proximal" ? proximal : kind === "Distal" ? distal : (proximal + distal) / 2;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const edgeCss = String(color.rgb(0, 0, 0, 45));
  const midCss = String(color.rgb(0, 0, 0));
  const newZone = (v, before, index, distalPrice, proximalPrice, x2, css) => {
    const distal = hold(v, before.distal, newLine(v, index, distalPrice, x2, edgeCss, "dashed"));
    const proximal = hold(v, before.proximal, newLine(v, index, proximalPrice, x2, edgeCss, "dashed"));
    const mid = hold(v, before.mid, newLine(v, index, (proximalPrice + distalPrice) / 2, x2, midCss, "dotted"));
    const fill = { line1: distal, line2: proximal, color: css, deleted: false };
    v.fills.push(fill);
    return { distal, proximal, mid, fill };
  };
  const deleteZone = (v, z) => {
    deleteLine(v, z.distal);
    deleteLine(v, z.proximal);
    deleteLine(v, z.mid);
    if (z.fill)
      z.fill.deleted = true;
  };
  const obDrawing = (v, o, demand, show, showBB, colorZone, colorZoneBB, bar, i, trigger, distal, proximal, index) => {
    const { high, low, close } = bar;
    const zoneBefore = o.zone;
    const zoneBBBefore = o.zoneBB;
    if (trigger) {
      o.distalPrice = distal;
      o.proximalPrice = proximal;
    }
    const ml = level(cfg.mitigationFvg, o.proximalPrice, o.distalPrice);
    const mlBB = level(cfg.mitigationIfvg, o.proximalPriceBB, o.distalPriceBB);
    if (trigger && show)
      o.zone = newZone(v, o.zone, index, o.distalPrice, o.proximalPrice, i, colorZone);
    if (o.check) {
      setX2(o.zone.distal, i + 1);
      setX2(o.zone.proximal, i + 1);
      setX2(o.zone.mid, i + 1);
    }
    if ((demand ? lt(low, ml) : gt(high, ml)) || i - index >= cfg.validityPeriod)
      o.check = false;
    if (trigger)
      o.check = true;
    const cbb = o.prevCheck === true && !o.check;
    if ((cbb || o.cbbHistory.some((x) => x)) && !o.checkBB) {
      if (demand ? lt(close, o.distalPrice) : gt(close, o.distalPrice)) {
        o.indexBB = i;
        o.checkBB = true;
        o.distalPriceBB = o.proximalPrice;
        o.proximalPriceBB = o.distalPrice;
      }
    }
    let triggerBB = false;
    if (o.prevCheckBB === false && o.checkBB && showBB) {
      o.zoneBB = newZone(v, o.zoneBB, o.indexBB, o.distalPriceBB, o.proximalPriceBB, i, colorZoneBB);
      triggerBB = true;
    }
    if (o.prevCheckBB === true && o.checkBB) {
      setX2(o.zoneBB.distal, i + 1);
      setX2(o.zoneBB.proximal, i + 1);
      setX2(o.zoneBB.mid, i + 1);
    }
    if ((demand ? gt(high, mlBB) : lt(low, mlBB)) || i - o.indexBB >= cfg.validityPeriod || o.prevCheck === true && !o.check) {
      o.checkBB = false;
    }
    if (!cfg.showAllFvg && trigger)
      deleteZone(v, zoneBefore);
    if (!cfg.showAllIfvg && triggerBB)
      deleteZone(v, zoneBBBefore);
    o.cbbHistory.unshift(cbb);
    if (o.cbbHistory.length > 8)
      o.cbbHistory.pop();
    o.prevCheck = o.check;
    o.prevCheckBB = o.checkBB;
  };
  const demandColor = switchingColorMode(cfg.bullFvgColor, cfg.themeMode);
  const demandColorBB = switchingColorMode(cfg.bearIfvgColor, cfg.themeMode);
  const supplyColor = switchingColorMode(cfg.bearFvgColor, cfg.themeMode);
  const supplyColorBB = switchingColorMode(cfg.bullIfvgColor, cfg.themeMode);
  const type = cfg.fvgFilterType;
  return {
    init() {
      const atr = taStep.atr(55);
      return {
        atr,
        steps: [atr],
        lists: [],
        series: [],
        vars: {
          lines: [],
          fills: [],
          held: /* @__PURE__ */ new Map(),
          demand: newObState(),
          supply: newObState(),
          ddFvg: 0,
          dpFvg: 0,
          barDFvg: 0,
          sdFvg: 0,
          spFvg: 0,
          barSFvg: 0
        }
      };
    },
    copyVars: copyFvgVars,
    bar(s, i, bars) {
      const v = s.vars;
      const H = (k) => k >= 0 ? bars[k].high : NaN;
      const L = (k) => k >= 0 ? bars[k].low : NaN;
      const O = (k) => k >= 0 ? bars[k].open : NaN;
      const C = (k) => k >= 0 ? bars[k].close : NaN;
      const bar = bars[i];
      const { open, high, low, close } = bar;
      const atr = s.atr.step(high, low, close) ?? NaN;
      const range1 = H(i - 1) - L(i - 1);
      const body1 = C(i - 1) - O(i - 1);
      const body2 = C(i - 2) - O(i - 2);
      const ratio0 = Math.abs((close - open) / (high - low));
      const ratio1 = Math.abs(body1 / range1);
      const ratio2 = Math.abs(body2 / (H(i - 2) - L(i - 2)));
      const condition = (bull) => {
        const gap = bull ? gt(low, H(i - 2)) : lt(high, L(i - 2));
        if (!cfg.fvgFilter)
          return gap;
        const push = bull ? gt(high, H(i - 1)) : gt(L(i - 1), low);
        const both = bull ? gt(body2, 0) && gt(body1, 0) : lt(body2, 0) && lt(body1, 0);
        if (type === "Very Aggressive")
          return gap && push;
        if (type === "Aggressive")
          return gap && ge(range1, 1 * atr) && push;
        if (type === "Defensive")
          return gap && ge(range1, 1.5 * atr) && push && (both || gt(ratio1, 0.7));
        return gap && ge(range1, 1.5 * atr) && push && both && gt(ratio1, 0.7) && gt(ratio2, 0.35) && gt(ratio0, 0.35);
      };
      const dCondition = condition(true);
      const sCondition = condition(false);
      if (dCondition) {
        v.ddFvg = H(i - 2);
        v.dpFvg = low;
        v.barDFvg = i;
      }
      if (sCondition) {
        v.sdFvg = L(i - 2);
        v.spFvg = high;
        v.barSFvg = i;
      }
      obDrawing(
        v,
        v.demand,
        true,
        cfg.showBullFvg,
        cfg.showBearIfvg,
        demandColor,
        demandColorBB,
        bar,
        i,
        dCondition,
        v.ddFvg,
        v.dpFvg,
        v.barDFvg
      );
      obDrawing(
        v,
        v.supply,
        false,
        cfg.showBearFvg,
        cfg.showBullIfvg,
        supplyColor,
        supplyColorBB,
        bar,
        i,
        sCondition,
        v.sdFvg,
        v.spFvg,
        v.barSFvg
      );
    },
    result(s, bars) {
      const v = s.vars;
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const out = (l) => ({
        time1: T(l.x1),
        price1: l.y,
        time2: T(l.x2),
        price2: l.y,
        color: l.color,
        width: 1,
        style: l.style
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: v.lines.map(out),
        // a fill whose line was deleted is not drawn
        linefills: v.fills.filter((f) => !f.deleted && !f.line1.deleted && !f.line2.deleted).map((f) => ({ line1: out(f.line1), line2: out(f.line2), color: f.color }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var FvgIfvgIctInversionFairValueGapSignal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FvgIfvgIctInversionFairValueGapSignal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
