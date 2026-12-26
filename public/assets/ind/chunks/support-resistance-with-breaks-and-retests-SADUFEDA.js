import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/support-resistance-with-breaks-and-retests.ts
import {
  ta,
  color,
  Series,
  barInterval,
  barTime
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  lookback: 20,
  retSince: 2,
  retValid: 2,
  breakout: true,
  retest: true,
  repType: "On",
  outline: "dotted",
  extend: "none",
  labelType: "Full",
  labelSize: "small",
  supportColor: "#FF5252",
  resistanceColor: "#089981",
  overrideTextColor: false,
  textColor: "#FFFFFF"
};
var G_SR = "Support and Resistance";
var G_C = "Conditions";
var G_ST = "Styling";
var T_R = "Bar Confirmation: Generates alerts when candle closes. (1 Candle Later) \n\nHigh & Low: By default, the Break & Retest system uses the current close value to determine a condition, selecting High & Low will make the script utilize these two values instead of the close value. In return, the script won't repaint and will yield different results.";
var T_RV = "Whenever a potential retest is detected, the indicator knows that a retest is about to happen. In that given situation, this input grants the ability to raise the limit on how many bars are allowed to be actively checked while a potential retest event is active.\n\nExample, if you see the potential retest label, how many bars do you want that potential retest label to be active for to eventually confirm a retest? This system was implemented to prevent retest alerts from going off 10+ bars later from the potential retest point leading to inaccurate results.";
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback Range", defval: 20, min: 1, tooltip: "How many bars for a pivot event to occur.", group: G_SR },
  { id: "retSince", type: "int", title: "Bars Since Breakout", defval: 2, min: 1, tooltip: "How many bars since breakout in order to detect a retest.", group: G_SR },
  { id: "retValid", type: "int", title: "Retest Detection Limiter", defval: 2, min: 1, tooltip: T_RV, group: G_SR },
  { id: "breakout", type: "bool", title: "Breakouts", defval: true, group: G_C },
  { id: "retest", type: "bool", title: "Retests", defval: true, group: G_C },
  { id: "repType", type: "string", title: "Repainting", defval: "On", options: ["On", "Off: Candle Confirmation", "Off: High & Low"], tooltip: T_R, group: G_C },
  { id: "outline", type: "string", title: "Outline", defval: "dotted", options: ["dotted", "dashed", "solid"], group: G_ST },
  { id: "extend", type: "string", title: "Extend", defval: "none", options: ["none", "right", "left", "both"], group: G_ST },
  { id: "labelType", type: "string", title: "Label Type", defval: "Full", options: ["Full", "Simple"], group: G_ST },
  { id: "labelSize", type: "string", title: "Label Size", defval: "small", options: ["tiny", "small", "normal", "large", "huge"], group: G_ST },
  { id: "supportColor", type: "color", title: "Support", defval: "#FF5252", inline: "Color", group: G_ST },
  { id: "resistanceColor", type: "color", title: "Resistance", defval: "#089981", inline: "Color", group: G_ST },
  { id: "overrideTextColor", type: "bool", title: "Override Text Color ", defval: false, inline: "Override", group: G_ST },
  { id: "textColor", type: "color", title: "", defval: "#FFFFFF", inline: "Override", group: G_ST }
];
var plotConfig = [];
var metadata = {
  title: "Breaks and Retests [HG]",
  shortTitle: "Breaks and Retests [HG]",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var Live = class {
  items = [];
  add(o) {
    this.items.push(o);
    if (this.items.length > MAX_OBJECTS + 5) {
      for (const old of this.items.splice(0, this.items.length - MAX_OBJECTS))
        old.deleted = true;
    }
    return o;
  }
  delete(o) {
    if (!o || o.deleted)
      return;
    o.deleted = true;
    this.items.splice(this.items.indexOf(o), 1);
  }
};
var newRetest = () => ({ occurred: false, prevActive: false, eventY2: NaN, retValue: NaN, since: NaN, potential: [] });
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const bb = cfg.lookback;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const rTon = cfg.repType === "On";
  const rTcc = cfg.repType === "Off: Candle Confirmation";
  const rThv = cfg.repType === "Off: High & Low";
  const simple = cfg.labelType === "Simple";
  const breakText = simple ? "Br" : "Break";
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const close = bars.map((b) => b.close);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const fixnan = (a) => {
    let lastValue = NaN;
    return a.map((v) => {
      if (!Number.isNaN(v))
        lastValue = v;
      return lastValue;
    });
  };
  const pl = fixnan(A(ta.pivotlow(S(low), bb, bb)));
  const ph = fixnan(A(ta.pivothigh(S(high), bb, bb)));
  const changed = (a, i) => {
    const d = a[i] - at(a, i - 1);
    return !Number.isNaN(d) && d !== 0;
  };
  const sTopA = new Array(n).fill(NaN);
  const sBotA = new Array(n).fill(NaN);
  const rTopA = new Array(n).fill(NaN);
  const rBotA = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      sTopA[i] = sTopA[i - 1];
      sBotA[i] = sBotA[i - 1];
      rTopA[i] = rTopA[i - 1];
      rBotA[i] = rBotA[i - 1];
    }
    if (changed(pl, i)) {
      sTopA[i] = gt(at(low, i - bb - 1), at(low, i - bb + 1)) ? at(low, i - bb + 1) : at(low, i - bb - 1);
      sBotA[i] = pl[i];
    }
    if (changed(ph, i)) {
      rTopA[i] = ph[i];
      rBotA[i] = gt(at(high, i - bb - 1), at(high, i - bb + 1)) ? at(high, i - bb - 1) : at(high, i - bb + 1);
    }
  }
  const B = (s) => s.toArray().map((v) => Boolean(v));
  const cuClose = B(ta.crossunder(S(close), S(sBotA)));
  const cuLow = B(ta.crossunder(S(low), S(sBotA)));
  const coClose = B(ta.crossover(S(close), S(rTopA)));
  const coHigh = B(ta.crossover(S(high), S(rTopA)));
  const boxes = new Live();
  const labels = new Live();
  const newLabel = (x, y, text, col, style) => labels.add({
    x,
    y,
    text,
    color: String(color.new(col, 50)),
    textColor: cfg.overrideTextColor ? cfg.textColor : col,
    style,
    deleted: false
  });
  let sBox = null;
  let rBox = null;
  let sBreak = false;
  let rBreak = false;
  let sinceNaS = NaN;
  let sinceNaR = NaN;
  const retestR = newRetest();
  const retestS = newRetest();
  const flags = alertConditions.map(() => new Array(n).fill(false));
  const alertCalls = [];
  for (let i = 0; i < n; i++) {
    const confirmed = i < n - 1 || lastConfirmed;
    const chPl = changed(pl, i);
    const chPh = changed(ph, i);
    const prevSBox = sBox;
    const prevRBox = rBox;
    const drawBox = (old, top, bottom, col) => {
      if (old && !old.deleted) {
        old.right = i - bb;
        old.extend = "none";
      }
      return boxes.add({ left: i - bb, top, right: i, bottom, color: col, extend: cfg.extend, deleted: false });
    };
    if (chPl)
      sBox = drawBox(sBox, sTopA[i], sBotA[i], cfg.supportColor);
    if (chPh)
      rBox = drawBox(rBox, rTopA[i], rBotA[i], cfg.resistanceColor);
    const sTop = sTopA[i];
    const sBot = sBotA[i];
    const rTop = rTopA[i];
    const rBot = rBotA[i];
    if (confirmed) {
      if (sBox && !sBox.deleted)
        sBox.right = i + 5;
      if (rBox && !rBox.deleted)
        rBox.right = i + 5;
    }
    const cu = rTon ? cuClose[i] : rThv ? cuLow[i] : rTcc ? cuClose[i] && confirmed : false;
    const co = rTon ? coClose[i] : rThv ? coHigh[i] : rTcc ? coClose[i] && confirmed : false;
    if (cu && !sBreak) {
      sBreak = true;
      if (cfg.breakout)
        newLabel(i, sBot, breakText, cfg.supportColor, "label_upper_right");
    } else if (co && !rBreak) {
      rBreak = true;
      if (cfg.breakout)
        newLabel(i, rTop, breakText, cfg.resistanceColor, "label_lower_right");
    }
    if (chPl) {
      if (!sBreak)
        boxes.delete(prevSBox);
      sBreak = false;
    }
    if (chPh) {
      if (!rBreak)
        boxes.delete(prevRBox);
      rBreak = false;
    }
    sinceNaS = !sBreak ? 0 : sinceNaS + 1;
    sinceNaR = !rBreak ? 0 : sinceNaR + 1;
    const sOn = sinceNaS > cfg.retSince;
    const rOn = sinceNaR > cfg.retSince;
    const h = high[i];
    const l = low[i];
    const c = close[i];
    const s1 = sOn && ge(h, sTop) && le(c, sBot);
    const s2 = sOn && ge(h, sTop) && ge(c, sBot) && le(c, sTop);
    const s3 = sOn && ge(h, sBot) && le(h, sTop);
    const s4 = sOn && ge(h, sBot) && le(h, sTop) && lt(c, sBot);
    const r1 = rOn && le(l, rBot) && ge(c, rTop);
    const r2 = rOn && le(l, rBot) && le(c, rTop) && ge(c, rBot);
    const r3 = rOn && le(l, rTop) && ge(l, rBot);
    const r4 = rOn && le(l, rTop) && ge(l, rBot) && gt(c, rTop);
    const retestEvent = (st, active, y1, y2, col, style, isPh) => {
      if (!cfg.retest)
        return [false, false];
      let retEvent = active && !st.prevActive;
      st.prevActive = active;
      if (retEvent)
        st.eventY2 = y2[i];
      if (isPh ? lt(y2[i], st.eventY2) : gt(y2[i], st.eventY2))
        retEvent = active;
      if (retEvent)
        st.retValue = y1[i];
      st.since = retEvent ? 0 : st.since + 1;
      const retSince = st.since;
      if (retEvent) {
        st.occurred = false;
        st.potential.push(newLabel(i, y2[i], simple ? "P. Re" : "Potential Retest", col, style));
      }
      if (st.potential.length === 2) {
        labels.delete(st.potential[0]);
        st.potential.shift();
      }
      const price = isPh ? rTon || rTcc ? c : h : rTon || rTcc ? c : l;
      const cond = isPh ? ge(price, st.retValue) : le(price, st.retValue);
      const retConditions = rTon ? cond : rThv ? cond : rTcc ? cond && confirmed : false;
      const retValid = retSince > 0 && retSince <= cfg.retValid && retConditions && !st.occurred;
      if (retValid) {
        newLabel(i - retSince, y2[i - retSince], simple ? "Re" : "Retest", col, style);
        st.occurred = true;
      }
      if (retValid || retSince > cfg.retValid) {
        if (st.potential.length === 0)
          throw new Error("Index 0 is out of bounds, array size is 0");
        labels.delete(st.potential[0]);
      }
      if ((isPh ? chPh : chPl) && st.occurred) {
        const old = isPh ? prevRBox : prevSBox;
        if (old && !old.deleted)
          old.right = i - retSince;
        st.occurred = false;
      }
      return [retValid, retEvent];
    };
    const [rRetValid, rRetEvent] = retestEvent(retestR, r1 || r2 || r3 || r4, high, low, cfg.resistanceColor, "label_upper_left", true);
    const [sRetValid, sRetEvent] = retestEvent(retestS, s1 || s2 || s3 || s4, low, high, cfg.supportColor, "label_lower_left", false);
    const now = [chPl, chPh, sinceNaS === 1, sinceNaR === 1, sRetValid, sRetEvent, rRetValid, rRetEvent];
    now.forEach((v, k) => {
      flags[k][i] = v;
      if (v)
        alertCalls.push({ time: bars[i].time, message: alertConditions[k].title, freq: "once_per_bar" });
    });
  }
  const interval = barInterval(bars);
  const X = (index) => barTime(bars, index, interval);
  const size = cfg.labelSize;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: boxes.items.map((b) => ({
      time1: X(b.left),
      price1: b.top,
      time2: X(b.right),
      price2: b.bottom,
      borderColor: b.color,
      bgColor: String(color.new(b.color, 90)),
      borderStyle: cfg.outline,
      extend: b.extend
    })),
    labels: labels.items.map((lb) => ({
      time: X(lb.x),
      price: lb.y,
      text: lb.text,
      color: lb.color,
      textColor: lb.textColor,
      style: lb.style,
      size
    })),
    alerts: alertStates(alertConditions, bars, flags),
    alertCalls
  };
}
var alertConditions = [
  { id: "alert0", title: "New Support Level", message: "Alert Fired!" },
  { id: "alert1", title: "New Resistance Level", message: "Alert Fired!" },
  { id: "alert2", title: "Support Breakout", message: "Alert Fired!" },
  { id: "alert3", title: "Resistance Breakout", message: "Alert Fired!" },
  { id: "alert4", title: "Support Retest", message: "Alert Fired!" },
  { id: "alert5", title: "Potential Support Retest", message: "Alert Fired!" },
  { id: "alert6", title: "Resistance Retest", message: "Alert Fired!" },
  { id: "alert7", title: "Potential Resistance Retest", message: "Alert Fired!" }
];
var SupportResistanceWithBreaksAndRetests = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  SupportResistanceWithBreaksAndRetests,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
