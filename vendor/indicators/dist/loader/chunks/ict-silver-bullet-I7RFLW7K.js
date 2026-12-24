import {
  mintickOf,
  symbolTypeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ict-silver-bullet.ts
import { color, timeframe, time as pineTime } from "oakscriptjs";
var defaultInputs = {
  left: 5,
  showSB: true,
  col_SB: "rgba(178, 181, 190, 0.31)",
  choice: "Super-Strict",
  cBullFVG: "rgba(77, 208, 225, 0.38)",
  cBearFVG: "rgba(255, 193, 177, 0.38)",
  extend: true,
  opt: "previous session (similar)",
  cSupLine: "#b22833",
  cResLine: "#3e89fa",
  keep: true,
  showT: false,
  showZZ: false
};
var gSwings = "Swings settings (left)";
var gSB = "Silver Bullet session";
var gFVG = "FVG";
var gTG = "Targets \xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0-\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0 Support/Resistance";
var gShow = "Show";
var inputConfig = [
  { id: "left", type: "int", title: "", defval: 5, min: 1, max: 20, group: gSwings },
  { id: "showSB", type: "bool", title: "Show SB session", defval: true, inline: "SB", group: gSB },
  { id: "col_SB", type: "color", title: "\xA0\xA0\xA0\xA0\xA0", defval: "rgba(178, 181, 190, 0.31)", inline: "SB", group: gSB },
  { id: "choice", type: "string", title: "", defval: "Super-Strict", options: ["All FVG", "Only FVG in the same direction of trend", "Strict", "Super-Strict"], inline: "fvg", group: gFVG },
  { id: "cBullFVG", type: "color", title: "", defval: "rgba(77, 208, 225, 0.38)", inline: "fvg", group: gFVG },
  { id: "cBearFVG", type: "color", title: "", defval: "rgba(255, 193, 177, 0.38)", inline: "fvg", group: gFVG },
  { id: "extend", type: "bool", title: "extend", defval: true, inline: "fvg", group: gFVG },
  { id: "opt", type: "string", title: "", defval: "previous session (similar)", options: ["previous session (any)", "previous session (similar)"], inline: "TG", group: gTG },
  { id: "cSupLine", type: "color", title: "", defval: "#b22833", inline: "TG", group: gTG },
  { id: "cResLine", type: "color", title: "", defval: "#3e89fa", inline: "TG", group: gTG },
  { id: "keep", type: "bool", title: "Keep lines (only in [super-]strict mode)", defval: true, group: gTG },
  { id: "showT", type: "bool", title: "MSS ~ session", defval: false, group: gShow },
  { id: "showZZ", type: "bool", title: "Trend", defval: false, group: gShow }
];
var plotConfig = [];
var metadata = {
  title: "ICT Silver Bullet [LuxAlgo]",
  shortTitle: "LuxAlgo - ICT Silver Bullet",
  overlay: true
};
var TZ = "America/New_York";
var MAX_COUNT = 500;
var MAX_SIZE = 250;
var NA_COLOR = "transparent";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var Live = class {
  list = [];
  add(o) {
    this.list.push(o);
    if (this.list.length > MAX_COUNT + 5)
      for (const old of this.list.splice(0, this.list.length - MAX_COUNT))
        old.dead = true;
    return o;
  }
  del(o) {
    if (!o || o.dead)
      return;
    o.dead = true;
    this.list.splice(this.list.indexOf(o), 1);
  }
};
function copyIctVars(v) {
  const c = structuredClone(v);
  Object.setPrototypeOf(c.lines, Live.prototype);
  Object.setPrototypeOf(c.boxes, Live.prototype);
  return c;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const superstrict = cfg.choice === "Super-Strict";
  const iTrend = cfg.choice !== "All FVG";
  const strict = cfg.choice === "Strict";
  const stricty = superstrict || strict;
  const prev = cfg.opt === "previous session (any)";
  const { showSB, showT, showZZ, keep, cSupLine, cResLine } = cfg;
  const col_SB = cfg.col_SB;
  const zzCss = String(color.new("#2962FF", 50));
  const hiddenCss = String(color.new("#2962FF", 100));
  let ms = false;
  let tfSeconds = NaN;
  let barMs;
  let tfs = 0;
  let MINTICK = 0.01;
  let MIN_TRADE_FRAMEWORK = 0;
  return {
    // the chart timeframe comes from the bar gaps (or the context), the time unit from the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      MINTICK = mintickOf(chart);
      const symbolType = symbolTypeOf(chart);
      MIN_TRADE_FRAMEWORK = symbolType === "forex" ? MINTICK * 15 * 10 : symbolType === "index" || symbolType === "futures" ? MINTICK * 40 : 0;
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const tfName = chartTimeframe(bars, chart);
      tfSeconds = tfName === "" ? NaN : timeframe.in_seconds(tfName);
      barMs = Number.isNaN(tfSeconds) ? void 0 : tfSeconds * 1e3;
      const tfMinutes = Math.trunc(tfSeconds / 60);
      tfs = tfMinutes > 0 ? Math.trunc(Math.trunc(60 / tfMinutes) / 2) : 0;
      const ph = new PivotStep(cfg.left, 1, true);
      const pl = new PivotStep(cfg.left, 1, false);
      const lines = new Live();
      const boxes = new Live();
      const set = () => ({ swingH: [{ b: NaN, p: NaN }], swingL: [{ b: NaN, p: NaN }], targHi: [], targLo: [], mssDir: 0 });
      const s = {
        ph,
        pl,
        marks: [],
        steps: [ph, pl],
        vars: {
          lines,
          boxes,
          a: { GN: set(), LN: set(), AM: set(), PM: set() },
          // var ZZ aZZ
          zzD: new Array(MAX_SIZE).fill(0),
          zzX: new Array(MAX_SIZE).fill(0),
          zzY: new Array(MAX_SIZE).fill(NaN),
          zzL: new Array(MAX_SIZE).fill(null),
          // The first element of each gap array holds a box without coordinates (it counts in the box limit)
          bFVGbull: [{ box: boxes.add({ left: NaN, top: NaN, right: NaN, bottom: NaN, dead: false }), active: false, current: false }],
          bFVGbear: [{ box: boxes.add({ left: NaN, top: NaN, right: NaN, bottom: NaN, dead: false }), active: false, current: false }],
          min: 1e7,
          max: 0,
          hilo: [0, 1e7],
          aTrend: 0,
          lSB: [],
          highs: [],
          lows: [],
          prevLN: false,
          prevAM: false,
          prevPM: false,
          prevIn: false,
          prevEndSB: false,
          lockedBull: 0,
          lockedBear: 0
        },
        lists: [],
        series: []
      };
      s.lists = [s.marks];
      return s;
    },
    copyVars: copyIctVars,
    bar(s, i, bars) {
      const v = s.vars;
      const { lines, boxes, a, zzD, zzX, zzY, zzL, bFVGbull, bFVGbear, hilo, lSB, highs, lows } = v;
      let { min, max, aTrend, lockedBull, lockedBear } = v;
      const { prevLN, prevAM, prevPM, prevIn, prevEndSB } = v;
      const newLine = (x1, y1, x2, y2, css, width, extend) => lines.add({ x1, y1, x2, y2, color: css, width, extend, dead: false });
      const H = (j) => j >= 0 ? bars[j].high : NaN;
      const L = (j) => j >= 0 ? bars[j].low : NaN;
      const popDelete = (arr) => {
        while (arr.length > 0)
          lines.del(arr.pop());
      };
      const { high, low, close } = bars[i];
      const t = ms ? bars[i].time : bars[i].time * 1e3;
      const ph = s.ph.step(i, high);
      const pl = s.pl.step(i, low);
      const hasPh = !Number.isNaN(ph) && ph !== 0;
      const hasPl = !Number.isNaN(pl) && pl !== 0;
      const inLN = pineTime.inSession(t, "0300-0400", TZ, barMs);
      const inAM = pineTime.inSession(t, "1000-1100", TZ, barMs);
      const inPM = pineTime.inSession(t, "1400-1500", TZ, barMs);
      const isInSB = inLN || inAM || inPM;
      const strSB = isInSB && !prevIn;
      const strLN = inLN && !prevLN;
      const strAM = inAM && !prevAM;
      const strPM = inPM && !prevPM;
      const endSB = !isInSB && prevIn;
      const endLN = !inLN && prevLN;
      const endAM = !inAM && prevAM;
      const endPM = !inPM && prevPM;
      const zzIH = () => zzD[2] === 1 ? 2 : 1;
      const zzIL = () => zzD[2] === -1 ? 2 : 1;
      const inOut = (d, x1, y1, x2, y2) => {
        zzD.unshift(d);
        zzX.unshift(x2);
        zzY.unshift(y2);
        zzD.pop();
        zzX.pop();
        zzY.pop();
        if (showZZ) {
          zzL.unshift(newLine(x1, y1, x2, y2, zzCss));
          lines.del(zzL.pop());
        }
      };
      const fSwings = (start, end, str, active) => {
        const s2 = a[str];
        const x2 = i - 1;
        if (start) {
          hilo[0] = 0;
          hilo[1] = 1e7;
          if (stricty ? !keep : true) {
            while (highs.length > 0)
              lines.del(highs.pop().ln);
            while (lows.length > 0)
              lines.del(lows.pop().ln);
            popDelete(s2.targHi);
            popDelete(s2.targLo);
            for (const k of ["GN", "LN", "AM", "PM"])
              popDelete(a[k].targHi);
            for (const k of ["GN", "LN", "AM", "PM"])
              popDelete(a[k].targLo);
          }
        }
        if (active) {
          hilo[0] = Math.max(hilo[0], high);
          hilo[1] = Math.min(hilo[1], low);
        }
        if (hasPh) {
          for (let k = s2.swingH.length - 1; k >= 0; k--)
            if (ge(ph, s2.swingH[k].p))
              s2.swingH.splice(k, 1);
          s2.swingH.unshift({ b: i - 1, p: ph });
          if (str === "GN" || str === "LN") {
            const dir = zzD[0];
            const x1 = zzX[0];
            const y1 = zzY[0];
            const y2 = i > 0 ? H(i - 1) : 0;
            if (dir < 1)
              inOut(1, x1, y1, x2, y2);
            else if (dir === 1 && gt(ph, y1)) {
              zzX[0] = x2;
              zzY[0] = y2;
              const l0 = zzL[0];
              if (showZZ && l0 && !l0.dead) {
                l0.x2 = x2;
                l0.y2 = y2;
              }
            }
          }
        }
        if (hasPl) {
          for (let k = s2.swingL.length - 1; k >= 0; k--)
            if (le(pl, s2.swingL[k].p))
              s2.swingL.splice(k, 1);
          s2.swingL.unshift({ b: i - 1, p: pl });
          if (str === "GN" || str === "LN") {
            const dir = zzD[0];
            const x1 = zzX[0];
            const y1 = zzY[0];
            const y2 = i > 0 ? L(i - 1) : 0;
            if (dir > -1)
              inOut(-1, x1, y1, x2, y2);
            else if (dir === -1 && lt(pl, y1)) {
              zzX[0] = x2;
              zzY[0] = y2;
              const l0 = zzL[0];
              if (showZZ && l0 && !l0.dead) {
                l0.x2 = x2;
                l0.y2 = y2;
              }
            }
          }
        }
        const iH = zzIH();
        const iL = zzIL();
        if (gt(close, zzY[iH]) && zzD[iH] === 1 && s2.mssDir < 1) {
          s2.mssDir = 1;
          if (active && showT)
            newLine(zzX[iH], zzY[iH], i, zzY[iH], cResLine, 2);
        } else if (lt(close, zzY[iL]) && zzD[iL] === -1 && s2.mssDir > -1) {
          s2.mssDir = -1;
          if (active && showT)
            newLine(zzX[iL], zzY[iL], i, zzY[iL], cSupLine, 2);
        }
        if (end) {
          const szH = s2.swingH.length;
          for (let k = 0; k < szH; k++) {
            const y = s2.swingH[k].p;
            if (gt(y, stricty ? min : hilo[0])) {
              s2.targHi.unshift(newLine(s2.swingH[k].b, y, i, y, cResLine));
              highs.unshift({ ln: newLine(i, y, i, y, cResLine), active: true });
            }
          }
          const szL = s2.swingL.length;
          for (let k = 0; k < szL; k++) {
            const y = s2.swingL[k].p;
            if (lt(y, stricty ? max : hilo[1])) {
              s2.targLo.unshift(newLine(s2.swingL[k].b, y, i, y, cSupLine));
              lows.unshift({ ln: newLine(i, y, i, y, cSupLine), active: true });
            }
          }
          s2.swingH.length = 0;
          s2.swingL.length = 0;
        }
        if (showZZ && (hasPh || hasPl)) {
          const l0 = zzL[0];
          if (l0 && !l0.dead)
            l0.color = s2.mssDir === 1 ? cResLine : cSupLine;
        }
        aTrend = s2.mssDir;
      };
      {
        const iH = zzIH();
        const iL = zzIL();
        if (gt(close, zzY[iH]) && zzD[iH] === 1 && aTrend < 1)
          aTrend = 1;
        else if (lt(close, zzY[iL]) && zzD[iL] === -1 && aTrend > -1)
          aTrend = -1;
      }
      let targetHi = false;
      let targetLo = false;
      if (highs.length > 200)
        lines.del(highs.pop().ln);
      for (const get of highs) {
        if (!get.active)
          continue;
        if (!get.ln.dead)
          get.ln.x2 = i;
        if (!get.ln.dead && gt(high, get.ln.y2)) {
          get.active = false;
          targetHi = true;
        }
      }
      if (lows.length > 200)
        lines.del(lows.pop().ln);
      for (const get of lows) {
        if (!get.active)
          continue;
        if (!get.ln.dead)
          get.ln.x2 = i;
        if (!get.ln.dead && lt(low, get.ln.y2)) {
          get.active = false;
          targetLo = true;
        }
      }
      if (lSB.length > 100)
        lines.del(lSB.pop());
      if (strSB) {
        min = 1e7;
        max = 0;
        if (showSB)
          lSB.unshift(newLine(i, close, i, close + MINTICK, col_SB, void 0, "both"));
        for (let k = 0; k < bFVGbull.length - lockedBull; k++) {
          const get = bFVGbull[k];
          if (!get.box.dead && i > get.box.right - 1 && get.current)
            get.current = false;
        }
        for (let k = 0; k < bFVGbear.length - lockedBear; k++) {
          const get = bFVGbear[k];
          if (!get.box.dead && i > get.box.right - 1 && get.current)
            get.current = false;
        }
        lockedBull = bFVGbull.length;
        lockedBear = bFVGbear.length;
      }
      if (isInSB) {
        const fvg = (left, top, bottom, css) => ({
          box: boxes.add({ left, top, right: i, bottom, border: NA_COLOR, bg: css, dead: false }),
          active: false,
          current: true
        });
        if (iTrend) {
          if (aTrend === 1) {
            if (gt(low, H(i - 2)))
              bFVGbull.unshift(fvg(i - 2, low, H(i - 2), cfg.cBullFVG));
          } else if (lt(high, L(i - 2)))
            bFVGbear.unshift(fvg(i - 2, L(i - 2), high, cfg.cBearFVG));
        } else {
          if (gt(low, H(i - 2)))
            bFVGbull.unshift(fvg(i, low, H(i - 2), cfg.cBullFVG));
          if (lt(high, L(i - 2)))
            bFVGbear.unshift(fvg(i, L(i - 2), high, cfg.cBearFVG));
        }
      }
      if (endSB && showSB)
        lSB.unshift(newLine(i, close, i, close + MINTICK, col_SB, void 0, "both"));
      const hide = (b, bLeft) => {
        b.bg = hiddenCss;
        b.right = bLeft;
      };
      for (const get of bFVGbull) {
        const b = get.box;
        if (b.dead)
          break;
        const bLeft = b.left;
        const bTop = b.top;
        const bBot = b.bottom;
        if (Number.isNaN(bLeft))
          continue;
        if (!(i - bLeft < 1e3))
          break;
        if (!get.current)
          continue;
        if (isInSB) {
          if (lt(close, bBot)) {
            if (superstrict) {
              get.current = false;
              hide(b, bLeft);
            }
            if (superstrict || strict)
              get.active = false;
          } else if (cfg.extend && get.active)
            b.right = i;
          if (!get.active && lt(low, bTop) && gt(close, bBot)) {
            get.active = true;
            if (cfg.extend)
              b.right = i;
          }
        }
        if (endSB) {
          if (get.active) {
            if (strict && lt(close, bBot))
              get.active = false;
            if (superstrict && lt(close, bTop))
              get.active = false;
          }
          if (!get.active)
            hide(b, bLeft);
          if (get.active) {
            min = Math.min(min, bBot + MIN_TRADE_FRAMEWORK);
            if (cfg.extend)
              b.right = i;
          }
        }
        if (prevEndSB)
          get.active = false;
      }
      for (const get of bFVGbear) {
        const b = get.box;
        if (b.dead)
          break;
        const bLeft = b.left;
        const bTop = b.top;
        const bBot = b.bottom;
        if (Number.isNaN(bLeft))
          continue;
        if (!(i - bLeft < 1e3))
          break;
        if (!get.current)
          continue;
        if (isInSB) {
          if (gt(close, bTop)) {
            if (superstrict) {
              get.current = false;
              hide(b, bLeft);
            }
            if (superstrict || strict)
              get.active = false;
          } else if (cfg.extend && get.active)
            b.right = i;
          if (!get.active && gt(high, bBot) && lt(close, bTop)) {
            get.active = true;
            if (cfg.extend)
              b.right = i;
          }
        }
        if (endSB) {
          if (get.active) {
            if (strict && gt(close, bTop))
              get.active = false;
            if (superstrict && gt(close, bBot))
              get.active = false;
          }
          if (!get.active)
            hide(b, bLeft);
          if (get.active) {
            max = Math.max(max, bTop - MIN_TRADE_FRAMEWORK);
            if (cfg.extend)
              b.right = i;
          }
        }
        if (prevEndSB)
          get.active = false;
      }
      if (prev)
        fSwings(strSB, endSB, "GN", isInSB);
      else {
        fSwings(strLN, endLN, "LN", inLN);
        fSwings(strAM, endAM, "AM", inAM);
        fSwings(strPM, endPM, "PM", inPM);
      }
      if (showSB) {
        if (inLN && !prevLN)
          s.marks.push({ i, kind: 0 });
        if (inAM && !prevAM)
          s.marks.push({ i, kind: 1 });
        if (inPM && !prevPM)
          s.marks.push({ i, kind: 2 });
      }
      if (targetHi)
        s.marks.push({ i, kind: 3 });
      if (targetLo)
        s.marks.push({ i, kind: 4 });
      v.min = min;
      v.max = max;
      v.aTrend = aTrend;
      v.lockedBull = lockedBull;
      v.lockedBear = lockedBear;
      v.prevLN = inLN;
      v.prevAM = inAM;
      v.prevPM = inPM;
      v.prevIn = isInSB;
      v.prevEndSB = endSB;
    },
    result(s, bars) {
      const n = bars.length;
      const { lines, boxes } = s.vars;
      const markerTime = (i) => i < n ? bars[i].time : barTime(bars, i);
      const NAMES = ["3-4 AM\nNY", "10-11 AM\nNY", "2-3 PM\nNY"];
      const markers = s.marks.map(({ i, kind }) => {
        if (kind < 3) {
          return {
            time: markerTime(i + tfs),
            position: "top",
            shape: "circle",
            color: NA_COLOR,
            text: NAMES[kind],
            textColor: col_SB,
            id: `char${kind}`
          };
        }
        return kind === 3 ? { time: bars[i].time, position: "aboveBar", shape: "circle", color: NA_COLOR, text: "\u2022", textColor: cResLine, size: "small", id: "char3" } : { time: bars[i].time, position: "belowBar", shape: "circle", color: NA_COLOR, text: "\u2022", textColor: cSupLine, size: "small", id: "char4" };
      });
      const table = { position: "top_right", columns: 1, rows: 1, cells: [], bgColor: NA_COLOR, borderWidth: 1 };
      if (tfSeconds > 15 * 60)
        table.cells.push({ column: 0, row: 0, text: "Please use a timeframe <= 15 minutes", textColor: "#FF0000", textSize: "auto" });
      const X = (x) => x < n ? bars[x].time : barTime(bars, x);
      const drawn = (...v) => v.every((x) => !Number.isNaN(x));
      const outLines = lines.list.filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
        time1: X(l.x1),
        price1: l.y1,
        time2: X(l.x2),
        price2: l.y2,
        color: l.color,
        ...l.width !== void 0 ? { width: l.width } : {},
        ...l.extend ? { extend: l.extend } : {}
      }));
      const outBoxes = boxes.list.filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
        time1: X(b.left),
        price1: b.top,
        time2: X(b.right),
        price2: b.bottom,
        ...b.border !== void 0 ? { borderColor: b.border } : {},
        ...b.bg !== void 0 ? { bgColor: b.bg } : {}
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: outLines,
        boxes: outBoxes,
        markers,
        tables: n > 0 ? [table] : []
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var IctSilverBullet = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctSilverBullet,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
