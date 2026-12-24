import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  currencyOf,
  lastBarConfirmedOf,
  symbolTypeOf,
  tickerOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";

// src/community/supply-demand-zones-pro.ts
import {
  ta,
  Series,
  str,
  time,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  swingLen: 12,
  maxZones: 10,
  maxZoneHeightATR: 1,
  minZoneHeightATR: 1,
  forceZoneHeightATR: 1,
  minZoneDistance: 44,
  invalidationMethod: "Close",
  showHistoric: true,
  activeLookback: 1e3,
  historicBars: 1e3,
  showActiveLabels: true,
  showHistoricLabels: false,
  labelSize: "Large",
  activeSupplyCol: "rgba(242, 54, 69, 0.2)",
  activeDemandCol: "rgba(76, 175, 80, 0.2)",
  historicCol: "rgba(120, 123, 134, 0.15)",
  showRetestMarkers: true,
  retestBullCol: "#4CAF50",
  retestBearCol: "#F23645",
  alertsOn: true
};
var G_ZONE = "Zone Detection";
var G_SET = "Zone Settings";
var G_DISP = "Display";
var G_COL = "Colors";
var G_RET = "Retests";
var inputConfig = [
  { id: "swingLen", type: "int", title: "Swing Length (Sensitivity)", defval: 12, min: 3, max: 50, tooltip: "Higher = Less zones, more significant", group: G_ZONE },
  { id: "maxZones", type: "int", title: "Max Zones to Display", defval: 10, min: 3, max: 30, group: G_ZONE },
  { id: "maxZoneHeightATR", type: "float", title: "Max Zone Height (ATR Multiplier)", defval: 1, min: 0.5, max: 10, step: 0.5, tooltip: "Zones larger than this will be clamped", group: G_ZONE },
  { id: "minZoneHeightATR", type: "float", title: "Min Zone Height (ATR Multiplier)", defval: 1, min: 0.1, max: 2, step: 0.1, tooltip: "Zones smaller than this will be rejected", group: G_ZONE },
  { id: "forceZoneHeightATR", type: "float", title: "Force Zone Height (ATR Multiplier)", defval: 1, min: 0.2, max: 3, step: 0.1, tooltip: "All zones will be expanded to at least this height", group: G_ZONE },
  { id: "minZoneDistance", type: "int", title: "Min Distance Between Zones (bars)", defval: 44, min: 1, max: 100, group: G_ZONE },
  { id: "invalidationMethod", type: "string", title: "Zone Invalidation", defval: "Close", options: ["Close", "Wick"], group: G_SET },
  { id: "showHistoric", type: "bool", title: "Show Historic Zones", defval: true, group: G_SET },
  { id: "activeLookback", type: "int", title: "Active Zones Lookback", defval: 1e3, min: 100, max: 5e3, group: G_SET },
  { id: "historicBars", type: "int", title: "Historic Zones Lookback", defval: 1e3, min: 100, max: 5e3, group: G_SET },
  { id: "showActiveLabels", type: "bool", title: "Show Active Zone Info", defval: true, group: G_DISP },
  { id: "showHistoricLabels", type: "bool", title: "Show Historic Zone Info", defval: false, group: G_DISP },
  { id: "labelSize", type: "string", title: "Label Size", defval: "Large", options: ["Tiny", "Small", "Normal", "Large"], group: G_DISP },
  { id: "activeSupplyCol", type: "color", title: "Active Supply", defval: defaultInputs.activeSupplyCol, group: G_COL },
  { id: "activeDemandCol", type: "color", title: "Active Demand", defval: defaultInputs.activeDemandCol, group: G_COL },
  { id: "historicCol", type: "color", title: "Historic Zones", defval: defaultInputs.historicCol, group: G_COL },
  { id: "showRetestMarkers", type: "bool", title: "Show Retests", defval: true, group: G_RET },
  { id: "retestBullCol", type: "color", title: "Demand Retest", defval: "#4CAF50", group: G_RET },
  { id: "retestBearCol", type: "color", title: "Supply Retest", defval: "#F23645", group: G_RET },
  { id: "alertsOn", type: "bool", title: "Enable Alerts", defval: true, group: "Alerts" }
];
var plotConfig = [];
var alertConditions = [
  { id: "alert0", title: "New Supply Zone", message: "{{ticker}} - New Supply Zone @ {{close}}" },
  { id: "alert1", title: "New Demand Zone", message: "{{ticker}} - New Demand Zone @ {{close}}" }
];
var drawingKinds = ["box", "label"];
var metadata = {
  title: "Supply Demand Zones PRO",
  shortTitle: "Supply Demand Zones PRO",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var RED = "#F23645";
var GREEN = "#4CAF50";
var GRAY = "#787B86";
var WHITE = "#FFFFFF";
var HIDDEN = "rgba(0, 0, 0, 0)";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const swingLen = cfg.swingLen;
  const tz = timezoneOf(chart);
  const ms = n > 0 && bars[0].time >= 1e12;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const ticker = tickerOf(chart);
  const pips = symbolTypeOf(chart) === "forex" ? currencyOf(chart) === "JPY" ? 0.01 : 1e-4 : ticker === "XAUUSD" || ticker === "GOLD" ? 0.1 : 1e-4;
  const toPips = (v) => Math.abs(v) / pips;
  const sessionOf = (t) => {
    const h = time.hour(ms ? t : t * 1e3, tz);
    return h >= 0 && h < 9 ? "Asian" : h >= 8 && h < 13 ? "London" : h >= 13 && h < 22 ? "New York" : "Other";
  };
  const lblSize = cfg.labelSize === "Tiny" ? "tiny" : cfg.labelSize === "Small" ? "small" : cfg.labelSize === "Normal" ? "normal" : "large";
  const calcStrength = (retests, age) => {
    const s = 8 - retests * 0.8 - Math.min(age / 500, 2);
    return Math.trunc(Math.max(0, Math.min(10, s)));
  };
  const labelColor = (zoneType, broken) => broken ? GRAY : zoneType === "Supply" ? RED : GREEN;
  const A = (s) => s.toArray().map((v) => v == null ? NaN : v);
  const high = new Series(bars, (b) => b.high);
  const low = new Series(bars, (b) => b.low);
  const atr = A(ta.atr(bars, 20));
  const ph = A(ta.pivothigh(high, swingLen, swingLen));
  const pl = A(ta.pivotlow(low, swingLen, swingLen));
  resetDrawings({ box: 500, label: 500 });
  const allZones = [];
  let lastSupplyBar = 0;
  let lastDemandBar = 0;
  const supplyFlags = [];
  const demandFlags = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1, n - 1);
    const b = bars[i];
    const confirmed = i < n - 1 || lastConfirmed;
    const create = (zoneType) => {
      const sess = sessionOf(b.time);
      if (sess === "Other")
        return;
      let top = bars[i - swingLen].high;
      let bot = bars[i - swingLen].low;
      const startBar = i - swingLen;
      const lastBar = zoneType === "Supply" ? lastSupplyBar : lastDemandBar;
      if (!(i - lastBar >= cfg.minZoneDistance))
        return;
      const mid = (top + bot) / 2;
      let zoneHeight = top - bot;
      if (lt(zoneHeight, atr[i] * cfg.forceZoneHeightATR)) {
        const forcedHeight = atr[i] * cfg.forceZoneHeightATR;
        top = mid + forcedHeight / 2;
        bot = mid - forcedHeight / 2;
        zoneHeight = forcedHeight;
      }
      if (gt(zoneHeight, atr[i] * cfg.maxZoneHeightATR)) {
        const maxHeight = atr[i] * cfg.maxZoneHeightATR;
        top = mid + maxHeight / 2;
        bot = mid - maxHeight / 2;
        zoneHeight = maxHeight;
      }
      if (!ge(zoneHeight, atr[i] * cfg.minZoneHeightATR))
        return;
      let merged = false;
      if (allZones.length > 0) {
        for (let k = allZones.length - 1; k >= Math.max(0, allZones.length - 10); k--) {
          const z = allZones[k];
          if (z.zoneType === zoneType && !z.broken) {
            if (ge(top, z.bottom) && le(bot, z.top)) {
              const newTop = Math.max(top, z.top);
              const newBot = Math.min(bot, z.bottom);
              z.top = newTop;
              z.bottom = newBot;
              box.set_top(z.zoneBox, newTop);
              box.set_bottom(z.zoneBox, newBot);
              merged = true;
              break;
            }
          }
        }
      }
      if (!merged) {
        const zoneBox = box.new(
          startBar,
          top,
          i + 400,
          bot,
          void 0,
          0,
          "solid",
          "none",
          "bar_index",
          zoneType === "Supply" ? cfg.activeSupplyCol : cfg.activeDemandCol
        );
        allZones.push({
          zoneBox,
          infoLabel: void 0,
          retestLabel: void 0,
          top,
          bottom: bot,
          startBar,
          session: sess,
          retests: 0,
          broken: false,
          zoneType,
          retestCounted: false
        });
        if (zoneType === "Supply")
          lastSupplyBar = i;
        else
          lastDemandBar = i;
        if (allZones.length > cfg.maxZones * 4)
          allZones.shift();
      }
    };
    if (!Number.isNaN(ph[i]) && confirmed)
      create("Supply");
    if (!Number.isNaN(pl[i]) && confirmed)
      create("Demand");
    if (allZones.length > 0) {
      let activeSupplyCount = 0;
      let activeDemandCount = 0;
      let historicSupplyCount = 0;
      let historicDemandCount = 0;
      for (const z of allZones) {
        box.set_right(z.zoneBox, i + 400);
        if (!z.broken) {
          const priceInZone = ge(b.high, z.bottom) && le(b.low, z.top);
          if (priceInZone && !z.retestCounted) {
            z.retests += 1;
            z.retestCounted = true;
          } else if (!priceInZone) {
            z.retestCounted = false;
          }
        }
        if (!z.broken) {
          if (z.zoneType === "Supply") {
            const breakLevel = cfg.invalidationMethod === "Close" ? b.close : b.high;
            if (gt(breakLevel, z.top)) {
              z.broken = true;
              box.set_bgcolor(z.zoneBox, cfg.historicCol);
            }
          } else {
            const breakLevel = cfg.invalidationMethod === "Close" ? b.close : b.low;
            if (lt(breakLevel, z.bottom)) {
              z.broken = true;
              box.set_bgcolor(z.zoneBox, cfg.historicCol);
            }
          }
        }
        const age = i - z.startBar;
        const zoneHeight = z.top - z.bottom;
        let shouldHide = false;
        if (z.broken && !cfg.showHistoric)
          shouldHide = true;
        if (z.broken && age > cfg.historicBars)
          shouldHide = true;
        if (!z.broken && age > cfg.activeLookback)
          shouldHide = true;
        if (z.broken && cfg.showHistoric) {
          if (lt(zoneHeight, atr[i] * cfg.minZoneHeightATR))
            shouldHide = true;
          if (z.zoneType === "Supply") {
            if (historicSupplyCount >= cfg.maxZones)
              shouldHide = true;
            else if (!shouldHide)
              historicSupplyCount += 1;
          } else {
            if (historicDemandCount >= cfg.maxZones)
              shouldHide = true;
            else if (!shouldHide)
              historicDemandCount += 1;
          }
        }
        if (!z.broken && !shouldHide) {
          if (z.zoneType === "Supply") {
            if (activeSupplyCount >= cfg.maxZones)
              shouldHide = true;
            else
              activeSupplyCount += 1;
          } else {
            if (activeDemandCount >= cfg.maxZones)
              shouldHide = true;
            else
              activeDemandCount += 1;
          }
        }
        if (shouldHide) {
          box.set_bgcolor(z.zoneBox, HIDDEN);
          box.set_border_color(z.zoneBox, HIDDEN);
          if (z.infoLabel) {
            label.set_color(z.infoLabel, HIDDEN);
            label.set_textcolor(z.infoLabel, HIDDEN);
          }
          if (z.retestLabel) {
            label.set_color(z.retestLabel, HIDDEN);
            label.set_textcolor(z.retestLabel, HIDDEN);
          }
        } else {
          if (z.broken)
            box.set_bgcolor(z.zoneBox, cfg.historicCol);
          else
            box.set_bgcolor(z.zoneBox, z.zoneType === "Supply" ? cfg.activeSupplyCol : cfg.activeDemandCol);
          const showThisLabel = z.broken ? cfg.showHistoricLabels : cfg.showActiveLabels;
          if (showThisLabel) {
            const heightPips = toPips(z.top - z.bottom);
            const distPips = z.zoneType === "Supply" ? toPips(z.bottom - b.close) : toPips(b.close - z.top);
            const strength = calcStrength(z.retests, age);
            const txt = str.format(
              "{0,number,#} pips || {1} || Strength {2}/10 || {3} || {4} bars || {5,number,#} pips away",
              heightPips,
              z.zoneType,
              strength,
              z.session,
              age,
              Math.abs(distPips)
            );
            const mid = (z.top + z.bottom) / 2;
            const lblColor = labelColor(z.zoneType, z.broken);
            if (!z.infoLabel) {
              z.infoLabel = label.new(z.startBar + 10, mid, txt, "bar_index", "price", HIDDEN, "label_left", lblColor, lblSize);
            } else {
              label.set_text(z.infoLabel, txt);
              label.set_y(z.infoLabel, mid);
              label.set_color(z.infoLabel, HIDDEN);
              label.set_textcolor(z.infoLabel, lblColor);
              label.set_size(z.infoLabel, lblSize);
              label.set_style(z.infoLabel, "label_left");
              label.set_x(z.infoLabel, z.startBar + 10);
            }
          } else if (z.infoLabel) {
            label.set_color(z.infoLabel, HIDDEN);
            label.set_textcolor(z.infoLabel, HIDDEN);
          }
          if (cfg.showRetestMarkers && z.retests > 0) {
            if (!z.retestLabel) {
              z.retestLabel = z.zoneType === "Supply" ? label.new(z.startBar + 3, z.top, "R", "bar_index", "price", cfg.retestBearCol, "label_down", WHITE, "small") : label.new(z.startBar + 3, z.bottom, "R", "bar_index", "price", cfg.retestBullCol, "label_up", WHITE, "small");
            } else {
              label.set_color(z.retestLabel, z.zoneType === "Supply" ? cfg.retestBearCol : cfg.retestBullCol);
              label.set_textcolor(z.retestLabel, WHITE);
            }
          } else if (z.retestLabel) {
            label.set_color(z.retestLabel, HIDDEN);
            label.set_textcolor(z.retestLabel, HIDDEN);
          }
        }
      }
    }
    supplyFlags.push(!Number.isNaN(ph[i]) && confirmed && cfg.alertsOn);
    demandFlags.push(!Number.isNaN(pl[i]) && confirmed && cfg.alertsOn);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars, ms ? "ms" : "s"),
    alerts: alertStates(alertConditions, bars, [supplyFlags, demandFlags])
  };
}
var SupplyDemandZonesPro = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  drawingKinds
};
export {
  SupplyDemandZonesPro,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
