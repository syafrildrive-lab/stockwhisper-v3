import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cup-finder.ts
import { str, math } from "oakscriptjs";
var defaultInputs = {
  loopback: 150,
  widthr: 5,
  checkHc: "Close",
  includeRate: 75,
  showChannel: false,
  noLabel: false,
  removeOldLines: false,
  removeOldLabels: false,
  bullColor: "#00E676",
  bearColor: "#FF5252"
};
var inputConfig = [
  { id: "loopback", type: "int", title: "Number of Bars to search", defval: 150, min: 30, max: 250 },
  { id: "widthr", type: "float", title: "Channel Width of the Cup", defval: 5, min: 1 },
  { id: "checkHc", type: "string", title: "Source for Breakout", defval: "Close", options: ["Close", "High/Low"] },
  { id: "includeRate", type: "float", title: "Contained Bar Rate %", defval: 75, min: 10, max: 100 },
  { id: "showChannel", type: "bool", title: "Show Channels of Cups", defval: false },
  { id: "noLabel", type: "bool", title: "Don't Show Labels", defval: false },
  { id: "removeOldLines", type: "bool", title: "Remove Old Lines", defval: false },
  { id: "removeOldLabels", type: "bool", title: "Remove Old Labels", defval: false },
  { id: "bullColor", type: "color", title: "Colors", defval: "#00E676", inline: "colors" },
  { id: "bearColor", type: "color", title: "", defval: "#FF5252", inline: "colors" }
];
var plotConfig = [
  { id: "plot0", title: "included", color: "#2196F3", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Cup Finder",
  shortTitle: "CF",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
function extremeIsCurrent(bars, i, length, lowest) {
  if (i < length - 1)
    return false;
  const x = lowest ? bars[i].low : bars[i].high;
  if (!Number.isFinite(x))
    return false;
  let kept = 1;
  for (let j = i - 1; j >= 0 && kept < length; j--) {
    const v = lowest ? bars[j].low : bars[j].high;
    if (!Number.isFinite(v))
      continue;
    kept++;
    if (lowest ? v < x : v > x)
      return false;
  }
  return true;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const loopback = Math.trunc(cfg.loopback);
  const includeRate = cfg.includeRate / 100;
  const byClose = cfg.checkHc === "Close";
  let mintick = 0.01;
  return {
    init(_bars, chart) {
      mintick = mintickOf(chart);
      const s = {
        hi292: new WindowExtreme(false, 292),
        lo292: new WindowExtreme(true, 292),
        highestBar: [],
        lowestBar: [],
        points: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { liveLines: [], liveLabels: [], cupLabel: null, cupLines: [] },
        lists: [],
        series: []
      };
      s.steps = [s.hi292, s.lo292];
      s.lists = s.times;
      s.series = [s.highestBar, s.lowestBar, s.points, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const liveLines = v.liveLines;
      const liveLabels = v.liveLabels;
      const newLine = (x1, y1, x2, y2, color, dashed, width2) => {
        const o = { x1, y1, x2, y2, color, dashed, width: width2, deleted: false };
        liveLines.push(o);
        if (liveLines.length > MAX_LINES + 5)
          for (const old of liveLines.splice(0, liveLines.length - MAX_LINES))
            old.deleted = true;
        return o;
      };
      const { high, low, close, time } = bars[i];
      const H = (x) => i - x >= 0 ? bars[i - x].high : NaN;
      const L = (x) => i - x >= 0 ? bars[i - x].low : NaN;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const hi292 = s.hi292.step(high);
      const lo292 = s.lo292.step(low);
      s.highestBar[i] = extremeIsCurrent(bars, i, 30, false);
      s.lowestBar[i] = extremeIsCurrent(bars, i, 30, true);
      let included = NaN;
      let bullishCup = false;
      let bearishCup = false;
      const width = (hi292 - lo292) / 100;
      const uwidth = width * cfg.widthr;
      const bullSrc = byClose ? close : high;
      const bearSrc = byClose ? close : low;
      let hh = 0;
      let lasthh = 0;
      let ind = 0;
      let bull = false;
      for (let x = 1; x <= loopback; x++) {
        const hx = H(x);
        lasthh = isNaN(lasthh) || isNaN(hx) ? NaN : Math.max(lasthh, hx);
        if (le(bullSrc, lasthh))
          break;
        if (x >= 20 && gt(bullSrc, hx) && lt(prevClose, hx) && ge(hx, lasthh) && s.highestBar[i - x]) {
          hh = hx;
          ind = x;
          bull = true;
        }
      }
      let ll = 0;
      let lastll = hi292;
      if (ind === 0) {
        for (let x = 1; x <= loopback; x++) {
          const lx = L(x);
          lastll = isNaN(lastll) || isNaN(lx) ? NaN : Math.min(lastll, lx);
          if (ge(bearSrc, lastll))
            break;
          if (x >= 20 && lt(bearSrc, lx) && gt(prevClose, lx) && le(lx, lastll) && s.lowestBar[i - x]) {
            ll = lx;
            ind = x;
          }
        }
      }
      cup:
        if (ind !== 0) {
          const levs = [];
          const powRadius = (ind / 2) ** 2;
          const end = (ind - ind % 2) / 2;
          const level = (ycoord) => bull ? hh - ycoord : ll + ycoord;
          if (ind % 2 === 0)
            levs.push(level(Math.sqrt(powRadius) * width));
          for (let x = 1; x <= end; x++) {
            const y = level(Math.sqrt(powRadius - x * x) * width);
            levs.push(y);
            levs.unshift(y);
          }
          if (ind % 2 === 1) {
            levs.push(bull ? hh : ll);
            levs.unshift(bull ? hh : ll);
          }
          let inCnt = 0;
          for (let x = 0; x < levs.length; x++) {
            const top = Math.min(levs[x] + uwidth, H(x));
            const bottom = Math.max(levs[x] - uwidth, L(x));
            if (gt(top - bottom, 0))
              inCnt++;
          }
          if (!ge(inCnt / (ind + 1), includeRate))
            break cup;
          const css = bull ? cfg.bullColor : cfg.bearColor;
          if (!cfg.noLabel) {
            if (cfg.removeOldLabels && v.cupLabel && !v.cupLabel.deleted) {
              v.cupLabel.deleted = true;
              liveLabels.splice(liveLabels.indexOf(v.cupLabel), 1);
            }
            const rounded = math.round(width * ind / 2 / mintick) * mintick;
            const cupLabel = {
              x: i,
              y: levs[0],
              bull,
              deleted: false,
              text: `Cup
Radius = ${str.tostring(rounded)}
Included = ${str.tostring(100 * inCnt / (ind + 1), "#.#")}%`
            };
            v.cupLabel = cupLabel;
            liveLabels.push(cupLabel);
            if (liveLabels.length > MAX_LABELS + 5) {
              for (let k = 0; k < liveLabels.length && liveLabels.length > MAX_LABELS; ) {
                if (liveLabels[k] === cupLabel)
                  k++;
                else
                  liveLabels.splice(k, 1)[0].deleted = true;
              }
            }
          }
          if (cfg.removeOldLines) {
            for (const l of v.cupLines) {
              if (l.deleted)
                continue;
              l.deleted = true;
              liveLines.splice(liveLines.indexOf(l), 1);
            }
            v.cupLines.length = 0;
          }
          const cupLines = v.cupLines;
          cupLines.push(newLine(i, levs[0], i - ind + 1, levs[0], css, true, 1));
          let xloc = ind;
          for (let x = 0; x <= levs.length - 2; x++) {
            cupLines.push(newLine(i - xloc, levs[x], i - xloc + 1, levs[x + 1], css, false, 3));
            if (cfg.showChannel && x % 2 === 0 && x > 0 && x < levs.length - 2) {
              cupLines.push(newLine(i - xloc, levs[x] + uwidth, i - xloc + 1, levs[x + 1] + uwidth, css, false, 1));
              cupLines.push(newLine(i - xloc, levs[x] - uwidth, i - xloc + 1, levs[x + 1] - uwidth, css, false, 1));
            }
            xloc--;
          }
          included = math.round(100 * inCnt / (ind + 1));
          if (bull)
            bullishCup = true;
          else
            bearishCup = true;
        }
      s.points[i] = { time, value: included };
      const flags = [bullishCup, bearishCup, bullishCup || bearishCup];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    copyVars: (v) => {
      const copies = /* @__PURE__ */ new Map();
      const liveLines = v.liveLines.map((l) => {
        const c = { ...l };
        copies.set(l, c);
        return c;
      });
      let cupLabel = null;
      const liveLabels = v.liveLabels.map((l) => {
        const c = { ...l };
        if (l === v.cupLabel)
          cupLabel = c;
        return c;
      });
      if (v.cupLabel && !cupLabel)
        cupLabel = { ...v.cupLabel };
      const cupLines = [];
      for (const l of v.cupLines) {
        const c = copies.get(l);
        if (c)
          cupLines.push(c);
      }
      return { liveLines, liveLabels, cupLabel, cupLines };
    },
    result(s, bars) {
      const n = bars.length;
      const { liveLines, liveLabels } = s.vars;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.points.slice() },
        lines: liveLines.map((l) => ({
          time1: bars[l.x1].time,
          price1: l.y1,
          time2: bars[l.x2].time,
          price2: l.y2,
          color: l.color,
          ...l.dashed ? { style: "dashed" } : {},
          ...l.width !== 1 ? { width: l.width } : {}
        })),
        labels: liveLabels.map((l) => ({
          time: bars[l.x].time,
          price: l.y,
          text: l.text,
          color: l.bull ? cfg.bullColor : cfg.bearColor,
          textColor: l.bull ? "#363A45" : "#FFFFFF",
          style: l.bull ? "label_lower_right" : "label_upper_right",
          textAlign: "left"
        })),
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
  { id: "alert0", title: "Bullish Cup Found", message: 'Bullish Cup Found, Included:{{plot("included")}}' },
  { id: "alert1", title: "Bearish Cup Found", message: 'Bearish Cup Found, Included:{{plot("included")}}' },
  { id: "alert2", title: "Cup Found", message: 'Cup Found, Included:{{plot("included")}}' }
];
var CupFinder = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  CupFinder,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
