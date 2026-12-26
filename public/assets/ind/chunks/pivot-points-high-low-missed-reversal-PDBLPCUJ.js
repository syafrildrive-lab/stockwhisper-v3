import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-points-high-low-missed-reversal.ts
import { str, color, compare } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  showReg: true,
  regPhCss: "#ef5350",
  regPlCss: "#26a69a",
  showMiss: true,
  missPhCss: "#ef5350",
  missPlCss: "#26a69a",
  labelCss: "#FFFFFF"
};
var inputConfig = [
  { id: "length", type: "int", title: "Pivot Length", defval: 50 },
  { id: "showReg", type: "bool", title: "Regular Pivots", defval: true, inline: "inline1" },
  { id: "regPhCss", type: "color", title: "High", defval: "#ef5350", inline: "inline1" },
  { id: "regPlCss", type: "color", title: "Low", defval: "#26a69a", inline: "inline1" },
  { id: "showMiss", type: "bool", title: "Missed Pivots", defval: true, inline: "inline2" },
  { id: "missPhCss", type: "color", title: "High", defval: "#ef5350", inline: "inline2" },
  { id: "missPlCss", type: "color", title: "Low", defval: "#26a69a", inline: "inline2" },
  { id: "labelCss", type: "color", title: "Text Label Color", defval: "#FFFFFF" }
];
var plotConfig = [];
var metadata = {
  title: "Pivot Points High Low & Missed Reversal Levels [LuxAlgo]",
  shortTitle: "Pivot Points High Low & Missed Reversal Levels [LuxAlgo]",
  overlay: true
};
var MAX_LABELS = 500;
var MAX_LINES = 500;
var DEFAULT_TEXT = "#363A45";
var pmax = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
var pmin = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const { length, showReg, regPhCss, regPlCss, showMiss, missPhCss, missPlCss, labelCss } = { ...defaultInputs, ...inputs };
  let v;
  const newLine = (x1, y1, x2, y2, lineColor, style, width) => {
    const l = { x1, y1, x2, y2, color: lineColor, style, width };
    v.lines.push(l);
    if (v.lines.length > MAX_LINES + 5)
      v.lines = v.lines.slice(v.lines.length - MAX_LINES);
    return l;
  };
  const newLabel = (x, y, text, labelColor, style, tooltip, textColor = DEFAULT_TEXT) => {
    v.labels.push({ x, y, text, color: labelColor, style, tooltip: str.tostring(tooltip, "#.####"), textColor });
    if (v.labels.length > MAX_LABELS + 5)
      v.labels = v.labels.slice(v.labels.length - MAX_LABELS);
  };
  const ghostLine = (x, y, base) => newLine(x, y, x, y, String(color.new(base, 50)), void 0, 2);
  return {
    init() {
      const ph = new PivotStep(length, length, true);
      const pl = new PivotStep(length, length, false);
      return {
        ph,
        pl,
        steps: [ph, pl],
        lists: [],
        series: [],
        vars: {
          lines: [],
          labels: [],
          ghost: void 0,
          max: 0,
          min: 0,
          maxX1: 0,
          minX1: 0,
          followMax: 0,
          followMaxX1: 0,
          followMin: 0,
          followMinX1: 0,
          os: 0,
          py1: 0,
          px1: 0
        }
      };
    },
    // the lines and labels arrays change in place; of the lines only the ghost level changes after its creation
    copyVars(v2) {
      const lines = v2.lines.slice();
      let ghost = v2.ghost;
      if (ghost) {
        const k = lines.indexOf(ghost);
        ghost = { ...ghost };
        if (k >= 0)
          lines[k] = ghost;
      }
      return { ...v2, lines, labels: v2.labels.slice(), ghost };
    },
    bar(s, i, bars) {
      v = s.vars;
      const n = bars.length;
      const first = i === 0;
      const prevMax = first ? NaN : v.max;
      const prevMin = first ? NaN : v.min;
      const prevFollowMax = first ? NaN : v.followMax;
      const prevFollowMin = first ? NaN : v.followMin;
      const prevOs = first ? NaN : v.os;
      const prevGhost = v.ghost;
      const highL = i >= length ? bars[i - length].high : NaN;
      const lowL = i >= length ? bars[i - length].low : NaN;
      const ph = s.ph.step(i, bars[i].high);
      const pl = s.pl.step(i, bars[i].low);
      v.max = pmax(highL, v.max);
      v.min = pmin(lowL, v.min);
      v.followMax = pmax(highL, v.followMax);
      v.followMin = pmin(lowL, v.followMin);
      if (compare.gt(v.max, prevMax)) {
        v.maxX1 = i - length;
        v.followMin = lowL;
      }
      if (compare.lt(v.min, prevMin)) {
        v.minX1 = i - length;
        v.followMax = highL;
      }
      if (compare.lt(v.followMin, prevFollowMin))
        v.followMinX1 = i - length;
      if (compare.gt(v.followMax, prevFollowMax))
        v.followMaxX1 = i - length;
      if (prevGhost)
        prevGhost.x2 = i;
      if (!Number.isNaN(ph) && ph !== 0) {
        if (showMiss) {
          if (prevOs === 1) {
            newLabel(v.minX1, v.min, "\u{1F47B}", missPlCss, "label_up", v.min);
            newLine(v.px1, v.py1, v.minX1, v.min, missPhCss, "dashed");
            v.px1 = v.minX1;
            v.py1 = v.min;
            if (prevGhost)
              prevGhost.x2 = v.px1;
            v.ghost = ghostLine(v.px1, v.py1, regPlCss);
          } else if (compare.lt(ph, v.max)) {
            newLabel(v.maxX1, v.max, "\u{1F47B}", missPhCss, "label_down", v.max);
            newLabel(v.followMinX1, v.followMin, "\u{1F47B}", missPlCss, "label_up", v.min);
            newLine(v.px1, v.py1, v.maxX1, v.max, missPlCss, "dashed");
            v.px1 = v.maxX1;
            v.py1 = v.max;
            if (prevGhost)
              prevGhost.x2 = v.px1;
            v.ghost = ghostLine(v.px1, v.py1, regPhCss);
            newLine(v.px1, v.py1, v.followMinX1, v.followMin, missPhCss, "dashed");
            v.px1 = v.followMinX1;
            v.py1 = v.followMin;
            v.ghost.x2 = v.px1;
            v.ghost = ghostLine(v.px1, v.py1, regPlCss);
          }
        }
        if (showReg) {
          newLabel(i - length, ph, "\u25BC", regPhCss, "label_down", ph, labelCss);
          newLine(v.px1, v.py1, i - length, ph, missPlCss, compare.lt(ph, v.max) || prevOs === 1 ? "dashed" : "solid");
        }
        v.py1 = ph;
        v.px1 = i - length;
        v.os = 1;
        v.max = ph;
        v.min = ph;
      }
      if (!Number.isNaN(pl) && pl !== 0) {
        if (showMiss) {
          if (prevOs === 0) {
            newLabel(v.maxX1, v.max, "\u{1F47B}", missPhCss, "label_down", v.max);
            newLine(v.px1, v.py1, v.maxX1, v.max, missPlCss, "dashed");
            v.px1 = v.maxX1;
            v.py1 = v.max;
            if (prevGhost)
              prevGhost.x2 = v.px1;
            v.ghost = ghostLine(v.px1, v.py1, regPhCss);
          } else if (compare.gt(pl, v.min)) {
            newLabel(v.followMaxX1, v.followMax, "\u{1F47B}", missPhCss, "label_down", v.max);
            newLabel(v.minX1, v.min, "\u{1F47B}", missPlCss, "label_up", v.min);
            newLine(v.px1, v.py1, v.minX1, v.min, missPhCss, "dashed");
            v.px1 = v.minX1;
            v.py1 = v.min;
            if (prevGhost)
              prevGhost.x2 = v.px1;
            v.ghost = ghostLine(v.px1, v.py1, regPlCss);
            newLine(v.px1, v.py1, v.followMaxX1, v.followMax, missPlCss, "dashed");
            v.px1 = v.followMaxX1;
            v.py1 = v.followMax;
            v.ghost.x2 = v.px1;
            v.ghost = ghostLine(v.px1, v.py1, regPhCss);
          }
        }
        if (showReg) {
          newLabel(i - length, pl, "\u25B2", regPlCss, "label_up", pl, labelCss);
          newLine(v.px1, v.py1, i - length, pl, missPhCss, compare.gt(pl, v.min) || prevOs === 0 ? "dashed" : "solid");
        }
        v.py1 = pl;
        v.px1 = i - length;
        v.os = 0;
        v.max = pl;
        v.min = pl;
      }
      if (i === n - 1) {
        const os = v.os;
        let y = NaN;
        let x = 0;
        for (let k = 0; k <= i - v.px1 - 1; k++) {
          const val = os === 1 ? bars[i - k].low : bars[i - k].high;
          if (Number.isNaN(y) || (os === 1 ? compare.lt(val, y) : compare.gt(val, y))) {
            y = val;
            x = i - k;
          }
        }
        if (showMiss) {
          if (os === 1)
            newLabel(x, y, "\u{1F47B}", missPlCss, "label_up", y);
          else
            newLabel(x, y, "\u{1F47B}", missPhCss, "label_down", y);
          newLine(v.px1, v.py1, x, y, os === 1 ? missPhCss : missPlCss, "dashed");
        }
        newLine(x, y, i, y, String(color.new(os === 1 ? missPhCss : missPlCss, 50)), void 0, 2);
      }
    },
    result(s, bars) {
      const interval = barInterval(bars);
      const timeOf = (index) => barTime(bars, index, interval);
      const ok = (...v2) => v2.every(Number.isFinite);
      const outLines = [];
      for (const l of s.vars.lines) {
        const time1 = timeOf(l.x1);
        const time2 = timeOf(l.x2);
        if (!ok(time1, time2, l.y1, l.y2))
          continue;
        outLines.push({
          time1,
          price1: l.y1,
          time2,
          price2: l.y2,
          color: l.color,
          ...l.style ? { style: l.style } : {},
          ...l.width ? { width: l.width } : {}
        });
      }
      const outLabels = [];
      for (const l of s.vars.labels) {
        const time = timeOf(l.x);
        if (!ok(time, l.y))
          continue;
        outLabels.push({
          time,
          price: l.y,
          text: l.text,
          color: l.color,
          ...l.textColor ? { textColor: l.textColor } : {},
          style: l.style,
          size: "small",
          tooltip: l.tooltip
        });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        labels: outLabels,
        lines: outLines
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
var PivotPointsHighLowMissedReversal = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PivotPointsHighLowMissedReversal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
