import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-ranges.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  L: 5,
  R: 1,
  channel: "Channel + Shadows",
  breakLevel: "0.000 - 1.000",
  breakCount: 2,
  showBreaks: true,
  latestFibonacci: false,
  color0: "rgba(8, 153, 129, 0.39)",
  colorLow: "rgba(8, 153, 129, 0.5)",
  colorMid: "rgba(30, 66, 176, 0.44)",
  colorHigh: "rgba(242, 54, 69, 0.5)",
  color1: "rgba(242, 54, 69, 0.39)"
};
var inputConfig = [
  { id: "L", type: "int", title: "L", defval: 5, min: 1, group: "Swing Settings" },
  { id: "R", type: "int", title: "R", defval: 1, min: 1, group: "Swing Settings" },
  { id: "channel", type: "string", title: "Channel", defval: "Channel + Shadows", options: ["Channel", "Channel + Shadows", "None"], group: "Fibonacci Channel" },
  { id: "breakLevel", type: "string", title: "Break level", defval: "0.000 - 1.000", options: ["-0.382 - 1.382", "0.000 - 1.000", "0.236 - 0.764", "0.382 - 0.618"], group: "Fibonacci Channel" },
  { id: "breakCount", type: "int", title: "Break count", defval: 2, min: 0, group: "Fibonacci Channel" },
  { id: "showBreaks", type: "bool", title: "\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0Show breaks", defval: true, group: "Fibonacci Channel" },
  { id: "latestFibonacci", type: "bool", title: "\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0Latest Fibonacci", defval: false, group: "Fibonacci" },
  { id: "color0", type: "color", title: "\xA0\xA0\xA0\xA0\xA0\xA0", defval: "rgba(8, 153, 129, 0.39)", inline: "f", group: "Fibonacci" },
  { id: "colorLow", type: "color", title: "", defval: "rgba(8, 153, 129, 0.5)", inline: "f", group: "Fibonacci" },
  { id: "colorMid", type: "color", title: "", defval: "rgba(30, 66, 176, 0.44)", inline: "f", group: "Fibonacci" },
  { id: "colorHigh", type: "color", title: "", defval: "rgba(242, 54, 69, 0.5)", inline: "f", group: "Fibonacci" },
  { id: "color1", type: "color", title: "", defval: "rgba(242, 54, 69, 0.39)", inline: "f", group: "Fibonacci" }
];
var HIDDEN = String(color.new("#2962FF", 100));
var plotConfig = [
  { id: "plot0", title: "-0.382", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot1", title: "0.000", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot2", title: "0.236", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot3", title: "0.382", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot4", title: "0.500", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot5", title: "0.618", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot6", title: "0.764", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot7", title: "1.000", color: HIDDEN, lineWidth: 1, style: "steplinebr" },
  { id: "plot8", title: "1.382", color: HIDDEN, lineWidth: 1, style: "steplinebr" }
];
var metadata = {
  title: "Fibonacci Ranges (Real-Time) [LuxAlgo]",
  shortTitle: "LuxAlgo - Fibonacci Ranges (Real-Time)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var GRAY = "#787B86";
var SILVER = "#B2B5BE";
var BLUE = "#2962FF";
var LABEL_TEXT = "#363A45";
var newLine = (css, dashed = false) => ({ x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: css, dashed });
var setXy1 = (l, x, y) => {
  l.x1 = x;
  l.y1 = y;
};
var setXy2 = (l, x, y) => {
  l.x2 = x;
  l.y2 = y;
};
var avg = (a, b) => (a + b) / 2;
var unshiftPiv = (pivs, p) => {
  pivs.unshift(p);
  if (pivs.length > 2)
    pivs.length = 2;
};
var copyLn = (l) => ({ ...l });
var copyLb = (l) => ({ ...l });
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = Math.trunc(cfg.L);
  const R = Math.trunc(cfg.R);
  const c = Math.trunc(cfg.breakCount);
  const sF = cfg.latestFibonacci;
  const Fc = cfg.channel !== "None";
  const fl = cfg.channel === "Channel + Shadows";
  const { color0: F0, colorLow: F_, colorMid: Fm, colorHigh: Fp, color1: F1 } = cfg;
  const opt = cfg.breakLevel;
  const a1 = opt === "-0.382 - 1.382" ? -0.382 : opt === "0.000 - 1.000" ? 0 : opt === "0.236 - 0.764" ? 0.236 : 0.382;
  const a2 = opt === "-0.382 - 1.382" ? 1.382 : opt === "0.000 - 1.000" ? 1 : opt === "0.236 - 0.764" ? 0.764 : 0.618;
  const lv1k = opt === "0.000 - 1.000" ? 1 : opt === "0.236 - 0.764" ? 2 : opt === "0.382 - 0.618" ? 3 : 0;
  const lv2k = opt === "0.000 - 1.000" ? 7 : opt === "0.236 - 0.764" ? 6 : opt === "0.382 - 0.618" ? 5 : 8;
  let clear = "";
  return {
    init(_bars, chart) {
      clear = String(color.new(backgroundColorOf(chart), 100));
      const s = {
        ph: new PivotStep(L, R, true),
        pl: new PivotStep(L, R, false),
        plots: Array.from({ length: 9 }, () => []),
        tops: Array.from({ length: 10 }, () => []),
        bottoms: Array.from({ length: 10 }, () => []),
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [],
        vars: {
          levels: [newLine(F0), newLine(F0), newLine(F_), newLine(F_), newLine(Fm), newLine(Fp), newLine(Fp), newLine(F1), newLine(F1)],
          diagon: newLine(SILVER, true),
          lab1: { x: NaN, y: NaN, style: "label_center", size: "tiny" },
          lab2: { x: NaN, y: NaN, style: "label_center", size: "tiny" },
          active: false,
          count: 0,
          // l0_1, l0_2, lM01, lM02, lM11, lM12, l1_1, l1_2, ln_0_5
          lastLines: [newLine(F0), newLine(F0), newLine(F_), newLine(F_), newLine(Fp), newLine(Fp), newLine(F1), newLine(F1), newLine(BLUE)],
          lastDiagon: newLine(SILVER, true),
          lastLab: { x: NaN, y: NaN, style: "label_down", size: "normal" },
          pivs: [],
          prevActive: false,
          prev0: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.ph, s.pl];
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, ...s.tops, ...s.bottoms, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low, close } = bars[i];
      const ph = s.ph.step(i, high);
      const pl = s.pl.step(i, low);
      const isPh = !Number.isNaN(ph) && ph !== 0;
      const isPl = !Number.isNaN(pl) && pl !== 0;
      let brokeU = false;
      let brokeD = false;
      const levels = v.levels;
      const pivs = v.pivs;
      if (isPh) {
        const hR = bars[i - R].high;
        if (pivs.length > 0) {
          const get = pivs[0];
          if (get.d > 0 && gt(ph, get.p)) {
            get.b = i - R;
            get.p = hR;
          }
          if (get.d < 0 && gt(ph, get.p))
            unshiftPiv(pivs, { b: i - R, p: hR, d: 1 });
        } else {
          unshiftPiv(pivs, { b: i - R, p: hR, d: 1 });
        }
        if (pivs.length > 1 && !v.active && Fc) {
          const get1 = pivs[1];
          const diff = hR - get1.p;
          const ys = [
            hR + diff * 0.382,
            hR,
            hR - diff * 0.236,
            hR - diff * 0.382,
            hR - diff * 0.5,
            hR - diff * 0.618,
            hR - diff * 0.764,
            get1.p,
            get1.p - diff * 0.382
          ];
          levels.forEach((l, k) => {
            setXy1(l, i - R, ys[k]);
            setXy2(l, i + 8, ys[k]);
          });
          v.lab1.x = i + 8;
          v.lab1.y = hR - diff * a1;
          v.lab2.x = i + 8;
          v.lab2.y = hR - diff * a2;
          setXy1(v.diagon, get1.b, get1.p);
          setXy2(v.diagon, i - R, hR);
          v.active = true;
        }
      }
      if (isPl) {
        const lR = bars[i - R].low;
        if (pivs.length > 0) {
          const get = pivs[0];
          if (get.d < 0 && lt(pl, get.p)) {
            get.b = i - R;
            get.p = lR;
          }
          if (get.d > 0 && lt(pl, get.p))
            unshiftPiv(pivs, { b: i - R, p: lR, d: -1 });
        } else {
          unshiftPiv(pivs, { b: i - R, p: lR, d: -1 });
        }
        if (pivs.length > 1 && !v.active && Fc) {
          const get1 = pivs[1];
          const diff = get1.p - lR;
          const ys = [
            lR - diff * 0.382,
            lR,
            lR + diff * 0.236,
            lR + diff * 0.382,
            lR + diff * 0.5,
            lR + diff * 0.618,
            lR + diff * 0.764,
            get1.p,
            get1.p + diff * 0.382
          ];
          levels.forEach((l, k) => {
            setXy1(l, i - R, ys[k]);
            setXy2(l, i + 8, ys[k]);
          });
          v.lab1.x = i + 8;
          v.lab1.y = lR + diff * a1;
          v.lab2.x = i + 8;
          v.lab2.y = lR + diff * a2;
          setXy1(v.diagon, get1.b, get1.p);
          setXy2(v.diagon, i - R, lR);
          v.active = true;
        }
      }
      if (pivs.length >= 2) {
        const p0 = pivs[0];
        const p1 = pivs[1];
        const dif = Math.max(p0.p, p1.p) - Math.min(p0.p, p1.p);
        const d = lt(p0.p, p1.p) ? -dif : dif;
        if ((isPh || isPl) && sF) {
          const x2 = Math.max(i, p0.b) + 8;
          const [l0_1, l0_2, lM01, lM02, lM11, lM12, l1_1, l1_2, ln_0_5] = v.lastLines;
          const set = (l, y) => {
            setXy1(l, p0.b, y);
            setXy2(l, x2, y);
          };
          set(l0_1, p0.p + d * 0.382);
          set(l0_2, p0.p);
          set(lM01, p0.p - d * 0.236);
          set(lM02, p0.p - d * 0.382);
          set(lM11, p0.p - d * 0.618);
          set(lM12, p0.p - d * 0.764);
          set(l1_1, p0.p - d);
          set(l1_2, p1.p - d * 0.382);
          set(ln_0_5, p0.p - d * 0.5);
          setXy1(v.lastDiagon, p0.b, p0.p);
          setXy2(v.lastDiagon, p1.b, p1.p);
          v.lastLab.x = p0.b;
          v.lastLab.y = p0.p;
          v.lastLab.style = gt(p1.p, p0.p) ? "label_up" : "label_down";
        } else {
          for (const l of v.lastLines)
            l.x2 = i + 8;
        }
      }
      if (v.active) {
        const lv1 = levels[lv1k];
        const lv2 = levels[lv2k];
        const max = Math.max(lv1.y2, lv2.y2);
        const min = Math.min(lv1.y2, lv2.y2);
        if (lt(close, max) && gt(close, min))
          v.count = 0;
        else if (gt(close, max) || lt(close, min))
          v.count += 1;
        if (v.count > c) {
          for (const l of [...levels, v.diagon]) {
            setXy1(l, NaN, NaN);
            setXy2(l, NaN, NaN);
          }
          v.lab1.x = NaN;
          v.lab1.y = NaN;
          v.lab2.x = NaN;
          v.lab2.y = NaN;
          v.active = false;
          if (gt(close, max))
            brokeU = true;
          else
            brokeD = true;
        } else {
          for (const l of levels)
            l.x2 = i + 8;
          v.lab1.x = i + 8;
          v.lab2.x = i + 8;
        }
      }
      const ch = levels[1].y2 - v.prev0;
      const hidden = !Number.isNaN(ch) && Math.abs(ch) > EPS;
      const time = bars[i].time;
      for (let k = 0; k < 9; k++)
        s.plots[k][i] = { time, value: hidden ? NaN : levels[k].y2 };
      v.prev0 = levels[1].y2;
      const vN = levels[0].y2, v0 = levels[1].y2, v236 = levels[2].y2, v382 = levels[3].y2, v500 = levels[4].y2;
      const v618 = levels[5].y2, v764 = levels[6].y2, v1 = levels[7].y2, v1382 = levels[8].y2;
      const on = !(hidden || !fl);
      const { tops, bottoms } = s;
      tops[0][i] = on ? v0 : NaN;
      bottoms[0][i] = avg(vN, v0);
      tops[1][i] = on ? vN : NaN;
      bottoms[1][i] = avg(vN, v0);
      tops[2][i] = on ? v236 : NaN;
      bottoms[2][i] = avg(v382, avg(v382, v236));
      tops[3][i] = on ? avg(v236, avg(v382, v236)) : NaN;
      bottoms[3][i] = v382;
      tops[4][i] = on ? v382 : NaN;
      bottoms[4][i] = v500;
      tops[5][i] = on ? v500 : NaN;
      bottoms[5][i] = v618;
      tops[6][i] = on ? v764 : NaN;
      bottoms[6][i] = avg(v618, avg(v618, v764));
      tops[7][i] = on ? avg(v764, avg(v618, v764)) : NaN;
      bottoms[7][i] = v618;
      tops[8][i] = on ? v1 : NaN;
      bottoms[8][i] = avg(v1382, v1);
      tops[9][i] = on ? v1382 : NaN;
      bottoms[9][i] = avg(v1382, v1);
      const up = brokeU && v.prevActive;
      const down = brokeD && v.prevActive;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(time);
      if (down)
        s.times[1].push(time);
      if (cfg.showBreaks && v.prevActive) {
        if (brokeU && !Number.isNaN(high) && high !== 0) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#089981", size: "tiny" });
        }
        if (brokeD && !Number.isNaN(low) && low !== 0) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#f23645", size: "tiny" });
        }
      }
      v.prevActive = v.active;
    },
    copyVars: (v) => ({
      ...v,
      levels: v.levels.map(copyLn),
      diagon: copyLn(v.diagon),
      lab1: copyLb(v.lab1),
      lab2: copyLb(v.lab2),
      lastLines: v.lastLines.map(copyLn),
      lastDiagon: copyLn(v.lastDiagon),
      lastLab: copyLb(v.lastLab),
      pivs: v.pivs.map((p) => ({ ...p }))
    }),
    result(s, bars) {
      const n = bars.length;
      const v = s.vars;
      const cols = (css) => new Array(n).fill(css);
      const specs = [
        ["plot0", "plot1", F0, clear],
        ["plot0", "plot1", F0, clear],
        ["plot2", "plot3", F_, clear],
        ["plot2", "plot3", clear, F_],
        ["plot3", "plot4", clear, Fm],
        ["plot4", "plot5", Fm, clear],
        ["plot5", "plot6", Fp, clear],
        ["plot5", "plot6", clear, Fp],
        ["plot7", "plot8", F1, clear],
        ["plot7", "plot8", F1, clear]
      ];
      const fills = specs.map(([plot1, plot2, top, bottom], k) => ({
        plot1,
        plot2,
        gradient: { topValue: s.tops[k].slice(), bottomValue: s.bottoms[k].slice(), topColor: cols(top), bottomColor: cols(bottom) }
      }));
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const drawn = (l) => ![l.x1, l.y1, l.x2, l.y2].some((x) => Number.isNaN(x));
      const toLine = (l) => ({
        time1: T(l.x1),
        price1: l.y1,
        time2: T(l.x2),
        price2: l.y2,
        color: l.color,
        ...l.dashed ? { style: "dashed" } : {}
      });
      const toLabel = (l) => ({
        time: T(l.x),
        price: l.y,
        text: "",
        color: GRAY,
        textColor: LABEL_TEXT,
        style: l.style,
        size: l.size
      });
      const lines = [];
      const labels = [];
      const linefills = [];
      if (n > 0) {
        for (const l of v.levels)
          if (drawn(l))
            lines.push(toLine(l));
        if (drawn(v.diagon))
          lines.push(toLine(v.diagon));
        for (const l of [v.lab1, v.lab2])
          if (!Number.isNaN(l.x) && !Number.isNaN(l.y))
            labels.push(toLabel(l));
        const [l0_1, l0_2, lM01, lM02, lM11, lM12, l1_1, l1_2, ln_0_5] = v.lastLines;
        const pairs = [[l0_1, l0_2, F0], [lM01, lM02, F_], [lM11, lM12, Fp], [l1_1, l1_2, F1]];
        for (const [a, b, css] of pairs) {
          if (drawn(a))
            lines.push(toLine(a));
          if (drawn(b))
            lines.push(toLine(b));
          if (drawn(a) && drawn(b))
            linefills.push({ line1: toLine(a), line2: toLine(b), color: String(color.new(css, 75)) });
        }
        if (drawn(ln_0_5))
          lines.push(toLine(ln_0_5));
        if (drawn(v.lastDiagon))
          lines.push(toLine(v.lastDiagon));
        if (!Number.isNaN(v.lastLab.x) && !Number.isNaN(v.lastLab.y))
          labels.push(toLabel(v.lastLab));
      }
      const plots = {};
      for (let k = 0; k < 9; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: s.markers.slice(),
        lines,
        labels,
        linefills,
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "break Up", message: "break Up" },
  { id: "alert1", title: "break Down", message: "break Donw" }
];
var FibonacciRanges = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FibonacciRanges,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
