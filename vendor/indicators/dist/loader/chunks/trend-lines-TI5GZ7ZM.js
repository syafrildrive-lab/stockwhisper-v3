import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-lines.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lb: 30,
  rb: 30,
  showpivot: true,
  chdashed: true,
  ucolor: "#00E676",
  dcolor: "#FF5252"
};
var inputConfig = [
  { id: "lb", type: "int", title: "Left Bars", defval: 30, min: 1 },
  { id: "rb", type: "int", title: "Right Bars", defval: 30, min: 1 },
  { id: "showpivot", type: "bool", title: "Show Pivot Points", defval: true },
  { id: "chdashed", type: "bool", title: "Show Old Line as Dashed", defval: true },
  { id: "ucolor", type: "color", title: "Uptrend line color", defval: "#00E676" },
  { id: "dcolor", type: "color", title: "Downtrend line color", defval: "#FF5252" }
];
var plotConfig = [];
var metadata = {
  title: "Trend Lines",
  shortTitle: "Trend Lines",
  overlay: true
};
var MAX_LINES = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nonZero = (x) => !isNaN(x) && Math.abs(x) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lb = Math.trunc(cfg.lb);
  const rb = Math.trunc(cfg.rb);
  const mb = lb + rb + 1;
  const labelColor = String(color.new("#FFFFFF", 100));
  const newLine = (lines, l) => {
    const o = { ...l, deleted: false };
    lines.push(o);
    if (lines.length > MAX_LINES + 5)
      for (const old of lines.splice(0, lines.length - MAX_LINES))
        old.deleted = true;
    return o;
  };
  const sideBar = (s, sd, isTop, i, bars, p, last) => {
    const price = (j) => j >= 0 ? isTop ? bars[j].high : bars[j].low : NaN;
    const css = isTop ? cfg.dcolor : cfg.ucolor;
    const isPivot = nonZero(p);
    const sinceBefore = sd.since;
    sd.since = isPivot ? 1 : (isNaN(sinceBefore) ? 0 : sinceBefore) + 1;
    const angleBefore = sd.angle;
    if (isPivot && cfg.showpivot) {
      const time = barTime(bars, i - rb);
      s.markers.push(isTop ? { time, position: "aboveBar", shape: "labelDown", color: labelColor, text: "H", textColor: "#FF5252" } : { time, position: "belowBar", shape: "labelUp", color: labelColor, text: "L", textColor: "#00E676" });
    }
    if (isNaN(last) || isNaN(p))
      return;
    let line = null;
    const lineBefore = sd.lineBefore;
    if (isTop ? gt(last, p) : lt(last, p)) {
      const y1 = price(i - sinceBefore - rb);
      const y2 = price(i - rb);
      line = newLine(s.vars.lines, { x1: i - sinceBefore - rb, y1, x2: i - rb, y2, color: css, extend: "right", dashed: false });
      sd.angle = (y1 - y2) / sinceBefore;
      const flatter = isTop ? lt(sd.angle, angleBefore) : gt(sd.angle, angleBefore);
      const steeper = isTop ? gt(sd.angle, angleBefore) : lt(sd.angle, angleBefore);
      if (flatter && nonZero(angleBefore) && lineBefore && !lineBefore.deleted)
        lineBefore.extend = "none";
      if (steeper && nonZero(angleBefore))
        line.extend = "none";
    }
    if (isTop ? !gt(last, p) : !lt(last, p))
      sd.angle = 0;
    if (cfg.chdashed && lineBefore && !lineBefore.deleted)
      lineBefore.dashed = true;
    sd.lineBefore = line;
  };
  return {
    init() {
      const ph = new PivotStep(lb, rb, true);
      const pl = new PivotStep(lb, rb, false);
      const ltop = taStep.valuewhen(1);
      const lbot = taStep.valuewhen(1);
      const side = () => ({ since: NaN, angle: NaN, lineBefore: null });
      const s = {
        ph,
        pl,
        ltop,
        lbot,
        markers: [],
        steps: [ph, pl, ltop, lbot],
        vars: { lines: [], top: side(), bot: side() },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    copyVars(v) {
      const copies = /* @__PURE__ */ new Map();
      const lines = v.lines.map((l) => {
        const c = { ...l };
        copies.set(l, c);
        return c;
      });
      const side = (sd) => ({
        since: sd.since,
        angle: sd.angle,
        lineBefore: sd.lineBefore ? copies.get(sd.lineBefore) ?? sd.lineBefore : null
      });
      return { lines, top: side(v.top), bot: side(v.bot) };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const isHigh = !Number.isNaN(s.ph.step(i, b.high));
      const isLow = !Number.isNaN(s.pl.step(i, b.low));
      const top = i >= mb && !isNaN(bars[i - mb].high) && isHigh ? bars[i - rb].high : NaN;
      const bot = i >= mb && !isNaN(bars[i - mb].low) && isLow ? bars[i - rb].low : NaN;
      const ltop = s.ltop.step(nonZero(top) ? 1 : 0, top);
      const lbot = s.lbot.step(nonZero(bot) ? 1 : 0, bot);
      sideBar(s, s.vars.top, true, i, bars, top, ltop);
      sideBar(s, s.vars.bot, false, i, bars, bot, lbot);
    },
    result(s, bars) {
      const markers = s.markers.slice().sort((a, b) => a.time - b.time);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers,
        // a line with an na coordinate is not drawn
        lines: s.vars.lines.filter((l) => !isNaN(l.y1) && !isNaN(l.y2) && !isNaN(l.x1)).map((l) => ({
          time1: barTime(bars, l.x1),
          price1: l.y1,
          time2: barTime(bars, l.x2),
          price2: l.y2,
          color: l.color,
          extend: l.extend,
          ...l.dashed ? { style: "dashed" } : {}
        }))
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
var TrendLines = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendLines,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
