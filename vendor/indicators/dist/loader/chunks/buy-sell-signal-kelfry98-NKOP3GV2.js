import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buy-sell-signal-kelfry98.ts
import {
  taStep,
  color,
  str,
  barInterval
} from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "\u{1F7E2} BUY Signal", message: "\u{1F4C8} BUY on {{ticker}} | Price: {{close}}" },
  { id: "alert1", title: "\u{1F534} SELL Signal", message: "\u{1F4C9} SELL on {{ticker}} | Price: {{close}}" },
  { id: "alert2", title: "\u{1F3AF} Final Take Profit", message: "\u2705 Final TP hit on {{ticker}} | Price: {{close}}" },
  { id: "alert3", title: "\u274C Stop Loss", message: "\u{1F6D1} SL triggered on {{ticker}} | Price: {{close}}" },
  { id: "alert4", title: "\u26A0\uFE0F Entry Invalidated", message: "\u26A0\uFE0F Previous entry invalidated on {{ticker}} | New signal detected" }
];
var defaultInputs = {
  emaFastLen: 5,
  emaSlowLen: 13,
  atrLen: 14,
  atrMultSL: 0.5,
  riskReward: 3,
  confirmCandle: true,
  showEmaFast: true,
  emaFastColor: "#4CAF50",
  showEmaSlow: true,
  emaSlowColor: "#FF9800"
};
var inputConfig = [
  { id: "emaFastLen", type: "int", title: "Fast EMA", defval: 5, min: 1 },
  { id: "emaSlowLen", type: "int", title: "Slow EMA", defval: 13, min: 1 },
  { id: "atrLen", type: "int", title: "ATR Period", defval: 14, min: 1 },
  { id: "atrMultSL", type: "float", title: "SL Multiplier (ATR)", defval: 0.5, min: 0.1, step: 0.1 },
  { id: "riskReward", type: "float", title: "Risk:Reward (R:R)", defval: 3, min: 1, step: 0.5 },
  { id: "confirmCandle", type: "bool", title: "Require candle confirmation", defval: true },
  { id: "showEmaFast", type: "bool", title: "Show Fast EMA", defval: true, group: "EMAs" },
  { id: "emaFastColor", type: "color", title: "Fast EMA Color", defval: "#4CAF50", group: "EMAs" },
  { id: "showEmaSlow", type: "bool", title: "Show Slow EMA", defval: true, group: "EMAs" },
  { id: "emaSlowColor", type: "color", title: "Slow EMA Color", defval: "#FF9800", group: "EMAs" }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: "#4CAF50", lineWidth: 1, visible: "showEmaFast" },
  { id: "plot1", title: "Slow EMA", color: "#FF9800", lineWidth: 1, visible: "showEmaSlow" }
];
var metadata = {
  title: "Buy Sell Signal",
  shortTitle: "Buy Sell Signal",
  overlay: true
};
var MAX_LINES = 50;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
function createLine(v, obj) {
  v.lines.push(obj);
  if (v.lines.length > MAX_LINES + 5) {
    let excess = v.lines.length - MAX_LINES;
    v.lines = v.lines.filter((o) => {
      if (excess <= 0 || o === v.entryLine || o === v.slLine || o === v.tpLineFinal)
        return true;
      excess--;
      o.deleted = true;
      return false;
    });
  }
  return obj;
}
function deleteLine(v, obj) {
  if (!obj || obj.deleted)
    return;
  obj.deleted = true;
  v.lines.splice(v.lines.indexOf(obj), 1);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const numTPs = Math.floor(cfg.riskReward);
  const tpSteps = [];
  if (numTPs - 1 >= 1)
    for (let k = 1; k <= numTPs - 1; k++)
      tpSteps.push(k);
  else
    for (let k = 1; k >= numTPs - 1; k--)
      tpSteps.push(k);
  const white = String(color.white);
  const tpLabelColor = String(color.new(color.green, 50));
  const tpLineColor = String(color.new(color.green, 60));
  const invTextColor = String(color.rgb(97, 100, 107));
  const fastColor = String(color.new(cfg.emaFastColor, 0));
  const slowColor = String(color.new(cfg.emaSlowColor, 0));
  const newLine = (v, x1, y1, x2, y2, css, width, style) => createLine(v, { x1, y1, x2, y2, color: css, width, style, deleted: false });
  const setLine = (l, x1, y1, x2, y2) => {
    l.x1 = x1;
    l.y1 = y1;
    l.x2 = x2;
    l.y2 = y2;
  };
  return {
    init() {
      const fast = taStep.ema(cfg.emaFastLen);
      const slow = taStep.ema(cfg.emaSlowLen);
      const atr = taStep.atr(cfg.atrLen);
      const s = {
        fast,
        slow,
        atr,
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [fast, slow, atr],
        vars: {
          prevBullTrend: false,
          entryPrice: NaN,
          stopLoss: NaN,
          takeProfitFinal: NaN,
          inPosition: false,
          positionType: "",
          invalidatedType: "",
          tpLevels: [],
          tpHitFlags: [],
          tpAlreadyMarked: [],
          lines: [],
          entryLine: null,
          slLine: null,
          tpLineFinal: null,
          tpIntermediateLines: [],
          labels: []
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { open, high, low, close, time } = bars[i];
      const emaFast = s.fast.step(close) ?? NaN;
      const emaSlow = s.slow.step(close) ?? NaN;
      const atr = s.atr.step(high, low, close) ?? NaN;
      s.plot0[i] = { time, value: emaFast, color: fastColor };
      s.plot1[i] = { time, value: emaSlow, color: slowColor };
      const bullTrend = gt(emaFast, emaSlow);
      const bearTrend = lt(emaFast, emaSlow);
      const trendChange = bullTrend !== v.prevBullTrend;
      v.prevBullTrend = bullTrend;
      const buySignal = bullTrend && trendChange && (!cfg.confirmCandle || gt(close, open));
      const sellSignal = bearTrend && trendChange && (!cfg.confirmCandle || lt(close, open));
      let tpFinalHit = false;
      let slHit = false;
      let invalidated = false;
      if (v.inPosition && v.positionType === "LONG") {
        if (ge(high, v.takeProfitFinal)) {
          tpFinalHit = true;
          v.inPosition = false;
          v.positionType = "";
        } else if (le(low, v.stopLoss)) {
          slHit = true;
          v.inPosition = false;
          v.positionType = "";
        }
      }
      if (v.inPosition && v.positionType === "SHORT") {
        if (le(low, v.takeProfitFinal)) {
          tpFinalHit = true;
          v.inPosition = false;
          v.positionType = "";
        } else if (ge(high, v.stopLoss)) {
          slHit = true;
          v.inPosition = false;
          v.positionType = "";
        }
      }
      const tpLevels = v.tpLevels;
      const tpHitFlags = v.tpHitFlags;
      if (v.inPosition && tpLevels.length > 0) {
        for (let k = 0; k < tpLevels.length; k++) {
          if (tpHitFlags[k])
            continue;
          if (v.positionType === "LONG" && ge(high, tpLevels[k]))
            tpHitFlags[k] = true;
          else if (v.positionType === "SHORT" && le(low, tpLevels[k]))
            tpHitFlags[k] = true;
        }
      }
      let showBuySignal = false;
      let showSellSignal = false;
      if (buySignal && (!v.inPosition || v.positionType !== "LONG")) {
        if (v.inPosition && v.positionType === "SHORT") {
          invalidated = true;
          v.invalidatedType = "SELL";
          v.inPosition = false;
        }
        v.entryPrice = close;
        v.stopLoss = low - atr * cfg.atrMultSL;
        const risk = v.entryPrice - v.stopLoss;
        v.takeProfitFinal = v.entryPrice + risk * cfg.riskReward;
        tpLevels.length = 0;
        tpHitFlags.length = 0;
        for (const k of tpSteps) {
          tpLevels.push(v.entryPrice + risk * k);
          tpHitFlags.push(false);
        }
        v.inPosition = true;
        v.positionType = "LONG";
        showBuySignal = true;
      }
      if (sellSignal && (!v.inPosition || v.positionType !== "SHORT")) {
        if (v.inPosition && v.positionType === "LONG") {
          invalidated = true;
          v.invalidatedType = "BUY";
          v.inPosition = false;
        }
        v.entryPrice = close;
        v.stopLoss = high + atr * cfg.atrMultSL;
        const risk = v.stopLoss - v.entryPrice;
        v.takeProfitFinal = v.entryPrice - risk * cfg.riskReward;
        tpLevels.length = 0;
        tpHitFlags.length = 0;
        for (const k of tpSteps) {
          tpLevels.push(v.entryPrice - risk * k);
          tpHitFlags.push(false);
        }
        v.inPosition = true;
        v.positionType = "SHORT";
        showSellSignal = true;
      }
      const f = [showBuySignal, showSellSignal, tpFinalHit, slHit, invalidated];
      for (let k = 0; k < 5; k++) {
        s.flags[k][i] = f[k];
        if (f[k])
          s.times[k].push(time);
      }
      const markers = s.markers;
      if (showBuySignal) {
        markers.push({ time, position: "belowBar", shape: "labelUp", color: String(color.new(color.lime, 0)), text: "BUY", textColor: white, size: "small" });
      }
      if (showSellSignal) {
        markers.push({ time, position: "aboveBar", shape: "labelDown", color: String(color.new(color.red, 0)), text: "SELL", textColor: white, size: "small" });
      }
      if (tpFinalHit) {
        markers.push({ time, position: "aboveBar", shape: "circle", color: String(color.new("#00ff00", 0)), text: "\u{1F3AF} TP", textColor: "#00ff00", size: "small" });
      }
      if (slHit) {
        markers.push({ time, position: "belowBar", shape: "xcross", color: String(color.new("#ff0000", 0)), text: "SL", textColor: white, size: "small" });
      }
      if (invalidated && v.invalidatedType === "BUY") {
        markers.push({ time, position: "aboveBar", shape: "diamond", color: String(color.new(color.yellow, 0)), text: "INV BUY", textColor: invTextColor, size: "tiny" });
      }
      if (invalidated && v.invalidatedType === "SELL") {
        markers.push({ time, position: "aboveBar", shape: "diamond", color: String(color.new(color.yellow, 0)), text: "INV SELL", textColor: invTextColor, size: "tiny" });
      }
      const tpAlreadyMarked = v.tpAlreadyMarked;
      if (showBuySignal || showSellSignal) {
        tpAlreadyMarked.length = 0;
        for (let k = 0; k < tpSteps.length; k++)
          tpAlreadyMarked.push(false);
      }
      if (v.inPosition && tpHitFlags.length > 0 && tpAlreadyMarked.length > 0) {
        for (let k = 0; k < tpHitFlags.length; k++) {
          if (tpHitFlags[k] && !tpAlreadyMarked[k]) {
            v.labels.push({
              time,
              price: high,
              text: "TP" + str.tostring(k + 1),
              style: "label_down",
              color: tpLabelColor,
              textColor: white,
              size: "tiny",
              yloc: "abovebar"
            });
            if (v.labels.length > MAX_LABELS + 5)
              v.labels.splice(0, v.labels.length - MAX_LABELS);
            tpAlreadyMarked[k] = true;
          }
        }
      }
      if (v.inPosition && v.positionType !== "") {
        const { entryPrice, stopLoss, takeProfitFinal } = v;
        if (v.entryLine === null)
          v.entryLine = newLine(v, i - 10, entryPrice, i + 10, entryPrice, String(color.new(color.white, 0)), 1, "dashed");
        else
          setLine(v.entryLine, i - 10, entryPrice, i + 10, entryPrice);
        if (v.slLine === null)
          v.slLine = newLine(v, i, stopLoss, i + 1, stopLoss, String(color.new(color.red, 0)), 2, "solid");
        else
          setLine(v.slLine, i, stopLoss, i + 1, stopLoss);
        if (v.tpLineFinal === null)
          v.tpLineFinal = newLine(v, i, takeProfitFinal, i + 1, takeProfitFinal, String(color.new(color.green, 0)), 2, "solid");
        else
          setLine(v.tpLineFinal, i, takeProfitFinal, i + 1, takeProfitFinal);
        const tpIntermediateLines = v.tpIntermediateLines;
        if (tpIntermediateLines.length === 0 && tpLevels.length > 0) {
          for (let k = 0; k < tpLevels.length; k++) {
            tpIntermediateLines.push(newLine(v, i, tpLevels[k], i + 1, tpLevels[k], tpLineColor, 1, "dotted"));
          }
        } else if (tpIntermediateLines.length > 0) {
          for (let k = 0; k < tpIntermediateLines.length; k++) {
            setLine(tpIntermediateLines[k], i, tpLevels[k], i + 1, tpLevels[k]);
          }
        }
      } else {
        if (v.entryLine !== null) {
          deleteLine(v, v.entryLine);
          v.entryLine = null;
        }
        if (v.slLine !== null) {
          deleteLine(v, v.slLine);
          v.slLine = null;
        }
        if (v.tpLineFinal !== null) {
          deleteLine(v, v.tpLineFinal);
          v.tpLineFinal = null;
        }
        if (v.tpIntermediateLines.length > 0) {
          for (const l of v.tpIntermediateLines)
            deleteLine(v, l);
          v.tpIntermediateLines.length = 0;
        }
      }
    },
    copyVars(v) {
      const map = /* @__PURE__ */ new Map();
      const cl = (l) => {
        let c = map.get(l);
        if (!c) {
          c = { ...l };
          map.set(l, c);
        }
        return c;
      };
      return {
        ...v,
        tpLevels: v.tpLevels.slice(),
        tpHitFlags: v.tpHitFlags.slice(),
        tpAlreadyMarked: v.tpAlreadyMarked.slice(),
        lines: v.lines.map(cl),
        entryLine: v.entryLine && cl(v.entryLine),
        slLine: v.slLine && cl(v.slLine),
        tpLineFinal: v.tpLineFinal && cl(v.tpLineFinal),
        tpIntermediateLines: v.tpIntermediateLines.map(cl),
        labels: v.labels.slice()
      };
    },
    result(s, bars) {
      const n = bars.length;
      const { inPosition, positionType, entryPrice, stopLoss, takeProfitFinal } = s.vars;
      const cells = [];
      if (n > 0) {
        const cell = (column, row, text, textColor) => {
          cells.push({ column, row, text, textColor, textSize: "small" });
        };
        cell(0, 0, "Status:", white);
        cell(1, 0, inPosition ? positionType : "No Position", String(inPosition ? color.yellow : color.gray));
        if (inPosition) {
          cell(0, 1, "Entry:", white);
          cell(1, 1, str.tostring(entryPrice, "#.##"), white);
          cell(0, 2, "Stop Loss:", white);
          cell(1, 2, str.tostring(stopLoss, "#.##"), String(color.red));
          cell(0, 3, "Take Profit:", white);
          cell(1, 3, str.tostring(takeProfitFinal, "#.##"), String(color.green));
          const riskVal = Math.abs(entryPrice - stopLoss);
          const rewardVal = Math.abs(takeProfitFinal - entryPrice);
          const currentRR = rewardVal / riskVal;
          cell(0, 4, "R:R:", white);
          cell(1, 4, str.tostring(currentRR, "#.##") + ":1", String(color.orange));
        }
      }
      const table = {
        position: "top_right",
        columns: 2,
        rows: 5,
        cells,
        bgColor: String(color.new(color.black, 85)),
        borderWidth: 1
      };
      const interval = barInterval(bars);
      const T = (index) => index < 0 ? bars[0].time + index * interval : index < n ? bars[index].time : bars[n - 1].time + (index - (n - 1)) * interval;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        labels: s.vars.labels.slice(),
        lines: s.vars.lines.map((l) => ({
          time1: T(l.x1),
          price1: l.y1,
          time2: T(l.x2),
          price2: l.y2,
          color: l.color,
          width: l.width,
          style: l.style
        })),
        tables: n > 0 ? [table] : [],
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var BuySellSignalKelfry98 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BuySellSignalKelfry98,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
