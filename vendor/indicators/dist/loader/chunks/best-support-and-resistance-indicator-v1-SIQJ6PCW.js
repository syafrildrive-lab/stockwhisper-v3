import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/best-support-and-resistance-indicator-v1.ts
import {
  ta,
  color,
  Series,
  line,
  label,
  linefill,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  Bars: 10,
  NoOfPivots: 2,
  ZoneExpiry: 200,
  ResColor: "#F23645",
  SupColor: "#4CAF50",
  BrokenColor: "rgba(120, 123, 134, 0.4)",
  ZoneAlpha: 80,
  ShowBroken: true,
  ShowPatterns: true,
  ProximityPct: 0.3,
  ShowRetest: true
};
var inputConfig = [
  { id: "Bars", type: "int", title: "Swing Lookback (Bars)", defval: 10, min: 5 },
  { id: "NoOfPivots", type: "int", title: "Pivot Tests for Valid Zone", defval: 2, min: 2, max: 4 },
  // Pine options = [2, 3, 4]
  { id: "ZoneExpiry", type: "int", title: "Zone Expiry (candles, 0 = never)", defval: 200, min: 0 },
  { id: "ResColor", type: "color", title: "Resistance Color", defval: "#F23645", group: "Zone Style" },
  { id: "SupColor", type: "color", title: "Support Color", defval: "#4CAF50", group: "Zone Style" },
  { id: "BrokenColor", type: "color", title: "Broken Zone Color", defval: "rgba(120, 123, 134, 0.4)", group: "Zone Style" },
  { id: "ZoneAlpha", type: "int", title: "Zone Fill Transparency %", defval: 80, min: 0, max: 100, group: "Zone Style" },
  { id: "ShowBroken", type: "bool", title: "Show Broken Zones (grayed)", defval: true, group: "Zone Style" },
  { id: "ShowPatterns", type: "bool", title: "Show Candle Pattern Labels", defval: true, group: "Patterns" },
  {
    id: "ProximityPct",
    type: "float",
    title: "Proximity % (buffer around zone)",
    defval: 0.3,
    min: 0.05,
    step: 0.05,
    group: "Proximity & Alerts"
  },
  { id: "ShowRetest", type: "bool", title: "Show Zone Retest Labels", defval: true, group: "Retest" }
];
var RED = "#F23645";
var PIVOT_LOW = "#00D034";
var ORANGE = "#FF9800";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "Pivot High", color: RED, lineWidth: 3, style: "cross" },
  { id: "plot1", title: "Pivot Low", color: PIVOT_LOW, lineWidth: 3, style: "cross" }
];
var drawingKinds = ["line", "linefill", "label"];
var alertConditions = [
  { id: "alert0", title: "New S/R Zone Detected", message: "A new Support or Resistance zone has formed" },
  { id: "alert1", title: "Price Near Resistance", message: "Price is approaching a Resistance zone" },
  { id: "alert2", title: "Price Near Support", message: "Price is approaching a Support zone" }
];
var metadata = {
  title: "Best S&R Indicator With Candlestick Patterns",
  shortTitle: "Best S&R Indicator With Candlestick Patterns",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && b - a <= EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a - b <= EPS;
var MAX_LINES = 500;
function valuewhen(cond, src, count) {
  const out = Array.from({ length: count }, () => new Array(cond.length).fill(NaN));
  const hist = [];
  for (let i = 0; i < cond.length; i++) {
    if (cond[i])
      hist.unshift(src[i]);
    if (hist.length > count)
      hist.pop();
    for (let k = 0; k < count; k++)
      out[k][i] = k < hist.length ? hist[k] : NaN;
  }
  return out;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const B = Math.trunc(cfg.Bars);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const open = bars.map((b) => b.open);
  const close = bars.map((b) => b.close);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const pivotHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), B, B));
  const pivotLow = A(ta.pivotlow(new Series(bars, (b) => b.low), B, B));
  const isPh = pivotHigh.map((v) => gt(v, 0));
  const isPl = pivotLow.map((v) => gt(v, 0));
  const idxBack = bars.map((_b, i) => i - B);
  const highBack = bars.map((_b, i) => at(high, i - B));
  const lowBack = bars.map((_b, i) => at(low, i - B));
  const upperBack = bars.map((_b, i) => Math.max(at(close, i - B), at(open, i - B)));
  const lowerBack = bars.map((_b, i) => Math.min(at(close, i - B), at(open, i - B)));
  const [, idxH1, idxH2, idxH3] = valuewhen(isPh, idxBack, 4);
  const hAt = valuewhen(isPh, highBack, 4);
  const upAt = valuewhen(isPh, upperBack, 4);
  const [, idxL1, idxL2, idxL3] = valuewhen(isPl, idxBack, 4);
  const lAt = valuewhen(isPl, lowBack, 4);
  const loAt = valuewhen(isPl, lowerBack, 4);
  const candle = bars.map((b) => Math.abs(b.high - b.low));
  const body = bars.map((b) => Math.abs(b.open - b.close));
  const bodyPerc = body.map((v, i) => v / candle[i] * 100);
  const evnCan = [];
  const bInBar = [];
  const morCan = [];
  const tbc = [];
  const ttc = [];
  for (let i = 0; i < n; i++) {
    const c1 = at(candle, i - 1);
    const c2 = at(candle, i - 2);
    const b1 = at(body, i - 1);
    const b2 = at(body, i - 2);
    evnCan.push(gt(body[i], candle[i] * 0.6) && gt(open[i], close[i]) && lt(b1, c1 * 0.3) && gt(b2, c2 * 0.6) && lt(at(open, i - 2), at(close, i - 2)));
    morCan.push(gt(body[i], candle[i] * 0.6) && lt(open[i], close[i]) && lt(b1, c1 * 0.3) && gt(b2, c2 * 0.6) && gt(at(open, i - 2), at(close, i - 2)));
    bInBar.push(lt(high[i], at(high, i - 1)) && gt(low[i], at(low, i - 1)) && gt(b1, c1 * 0.4));
    const h1 = at(high, i - 1);
    const l1 = at(low, i - 1);
    const o1 = at(open, i - 1);
    const cl1 = at(close, i - 1);
    const bperc = (h1 - l1) / 100 * 5;
    const bpercc = (h1 - l1) / 100 * 60;
    tbc.push(gt(low[i], l1 - bperc) && lt(low[i], l1 + bperc) && gt(close[i], l1 + bpercc) && gt(o1, cl1) && lt(cl1 - l1, bperc) && lt(open[i] - low[i], bperc) && gt(bodyPerc[i], 60) && gt(at(bodyPerc, i - 1), 60));
    ttc.push(gt(high[i], h1 - bperc) && lt(high[i], h1 + bperc) && lt(close[i], h1 - bpercc) && lt(o1, cl1) && lt(h1 - cl1, bperc) && lt(high[i] - open[i], bperc) && gt(bodyPerc[i], 60) && gt(at(bodyPerc, i - 1), 60));
  }
  const high1 = bars.map((_b, i) => at(high, i - 1));
  const low1 = bars.map((_b, i) => at(low, i - 1));
  const [evnCanHigh] = valuewhen(evnCan, high1, 1);
  const [bInBarHigh] = valuewhen(bInBar, high1, 1);
  const [morCanLow] = valuewhen(morCan, low1, 1);
  const [bullInBarLow] = valuewhen(bInBar, low1, 1);
  const [tTopH] = valuewhen(ttc, bars.map((b, i) => Math.max(b.high, high1[i])), 1);
  const [tBotL] = valuewhen(tbc, bars.map((b, i) => Math.min(b.low, low1[i])), 1);
  const resZones = [];
  const supZones = [];
  const newZone = new Array(n).fill(false);
  const nearRes = new Array(n).fill(false);
  const nearSup = new Array(n).fill(false);
  resetDrawings({ line: MAX_LINES });
  const addZone = (zones, css, i, startIdx, zH, zL) => {
    const tl = line.new(startIdx, zH, i, zH, "bar_index", "none", css, "solid", 1);
    const bl = line.new(startIdx, zL, i, zL, "bar_index", "none", css, "solid", 1);
    linefill.new(tl, bl, String(color.new(css, cfg.ZoneAlpha)));
    zones.push({ top: tl, bot: bl, zH, zL, start: i, wasAway: true });
  };
  const newLabel = (x, y, text, css, down, size) => {
    label.new(x, y, text, "bar_index", "price", css, down ? "label_down" : "label_up", WHITE, size);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    if (isPh[i]) {
      const [h0, h1, h2, h3] = [hAt[0][i], hAt[1][i], hAt[2][i], hAt[3][i]];
      const [, u1, u2, u3] = [upAt[0][i], upAt[1][i], upAt[2][i], upAt[3][i]];
      if (cfg.NoOfPivots === 2 && lt(h0, h1) && gt(h0, u1)) {
        newZone[i] = true;
        addZone(resZones, cfg.ResColor, i, idxH1[i], h1, u1);
      }
      if (cfg.NoOfPivots === 3 && lt(h0, h2) && gt(h0, u2) && lt(h1, h2) && gt(h1, u2)) {
        newZone[i] = true;
        addZone(resZones, cfg.ResColor, i, idxH2[i], h2, u2);
      }
      if (cfg.NoOfPivots === 4 && lt(h0, h3) && gt(h0, u3) && lt(h1, h3) && gt(h1, u3) && lt(h2, h3) && gt(h2, u3)) {
        newZone[i] = true;
        addZone(resZones, cfg.ResColor, i, idxH3[i], h3, u3);
      }
    }
    if (isPl[i]) {
      const [l0, l1, l2, l3] = [lAt[0][i], lAt[1][i], lAt[2][i], lAt[3][i]];
      const [, w1, w2, w3] = [loAt[0][i], loAt[1][i], loAt[2][i], loAt[3][i]];
      if (cfg.NoOfPivots === 2 && gt(l0, l1) && lt(l0, w1)) {
        newZone[i] = true;
        addZone(supZones, cfg.SupColor, i, idxL1[i], w1, l1);
      }
      if (cfg.NoOfPivots === 3 && gt(l0, l2) && lt(l0, w2) && gt(l1, l2) && lt(l1, w2)) {
        newZone[i] = true;
        addZone(supZones, cfg.SupColor, i, idxL2[i], w2, l2);
      }
      if (cfg.NoOfPivots === 4 && gt(l0, l3) && lt(l0, w3) && gt(l1, l3) && lt(l1, w3) && gt(l2, l3) && lt(l2, w3)) {
        newZone[i] = true;
        addZone(supZones, cfg.SupColor, i, idxL3[i], w3, l3);
      }
    }
    const update = (zones, isRes) => {
      for (let k = zones.length - 1; k >= 0; k--) {
        const z = zones[k];
        const age = i - z.start;
        const isBroken = isRes ? gt(b.close, z.zH) : lt(b.close, z.zL);
        const isExpired = cfg.ZoneExpiry > 0 && age > cfg.ZoneExpiry;
        if (isBroken || isExpired) {
          if (cfg.ShowBroken && isBroken) {
            line.set_color(z.top, cfg.BrokenColor);
            line.set_color(z.bot, cfg.BrokenColor);
          }
          zones.splice(k, 1);
          continue;
        }
        line.set_x2(z.top, i);
        line.set_x2(z.bot, i);
        const buf = z.zH * cfg.ProximityPct / 100;
        if (gt(b.close, z.zL - buf) && lt(b.close, z.zH + buf)) {
          if (isRes)
            nearRes[i] = true;
          else
            nearSup[i] = true;
        }
        const wasAway = z.wasAway;
        if (isRes ? lt(b.close, z.zL) : gt(b.close, z.zH))
          z.wasAway = true;
        if (wasAway && ge(b.close, z.zL) && le(b.close, z.zH) && age > 2) {
          if (cfg.ShowRetest) {
            if (isRes)
              newLabel(i, b.high, "\u27F3 R Retest", cfg.ResColor, true, "small");
            else
              newLabel(i, b.low, "\u27F3 S Retest", cfg.SupColor, false, "small");
          }
          z.wasAway = false;
        }
      }
    };
    update(resZones, true);
    update(supZones, false);
    if (cfg.ShowPatterns && i >= 1) {
      const off = (high[i - 1] - low[i - 1]) * 0.6;
      const inZone = (zones, v) => zones.some((z) => lt(v, z.zH) && gt(v, z.zL));
      const above = high[i - 1] + off;
      const below = low[i - 1] - off;
      if (evnCan[i] && resZones.length > 0 && inZone(resZones, evnCanHigh[i])) {
        newLabel(i - 1, above, "Evening Star", ORANGE, true, "normal");
      }
      if (bInBar[i] && resZones.length > 0 && inZone(resZones, bInBarHigh[i])) {
        newLabel(i - 1, above, "Inside Bar", "#E04305", true, "normal");
      }
      if (ttc[i] && resZones.length > 0 && inZone(resZones, tTopH[i])) {
        newLabel(i - 1, above, "Tweezer Top", "#FF00D0", true, "normal");
      }
      if (morCan[i] && supZones.length > 0 && inZone(supZones, morCanLow[i])) {
        newLabel(i - 1, below, "Morning Star", ORANGE, false, "normal");
      }
      if (bInBar[i] && supZones.length > 0 && inZone(supZones, bullInBarLow[i])) {
        newLabel(i - 1, below, "Inside Bar", "#FF4800", false, "normal");
      }
      if (tbc[i] && supZones.length > 0 && inZone(supZones, tBotL[i])) {
        newLabel(i - 1, below, "Tweezer Bottom", "#FF00D0", false, "normal");
      }
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const shifted = (v, c) => {
    const pts = [];
    for (let i = B; i < n; i++)
      pts.push({ time: bars[i - B].time, value: v[i], color: c });
    return pts;
  };
  const lineData = (l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color ?? "transparent"),
    width: 1
  });
  const alive = new Set(line.all());
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: shifted(pivotHigh, RED), plot1: shifted(pivotLow, PIVOT_LOW) },
    lines: line.all().map(lineData),
    // a linefill whose line was deleted by the line limit is not drawn
    linefills: linefill.all().filter((f) => alive.has(f.line1) && alive.has(f.line2)).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: String(f.color) })),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: WHITE,
      style: l.style,
      size: l.size
    })),
    alerts: alertStates(alertConditions, bars, [newZone, nearRes, nearSup])
  };
}
var BestSupportAndResistanceIndicatorV1 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  alertConditions
};
export {
  BestSupportAndResistanceIndicatorV1,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
