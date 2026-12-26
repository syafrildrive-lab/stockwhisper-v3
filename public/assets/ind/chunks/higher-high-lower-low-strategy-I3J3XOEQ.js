import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/higher-high-lower-low-strategy.ts
var LIME = "#00E676";
var RED = "#FF5252";
var BLUE = "#2196F3";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var defaultInputs = {
  lb: 5,
  rb: 5,
  showSupRes: true,
  supCol: LIME,
  resCol: RED,
  srLineStyle: "dot",
  srLineWidth: 3,
  changeBarCol: true,
  bColUp: BLUE,
  bColDn: BLACK
};
var inputConfig = [
  { id: "lb", type: "int", title: "Left Bars", defval: 5, min: 1 },
  { id: "rb", type: "int", title: "Right Bars", defval: 5, min: 1 },
  { id: "showSupRes", type: "bool", title: "Support/Resistance", defval: true, inline: "srcol" },
  { id: "supCol", type: "color", title: "", defval: LIME, inline: "srcol" },
  { id: "resCol", type: "color", title: "", defval: RED, inline: "srcol" },
  { id: "srLineStyle", type: "string", title: "Line Style/Width", defval: "dot", options: ["sol", "dsh", "dot"], inline: "style" },
  { id: "srLineWidth", type: "int", title: "", defval: 3, min: 1, max: 5, inline: "style" },
  { id: "changeBarCol", type: "bool", title: "Change Bar Color", defval: true, inline: "bcol" },
  { id: "bColUp", type: "color", title: "", defval: BLUE, inline: "bcol" },
  { id: "bColDn", type: "color", title: "", defval: BLACK, inline: "bcol" }
];
var plotConfig = [];
var metadata = {
  title: "Higher High Lower Low Strategy",
  shortTitle: "Higher High Lower Low Strategy",
  overlay: true
};
var MAX_LINES = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => gt(a, b) || eq(a, b);
var le = (a, b) => lt(a, b) || eq(a, b);
var ne = (a, b) => gt(a, b) || lt(a, b);
var truthy = (v) => !isNaN(v) && v !== 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lb = Math.trunc(cfg.lb);
  const rb = Math.trunc(cfg.rb);
  const history = (h, k, v) => {
    if (truthy(v)) {
      h[k * 2] = h[k * 2 + 1];
      h[k * 2 + 1] = v;
    }
    return h[k * 2];
  };
  const past = (arr, i, k) => i - k >= 0 && k >= 0 ? arr[i - k] : NaN;
  const findPrevious = (s, i) => {
    const { hlArr, zzArr } = s;
    const hl = hlArr[i];
    const locs = [0, 0, 0, 0];
    let xx = 0;
    const scan = (from, kind, slot, keep) => {
      const step = from <= 1e3 ? 1 : -1;
      for (let x = from; step > 0 ? x <= 1e3 : x >= 1e3; x += step) {
        const z = past(zzArr, i, x);
        if (past(hlArr, i, x) === kind && !isNaN(z)) {
          locs[slot] = z;
          if (keep)
            xx = x + 1;
          break;
        }
      }
    };
    const other = hl === 1 ? -1 : 1;
    scan(1, other, 0, true);
    scan(xx, hl, 1, true);
    scan(xx, other, 2, true);
    scan(xx, hl, 3, false);
    return locs;
  };
  const newLine = (v, x1, x2, y, css) => {
    const { lines } = v;
    const o = { x1, x2, y, color: css, extendRight: true, deleted: false };
    lines.push(o);
    if (lines.length > MAX_LINES + 5) {
      for (let k = 0; k < lines.length && lines.length > MAX_LINES; ) {
        if (lines[k] === v.resLine || lines[k] === v.supLine)
          k++;
        else
          lines.splice(k, 1)[0].deleted = true;
      }
    }
    return o;
  };
  return {
    init() {
      const ph = new PivotStep(lb, rb, true);
      const pl = new PivotStep(lb, rb, false);
      const s = {
        ph,
        pl,
        hlArr: [],
        zzArr: [],
        markers: [],
        barColors: [],
        steps: [ph, pl],
        vars: { hist: new Array(10).fill(NaN), lines: [], resLine: null, supLine: null, res: NaN, sup: NaN, trend: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      s.series = [s.hlArr, s.zzArr];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const h = v.hist;
      const ph = s.ph.step(i, bars[i].high);
      const pl = s.pl.step(i, bars[i].low);
      let hl = truthy(ph) ? 1 : truthy(pl) ? -1 : NaN;
      let zz = truthy(ph) ? ph : truthy(pl) ? pl : NaN;
      const prevDirection = history(h, 0, hl);
      const prevRaw = history(h, 1, zz);
      if (truthy(pl) && hl === -1 && prevDirection === -1 && gt(pl, prevRaw))
        zz = NaN;
      const beforeHighs = history(h, 2, zz);
      if (truthy(ph) && hl === 1 && prevDirection === 1 && lt(ph, beforeHighs))
        zz = NaN;
      const prevPivot = history(h, 3, zz);
      if (hl === -1 && prevDirection === 1 && gt(zz, prevPivot))
        hl = NaN;
      const prevKept = history(h, 4, hl);
      if (hl === 1 && prevKept === -1 && lt(zz, prevPivot))
        hl = NaN;
      if (isNaN(hl))
        zz = NaN;
      s.hlArr[i] = hl;
      s.zzArr[i] = zz;
      let a = NaN, b = NaN, c = NaN, d = NaN, e = NaN;
      if (!isNaN(hl)) {
        [b, c, d, e] = findPrevious(s, i);
        a = zz;
      }
      const on = truthy(zz);
      const isHH = on && gt(a, b) && gt(a, c) && gt(c, b) && gt(c, d);
      const isLL = on && lt(a, b) && lt(a, c) && lt(c, b) && lt(c, d);
      const isHL = on && (ge(a, c) && gt(b, c) && gt(b, d) && gt(d, c) && gt(d, e) || lt(a, b) && gt(a, c) && lt(b, d));
      const isLH = on && (le(a, c) && lt(b, c) && lt(b, d) && lt(d, c) && lt(d, e) || gt(a, b) && lt(a, c) && gt(b, d));
      if (i - rb >= 0) {
        const time = barTime(bars, i - rb);
        if (isHL)
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: LIME, text: "HL", textColor: BLACK });
        if (isHH)
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: LIME, text: "HH", textColor: BLACK });
        if (isLL)
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: RED, text: "LL", textColor: WHITE });
        if (isLH)
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: RED, text: "LH", textColor: WHITE });
      }
      const prevRes = v.res;
      const prevSup = v.sup;
      if (isLH)
        v.res = zz;
      if (isHL)
        v.sup = zz;
      const close = bars[i].close;
      v.trend = gt(close, v.res) ? 1 : lt(close, v.sup) ? -1 : isNaN(v.trend) ? 0 : v.trend;
      if (v.trend === 1 && isHH || v.trend === -1 && isLH)
        v.res = zz;
      if (v.trend === 1 && isHL || v.trend === -1 && isLL)
        v.sup = zz;
      if (cfg.showSupRes) {
        if (ne(v.res, prevRes)) {
          if (v.resLine && !v.resLine.deleted) {
            v.resLine.x2 = i;
            v.resLine.extendRight = false;
          }
          v.resLine = newLine(v, i - rb, i, v.res, cfg.resCol);
        }
        if (ne(v.sup, prevSup)) {
          if (v.supLine && !v.supLine.deleted) {
            v.supLine.x2 = i;
            v.supLine.extendRight = false;
          }
          v.supLine = newLine(v, i - rb, i, v.sup, cfg.supCol);
        }
      }
      if (cfg.changeBarCol)
        s.barColors.push({ time: bars[i].time, color: v.trend === 1 ? cfg.bColUp : cfg.bColDn });
    },
    copyVars(v) {
      const lines = v.lines.map((l) => ({ ...l }));
      const held = (l) => l ? lines[v.lines.indexOf(l)] ?? { ...l } : null;
      return { ...v, hist: v.hist.slice(), lines, resLine: held(v.resLine), supLine: held(v.supLine) };
    },
    result(s, bars) {
      const style = cfg.srLineStyle === "sol" ? "solid" : cfg.srLineStyle === "dsh" ? "dashed" : "dotted";
      const T = (x) => barTime(bars, x);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        lines: s.vars.lines.map((l) => ({
          time1: T(l.x1),
          price1: l.y,
          time2: T(l.x2),
          price2: l.y,
          color: l.color,
          style,
          width: cfg.srLineWidth,
          extend: l.extendRight ? "right" : "none"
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
var HigherHighLowerLowStrategy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HigherHighLowerLowStrategy,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
