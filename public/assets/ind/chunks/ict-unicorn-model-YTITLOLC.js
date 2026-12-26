import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ict-unicorn-model.ts
import { ta, color, Series } from "oakscriptjs";
var defaultInputs = {
  len: 10,
  iBull: true,
  colBl: "#089981",
  iBear: true,
  colBr: "#F23645",
  combine: false,
  risk: 1,
  reward: 1,
  trail: false,
  lenS: 5,
  showTargets: true,
  colRisk: "rgba(120, 123, 134, 0.2)",
  colReward: "rgba(91, 156, 246, 0.2)"
};
var inputConfig = [
  { id: "len", type: "int", title: "Swings", defval: 10, group: "Unicorn" },
  { id: "iBull", type: "bool", title: "Bull", defval: true, inline: "bl", group: "Unicorn" },
  { id: "colBl", type: "color", title: "", defval: "#089981", inline: "bl", group: "Unicorn" },
  { id: "iBear", type: "bool", title: "Bear", defval: true, inline: "br", group: "Unicorn" },
  { id: "colBr", type: "color", title: "", defval: "#F23645", inline: "br", group: "Unicorn" },
  { id: "combine", type: "bool", title: "Combine", defval: false, group: "Unicorn" },
  { id: "risk", type: "float", title: "Risk/Reward", defval: 1, step: 0.1, inline: "r", group: "Targets" },
  { id: "reward", type: "float", title: ":", defval: 1, step: 0.1, inline: "r", group: "Targets" },
  { id: "trail", type: "bool", title: "Trailing Stop", defval: false, inline: "ts", group: "Targets" },
  { id: "lenS", type: "int", title: "", defval: 5, min: 3, max: 10, inline: "ts", group: "Targets" },
  { id: "showTargets", type: "bool", title: "Target Areas", defval: true, inline: "target_css", group: "Targets" },
  { id: "colRisk", type: "color", title: "", defval: "rgba(120, 123, 134, 0.2)", inline: "target_css", group: "Targets" },
  { id: "colReward", type: "color", title: "", defval: "rgba(91, 156, 246, 0.2)", inline: "target_css", group: "Targets" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#089981", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Plot", color: "#F23645", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "ICT Unicorn Model [LuxAlgo]",
  shortTitle: "LuxAlgo - ICT Unicorn Model",
  overlay: true
};
var MAX_OBJECTS = 500;
var ZZ_SIZE = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = Math.trunc(cfg.len);
  const lenS = Math.trunc(cfg.lenS);
  const lenL = 1;
  const { combine, trail, showTargets, colBl, colBr } = cfg;
  const rr = cfg.reward / cfg.risk;
  const minGap = len > 1 ? 1 : 0;
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const atrArr = ta.atr(bars, 14).toArray();
  const phArr = ta.pivothigh(highS, len, lenL).toArray();
  const plArr = ta.pivotlow(lowS, len, lenL).toArray();
  const phTsLArr = ta.pivothigh(highS, lenS, lenS).toArray();
  const plTsLArr = ta.pivotlow(lowS, lenS, lenS).toArray();
  const CHART_FG = foregroundColorOf(chart);
  const fg50 = String(color.new(CHART_FG, 50));
  const fg65 = String(color.new(CHART_FG, 65));
  const fg97 = String(color.new(CHART_FG, 97));
  const fg100 = String(color.new(CHART_FG, 100));
  const DEFAULT_BLUE = "#2962FF";
  const limit = (list) => {
    if (list.length > MAX_OBJECTS + 5)
      for (const old of list.splice(0, list.length - MAX_OBJECTS))
        old.deleted = true;
  };
  const boxes = [];
  const lines = [];
  const labels = [];
  const newBox = (left, top, right, bottom, border, bg) => {
    const o = { left, top, right, bottom, border, bg, deleted: false };
    boxes.push(o);
    limit(boxes);
    return o;
  };
  const newLine = (x1, y1, x2, y2, css, style) => {
    const o = { x1, y1, x2, y2, color: css, style, deleted: false };
    lines.push(o);
    limit(lines);
    return o;
  };
  const newLabel = (x2, y2, text, textColor, css) => {
    const o = { x: x2, y: y2, text, textColor, color: css, deleted: false };
    labels.push(o);
    limit(labels);
    return o;
  };
  const remove = (list, o) => {
    if (!o || o.deleted)
      return;
    o.deleted = true;
    list.splice(list.indexOf(o), 1);
  };
  const live = (o) => o && !o.deleted ? o : null;
  const placeholder = () => ({
    box: newBox(NaN, 0, 0, NaN, DEFAULT_BLUE, DEFAULT_BLUE),
    fvg: newBox(NaN, 0, 0, NaN, DEFAULT_BLUE, DEFAULT_BLUE),
    risk: newBox(NaN, 0, 0, NaN, DEFAULT_BLUE, DEFAULT_BLUE),
    reward: newBox(NaN, 0, 0, NaN, DEFAULT_BLUE, DEFAULT_BLUE),
    lT: newLine(NaN, 0, 0, NaN, DEFAULT_BLUE, "solid"),
    lB: newLine(NaN, 0, 0, NaN, DEFAULT_BLUE, "solid"),
    sl: newLine(NaN, 0, 0, NaN, DEFAULT_BLUE, "solid"),
    linSL: newLine(NaN, 0, 0, NaN, DEFAULT_BLUE, "solid"),
    labC: newLabel(NaN, NaN, "", "#FFFFFF", DEFAULT_BLUE),
    active: false,
    isTaR: false,
    trig: false,
    swing: NaN,
    taR: NaN,
    tsL: NaN
  });
  const removeUnicorn = (u) => {
    u.active = false;
    u.swing = NaN;
    u.taR = NaN;
    remove(boxes, u.fvg);
    remove(lines, u.linSL);
    remove(lines, u.lT);
    remove(lines, u.lB);
    remove(lines, u.sl);
    remove(labels, u.labC);
    const box = live(u.box);
    if (box)
      box.bg = "transparent";
  };
  const zzD = new Array(ZZ_SIZE).fill(0);
  const zzX = new Array(ZZ_SIZE).fill(0);
  const zzY = new Array(ZZ_SIZE).fill(NaN);
  const inOut = (d, x2, y2) => {
    zzD.unshift(d);
    zzX.unshift(x2);
    zzY.unshift(y2);
    zzD.pop();
    zzX.pop();
    zzY.pop();
  };
  let aUniBl = [];
  let aUniBr = [];
  let x = 0;
  let y = 0;
  let z = 0;
  let prevSwingBl = NaN;
  let prevSwingBr = NaN;
  let ranBl = -2;
  let ranBr = -2;
  const tsLSwitch = { bl: { bar: -2, value: NaN }, br: { bar: -2, value: NaN } };
  let prevPlotBl = NaN;
  let prevPlotBr = NaN;
  const plot0 = [];
  const plot1 = [];
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const O = (i) => i >= 0 ? bars[i].open : NaN;
  const C = (i) => i >= 0 ? bars[i].close : NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (i === 0) {
      newLine(NaN, NaN, NaN, NaN, DEFAULT_BLUE, "solid");
      const bl = placeholder();
      aUniBl = [bl, bl];
      const br = placeholder();
      aUniBr = [br, br];
    }
    const atr = atrArr[i] ?? NaN;
    const ph = phArr[i] ?? NaN;
    const pl = plArr[i] ?? NaN;
    const phTsL = phTsLArr[i] ?? NaN;
    const plTsL = plTsLArr[i] ?? NaN;
    const firstBl = aUniBl[0];
    const firstBr = aUniBr[0];
    const secndBl = aUniBl[1];
    const secndBr = aUniBr[1];
    const chSBl = ne(firstBl.swing, prevSwingBl);
    const chSBr = ne(firstBr.swing, prevSwingBr);
    prevSwingBl = firstBl.swing;
    prevSwingBr = firstBr.swing;
    if (!isNaN(ph)) {
      const dr = zzD[0];
      const cy = zzY[0];
      const dx = i - lenL;
      const dy = H(i - lenL);
      if (dr < 1)
        inOut(1, dx, dy);
      else if (dr === 1 && gt(ph, cy)) {
        zzX[0] = dx;
        zzY[0] = dy;
      }
    }
    if (!isNaN(pl)) {
      const dr = zzD[0];
      const cy = zzY[0];
      const dx = i - lenL;
      const dy = L(i - lenL);
      if (dr > -1)
        inOut(-1, dx, dy);
      else if (dr === -1 && lt(pl, cy)) {
        zzX[0] = dx;
        zzY[0] = dy;
      }
    }
    const Ax = zzX[3];
    const Ay = zzY[3];
    const Bx = zzX[2];
    const By = zzY[2];
    const Cx = zzX[1];
    const Cy = zzY[1];
    const Dx = zzX[0];
    const dir = zzD[0];
    if (firstBl.active) {
      const activeBefore = ranBl === i - 1;
      ranBl = i;
      if (combine || !activeBefore || chSBl) {
        if (!secndBl.trig)
          removeUnicorn(secndBl);
      }
      if (!firstBl.trig && lt(b.close, live(firstBl.fvg)?.bottom ?? NaN))
        removeUnicorn(firstBl);
    }
    if (firstBr.active) {
      const activeBefore = ranBr === i - 1;
      ranBr = i;
      if (combine || !activeBefore || chSBr) {
        if (!secndBr.trig)
          removeUnicorn(secndBr);
      }
      if (!firstBr.trig && gt(b.close, live(firstBr.fvg)?.top ?? NaN))
        removeUnicorn(firstBr);
    }
    if (i - lenL === Dx) {
      const spaced = Dx - Cx > minGap && Cx - Bx > minGap && Bx - Ax > minGap;
      const reset = (other) => {
        if (!other.trig)
          removeUnicorn(other);
        other.active = false;
        other.taR = NaN;
        other.tsL = NaN;
        other.swing = NaN;
      };
      const create = (list, fvgBar, fvgTop, fvgBottom, css) => {
        list.unshift({
          box: newBox(x, y, fvgBar, z, fg100, fg97),
          fvg: newBox(fvgBar, fvgTop, i - 1, fvgBottom, "transparent", String(color.new(css, 75))),
          risk: null,
          reward: null,
          lT: newLine(x, y, i - 1, y, fg50, "dashed"),
          lB: newLine(x, z, i - 1, z, fg50, "dashed"),
          sl: newLine(Cx, Cy, Cx, Cy, fg65, "dotted"),
          linSL: null,
          labC: null,
          active: true,
          isTaR: false,
          trig: false,
          swing: Cy,
          taR: NaN,
          tsL: NaN
        });
      };
      if (dir < 1 && cfg.iBear && lt(C(i - lenL), By) && gt(Cy, Ay) && spaced) {
        for (let k = 0; k <= 4; k++) {
          if (lt(C(Bx - k), O(Bx - k))) {
            x = Bx - k;
            y = H(Bx - k);
            z = L(Bx - k);
            break;
          }
        }
        for (let j = 0; j <= i - Cx; j++) {
          const fvgT = L(i - j - 2);
          const fvgB = H(i - j);
          if (lt(fvgB, fvgT) && (lt(fvgT, y) && gt(fvgT, z) || lt(fvgB, y) && gt(fvgB, z)) && gt(fvgT - fvgB, atr * 0.05)) {
            if (ne(y, live(firstBr.box)?.top ?? NaN))
              create(aUniBr, i - j - 2, fvgT, fvgB, colBr);
            if (!combine)
              reset(firstBl);
            break;
          }
        }
      }
      if (dir > -1 && cfg.iBull && gt(C(i - lenL), By) && lt(Cy, Ay) && spaced) {
        for (let k = 0; k <= 4; k++) {
          if (gt(C(Bx - k), O(Bx - k))) {
            x = Bx - k;
            y = H(Bx - k);
            z = L(Bx - k);
            break;
          }
        }
        for (let j = 0; j <= i - Cx; j++) {
          const fvgB = H(i - j - 2);
          const fvgT = L(i - j);
          if (lt(fvgB, fvgT) && (lt(fvgT, y) && gt(fvgT, z) || lt(fvgB, y) && gt(fvgB, z)) && gt(fvgT - fvgB, atr * 0.05)) {
            if (ne(y, live(firstBl.box)?.top ?? NaN))
              create(aUniBl, i - j - 2, fvgT, fvgB, colBl);
            if (!combine)
              reset(firstBr);
            break;
          }
        }
      }
    }
    const manage = (first, bear) => {
      const risk = live(first.risk);
      if (risk)
        risk.right = i + 1;
      const reward = live(first.reward);
      if (reward)
        reward.right = i + 1;
      const fvg = live(first.fvg);
      const rgt = fvg ? fvg.right : NaN;
      const top = live(first.lT)?.y2 ?? NaN;
      const btm = live(first.lB)?.y2 ?? NaN;
      const isStop = bear ? gt(b.high, first.swing) : lt(b.low, first.swing);
      if (isStop) {
        if (showTargets)
          first.linSL = newLine(rgt, first.swing, i, first.swing, fg50, "solid");
        first.active = false;
        first.taR = NaN;
        first.tsL = NaN;
        first.swing = NaN;
      }
      if (!first.trig && fvg)
        fvg.right = i - 1;
      if (first.isTaR) {
        if (bear ? lt(b.low, first.taR) : gt(b.high, first.taR)) {
          if (showTargets)
            newLine(rgt, first.taR, i, first.taR, fg50, "solid");
          first.isTaR = false;
          first.active = false;
          first.taR = NaN;
          first.tsL = NaN;
        }
        if (trail) {
          const hist = bear ? tsLSwitch.br : tsLSwitch.bl;
          const tsLBefore = hist.bar === i - 1 ? hist.value : NaN;
          hist.bar = i;
          hist.value = first.tsL;
          const close1 = C(i - 1);
          if (bear ? gt(close1, tsLBefore) : lt(close1, tsLBefore))
            first.tsL = NaN;
          const pivot = bear ? phTsL : plTsL;
          if (!isNaN(pivot))
            first.tsL = bear ? Math.min(first.tsL, pivot) : Math.max(first.tsL, pivot);
        }
      } else {
        const bodyTop = Math.max(C(i - 1), O(i - 1));
        const bodyBtm = Math.min(C(i - 1), O(i - 1));
        const trigger = bear ? lt(b.close, btm) && gt(b.open, btm) && lt(b.open, top) && gt(bodyTop, btm) && lt(bodyBtm, top) : gt(b.close, top) && lt(b.open, top) && gt(b.open, btm) && lt(bodyBtm, top) && gt(bodyTop, btm);
        if (trigger) {
          newLabel(i, bear ? b.high : b.low, "\u25CF", bear ? colBr : colBl, "transparent");
          first.trig = true;
          first.isTaR = true;
          for (const l of [first.sl, first.lT, first.lB]) {
            const line = live(l);
            if (line)
              line.x2 = i;
          }
          if (fvg)
            fvg.right = i;
          const edge = bear ? btm : top;
          const diff = bear ? (first.swing - btm) * rr : (top - first.swing) * rr;
          first.taR = bear ? btm - diff : top + diff;
          first.tsL = first.swing;
          if (showTargets) {
            first.risk = newBox(i, first.swing, i + 1, edge, "transparent", cfg.colRisk);
            first.reward = newBox(i, edge, i + 1, bear ? btm - diff : top + diff, "transparent", cfg.colReward);
          }
        }
      }
    };
    if (firstBr.active)
      manage(firstBr, true);
    if (firstBl.active)
      manage(firstBl, false);
    const tsLBl = firstBl.tsL;
    const tsLBr = firstBr.tsL;
    plot0.push(trail && (ge(tsLBl, prevPlotBl) || isNaN(prevPlotBl)) ? tsLBl : NaN);
    plot1.push(trail && (ge(prevPlotBr, tsLBr) || isNaN(prevPlotBr)) ? tsLBr : NaN);
    prevPlotBl = tsLBl;
    prevPlotBr = tsLBr;
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const P = (values, css) => values.map((value, i) => ({ time: bars[i].time, value, color: css }));
  const drawn = (...v) => v.every((value) => !isNaN(value));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: P(plot0, colBl), plot1: P(plot1, colBr) },
    // an object with an na coordinate is not drawn
    boxes: boxes.filter((o) => drawn(o.left, o.top, o.right, o.bottom)).map((o) => ({
      time1: T(o.left),
      price1: o.top,
      time2: T(o.right),
      price2: o.bottom,
      bgColor: o.bg,
      borderColor: o.border
    })),
    lines: lines.filter((o) => drawn(o.x1, o.y1, o.x2, o.y2)).map((o) => ({
      time1: T(o.x1),
      price1: o.y1,
      time2: T(o.x2),
      price2: o.y2,
      color: o.color,
      ...o.style !== "solid" ? { style: o.style } : {}
    })),
    labels: labels.filter((o) => drawn(o.x, o.y)).map((o) => ({
      time: T(o.x),
      price: o.y,
      text: o.text,
      color: o.color,
      textColor: o.textColor,
      style: "label_center",
      size: "tiny"
    }))
  };
}
var IctUnicornModel = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IctUnicornModel,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
