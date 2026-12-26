import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/smc-indicator-with-webhook.ts
import {
  timeframe,
  time as pineTime,
  line,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  str
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  onlyDrawInSession: false,
  drawFractals: true,
  fractalPeriod: 2,
  fractalHighColor: "rgba(255, 255, 255, 0.5)",
  fractalLowColor: "rgba(255, 255, 255, 0.5)",
  drawLQSweeps: true,
  sweepColor: "#FFFFFF",
  drawMSS: true,
  bullishMSSColor: "#2962FF",
  bearishMSSColor: "#FF5252",
  drawFVG: true,
  bullishFVGColor: "rgba(255, 255, 255, 0.5)",
  bearishFVGColor: "rgba(255, 255, 255, 0.5)",
  alertName: "1m XAUUSD",
  sweepAlerts: true,
  MSSAlerts: true,
  FVGAlerts: true,
  drawSession1: true,
  session1: "2100-0100",
  session1Color: "rgba(156, 39, 176, 0.2)",
  drawSession2: true,
  session2: "0300-0600",
  session2Color: "rgba(255, 235, 59, 0.2)",
  drawSession3: true,
  session3: "0800-1000",
  session3Color: "rgba(41, 98, 255, 0.2)",
  drawSession4: true,
  session4: "1100-1300",
  session4Color: "rgba(255, 152, 0, 0.2)"
};
var PA = "Price Action";
var inputConfig = [
  { id: "onlyDrawInSession", type: "bool", title: "Only Draw In Session", defval: false, group: PA },
  { id: "drawFractals", type: "bool", title: "Draw Fractal Highs/Lows", defval: true, group: PA },
  { id: "fractalPeriod", type: "int", title: "Fractal Periods", defval: 2, min: 1 },
  { id: "fractalHighColor", type: "color", title: "Fractal High Color", defval: "rgba(255, 255, 255, 0.5)", group: PA },
  { id: "fractalLowColor", type: "color", title: "Fractal Low Color", defval: "rgba(255, 255, 255, 0.5)", group: PA },
  { id: "drawLQSweeps", type: "bool", title: "Draw Liquidity Sweeps", defval: true, group: PA },
  { id: "sweepColor", type: "color", title: "Sweep Color", defval: "#FFFFFF", group: PA },
  { id: "drawMSS", type: "bool", title: "Draw MSS", defval: true, group: PA },
  { id: "bullishMSSColor", type: "color", title: "Bullish MSS Color", defval: "#2962FF", group: PA },
  { id: "bearishMSSColor", type: "color", title: "Bearish MSS Color", defval: "#FF5252", group: PA },
  { id: "drawFVG", type: "bool", title: "Draw FVG", defval: true, group: PA },
  { id: "bullishFVGColor", type: "color", title: "Bullish FVG Color", defval: "rgba(255, 255, 255, 0.5)", group: PA },
  { id: "bearishFVGColor", type: "color", title: "Bearish FVG Color", defval: "rgba(255, 255, 255, 0.5)", group: PA },
  { id: "alertName", type: "string", title: "Alert Name", defval: "1m XAUUSD" },
  { id: "sweepAlerts", type: "bool", title: "Sweep Alerts", defval: true, group: "Alerts" },
  { id: "MSSAlerts", type: "bool", title: "MSS Alerts", defval: true, group: "Alerts" },
  { id: "FVGAlerts", type: "bool", title: "FVG Alerts", defval: true, group: "Alerts" },
  { id: "drawSession1", type: "bool", title: "Draw Session 1", defval: true, group: "Session" },
  { id: "session1", type: "session", title: "Session 1", defval: "2100-0100", group: "Session" },
  { id: "session1Color", type: "color", title: "Session 1 Color", defval: "rgba(156, 39, 176, 0.2)", group: "Session" },
  { id: "drawSession2", type: "bool", title: "Draw Session 2", defval: true, group: "Session" },
  { id: "session2", type: "session", title: "Session 2", defval: "0300-0600", group: "Session" },
  { id: "session2Color", type: "color", title: "Session 2 Color", defval: "rgba(255, 235, 59, 0.2)", group: "Session" },
  { id: "drawSession3", type: "bool", title: "Draw Session 3", defval: true, group: "Session" },
  { id: "session3", type: "session", title: "Session 3", defval: "0800-1000", group: "Session" },
  { id: "session3Color", type: "color", title: "Session 3 Color", defval: "rgba(41, 98, 255, 0.2)", group: "Session" },
  { id: "drawSession4", type: "bool", title: "Draw Session 4", defval: true, group: "Session" },
  { id: "session4", type: "session", title: "Session 4", defval: "1100-1300", group: "Session" },
  { id: "session4Color", type: "color", title: "Session 4 Color", defval: "rgba(255, 152, 0, 0.2)", group: "Session" }
];
var plotConfig = [];
var metadata = {
  title: "Simple SMC Indicator",
  shortTitle: "Simple SMC Indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var truthy = (x) => !isNaN(x) && x !== 0;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = Math.trunc(cfg.fractalPeriod);
  const count = bars.length;
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const tf = chartTimeframe(bars, chart);
  const barMs = tf === "" ? void 0 : timeframe.in_seconds(tf) * 1e3;
  const isSess = (t, sess) => pineTime.inSession(t * 1e3, sess, "America/New_York", barMs);
  const lastConfirmed = lastBarConfirmedOf(chart);
  resetDrawings({ line: 50, label: 50, box: 50 });
  const bgColors = [];
  const markers = [];
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const alertCalls = [];
  const say = (time, body) => {
    alertCalls.push({ time, message: '{"content": "@everyone \\n[' + cfg.alertName + "] " + body + '"}', freq: "once_per_bar" });
  };
  const S = (v) => str.tostring(v);
  let fractalHighBarIndex = NaN;
  let fractalLowBarIndex = NaN;
  let bullishMSSTargetBarIndex = NaN;
  let bearishMSSTargetBarIndex = NaN;
  for (let i = 0; i < count; i++) {
    setDrawingBar(i, i === count - 1);
    const b = bars[i];
    const s1 = isSess(b.time, cfg.session1);
    const s2 = isSess(b.time, cfg.session2);
    const s3 = isSess(b.time, cfg.session3);
    const s4 = isSess(b.time, cfg.session4);
    const backgroundColor = s1 ? cfg.session1Color : s2 ? cfg.session2Color : s3 ? cfg.session3Color : cfg.session4Color;
    const isSession = s1 || s2 || s3 || s4;
    const drawSession = s1 && cfg.drawSession1 || s2 && cfg.drawSession2 || s3 && cfg.drawSession3 || s4 && cfg.drawSession4;
    if (isSession && drawSession)
      bgColors.push({ time: b.time, color: backgroundColor });
    const sessionDraw = !cfg.onlyDrawInSession || drawSession;
    let highFound = false;
    let lowFound = false;
    const confirmed = i < count - 1 || lastConfirmed;
    if (confirmed) {
      const hn = H(i - n);
      let downF = true;
      const up = [true, true, true, true, true];
      for (let k = 1; k <= n; k++) {
        downF = downF && lt(H(i - (n - k)), hn);
        up[0] = up[0] && lt(H(i - (n + k)), hn);
        up[1] = up[1] && (le(H(i - (n + 1)), hn) && lt(H(i - (n + k + 1)), hn));
        up[2] = up[2] && (le(H(i - (n + 1)), hn) && le(H(i - (n + 2)), hn) && lt(H(i - (n + k + 2)), hn));
        up[3] = up[3] && (le(H(i - (n + 1)), hn) && le(H(i - (n + 2)), hn) && le(H(i - (n + 3)), hn) && lt(H(i - (n + k + 3)), hn));
        up[4] = up[4] && (le(H(i - (n + 1)), hn) && le(H(i - (n + 2)), hn) && le(H(i - (n + 3)), hn) && le(H(i - (n + 4)), hn) && lt(H(i - (n + k + 4)), hn));
      }
      highFound = downF && (up[0] || up[1] || up[2] || up[3] || up[4]);
      if (highFound)
        fractalHighBarIndex = i - n;
      const ln = L(i - n);
      let downL = true;
      const dn = [true, true, true, true, true];
      for (let k = 1; k <= n; k++) {
        downL = downL && gt(L(i - (n - k)), ln);
        dn[0] = dn[0] && gt(L(i - (n + k)), ln);
        dn[1] = dn[1] && (ge(L(i - (n + 1)), ln) && gt(L(i - (n + k + 1)), ln));
        dn[2] = dn[2] && (ge(L(i - (n + 1)), ln) && ge(L(i - (n + 2)), ln) && gt(L(i - (n + k + 2)), ln));
        dn[3] = dn[3] && (ge(L(i - (n + 1)), ln) && ge(L(i - (n + 2)), ln) && ge(L(i - (n + 3)), ln) && gt(L(i - (n + k + 3)), ln));
        dn[4] = dn[4] && (ge(L(i - (n + 1)), ln) && ge(L(i - (n + 2)), ln) && ge(L(i - (n + 3)), ln) && ge(L(i - (n + 4)), ln) && gt(L(i - (n + k + 4)), ln));
      }
      lowFound = downL && (dn[0] || dn[1] || dn[2] || dn[3] || dn[4]);
      if (lowFound)
        fractalLowBarIndex = i - n;
      if (truthy(fractalHighBarIndex)) {
        const level = H(fractalHighBarIndex);
        if (gt(b.high, level)) {
          if (cfg.drawLQSweeps && sessionDraw) {
            line.new(fractalHighBarIndex, level, i, level, "bar_index", "none", cfg.sweepColor, "solid", 1);
            label.new(fractalHighBarIndex, NaN, "Swept", "bar_index", "abovebar", void 0, "none", cfg.sweepColor, "small");
            if (cfg.sweepAlerts && sessionDraw)
              say(b.time, "Buy side $$$ swept @ " + S(level));
          }
          let lowestLowOffset = 1;
          for (let k = 1; k <= i - fractalHighBarIndex; k++) {
            if (lt(L(i - k), L(i - lowestLowOffset)))
              lowestLowOffset = k;
          }
          bearishMSSTargetBarIndex = i - lowestLowOffset;
          fractalHighBarIndex = NaN;
        }
      }
      if (truthy(fractalLowBarIndex)) {
        const level = L(fractalLowBarIndex);
        if (lt(b.low, level)) {
          if (cfg.drawLQSweeps && sessionDraw) {
            line.new(fractalLowBarIndex, level, i, level, "bar_index", "none", cfg.sweepColor, "solid", 1);
            label.new(fractalLowBarIndex, NaN, "Swept", "bar_index", "belowbar", void 0, "none", cfg.sweepColor, "small");
            if (cfg.sweepAlerts && sessionDraw)
              say(b.time, "Sell side $$$ swept @ " + S(level));
          }
          let highestHighOffset = 1;
          for (let k = 1; k <= i - fractalLowBarIndex; k++) {
            if (gt(H(i - k), H(i - highestHighOffset)))
              highestHighOffset = k;
          }
          bullishMSSTargetBarIndex = i - highestHighOffset;
          fractalLowBarIndex = NaN;
        }
      }
      if (truthy(bearishMSSTargetBarIndex)) {
        const level = L(bearishMSSTargetBarIndex);
        if (lt(b.close, level)) {
          if (cfg.drawMSS && sessionDraw) {
            line.new(bearishMSSTargetBarIndex, level, i, level, "bar_index", "none", cfg.bearishMSSColor, "solid", 2);
            label.new(i, NaN, "MSS", "bar_index", "abovebar", void 0, "none", cfg.bearishMSSColor, "normal");
          }
          if (cfg.MSSAlerts && sessionDraw)
            say(b.time, "Bearish MSS through " + S(level));
          bearishMSSTargetBarIndex = NaN;
        }
      }
      if (truthy(bullishMSSTargetBarIndex)) {
        const level = H(bullishMSSTargetBarIndex);
        if (gt(b.close, level)) {
          if (cfg.drawMSS && sessionDraw) {
            line.new(bullishMSSTargetBarIndex, level, i, level, "bar_index", "none", cfg.bullishMSSColor, "solid", 2);
            label.new(i, NaN, "MSS", "bar_index", "belowbar", void 0, "none", cfg.bullishMSSColor, "normal");
          }
          if (cfg.MSSAlerts && sessionDraw)
            say(b.time, "Bullish MSS through " + S(level));
          bullishMSSTargetBarIndex = NaN;
        }
      }
      if (i >= 2) {
        const p1 = bars[i - 1];
        if (gt(b.low, H(i - 2)) && gt(p1.close, p1.open) && sessionDraw) {
          if (cfg.drawFVG) {
            box.new(i - 2, b.low, i, H(i - 2), cfg.bullishFVGColor, 1, "solid", "none", "bar_index", cfg.bullishFVGColor);
          }
          if (cfg.FVGAlerts)
            say(b.time, "Bullish FVG (" + S(H(i - 2)) + " - " + S(b.low) + ")");
        }
        if (lt(b.high, L(i - 2)) && lt(p1.close, p1.open) && sessionDraw) {
          if (cfg.drawFVG) {
            box.new(i - 2, b.high, i, L(i - 2), cfg.bearishFVGColor, 1, "solid", "none", "bar_index", cfg.bearishFVGColor);
          }
          if (cfg.FVGAlerts)
            say(b.time, "Bearish FVG (" + S(L(i - 2)) + " - " + S(b.high) + ")");
        }
      }
    }
    if (cfg.drawFractals && highFound && sessionDraw && i - n >= 0) {
      markers.push({ time: bars[i - n].time, position: "aboveBar", shape: "triangleDown", color: cfg.fractalHighColor, size: "tiny" });
    }
    if (cfg.drawFractals && lowFound && sessionDraw && i - n >= 0) {
      markers.push({ time: bars[i - n].time, position: "belowBar", shape: "triangleUp", color: cfg.fractalLowColor, size: "tiny" });
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    bgColors,
    lines: line.all().map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      width: l.width ?? 1
    })),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      style: "none",
      yloc: l.yloc,
      textColor: String(l.textcolor),
      size: l.size
    })),
    boxes: box.all().map((x) => ({
      time1: T(x.left),
      price1: x.top,
      time2: T(x.right),
      price2: x.bottom,
      bgColor: String(x.bgcolor),
      borderColor: String(x.border_color)
    })),
    alertCalls
  };
}
var SmcIndicatorWithWebhook = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  SmcIndicatorWithWebhook,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
