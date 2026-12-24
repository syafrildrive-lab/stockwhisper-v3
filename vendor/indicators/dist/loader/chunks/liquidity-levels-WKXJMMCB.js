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

// src/community/liquidity-levels.ts
var defaultInputs = {
  length: 20,
  show: 5,
  lineCol: "Fixed",
  lvlStyle: "solid",
  relativeColUp: "#2157f3",
  relativeColDn: "#ff5d00",
  fixedCol: "#2157f3",
  showHist: true,
  distWin: 200,
  upCol: "rgba(33,87,243,0.5)",
  dnCol: "rgba(255,93,0,0.5)"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20, min: 1 },
  { id: "show", type: "int", title: "Number Of Levels", defval: 5, min: 1 },
  { id: "lineCol", type: "string", title: "Levels Color Mode", defval: "Fixed", options: ["Relative", "Random", "Fixed"] },
  // Pine options '──' / '- - -' / '· · ·'
  { id: "lvlStyle", type: "string", title: "Levels Style", defval: "solid", options: ["solid", "dashed", "dotted"] },
  { id: "relativeColUp", type: "color", title: "", defval: "#2157f3" },
  { id: "relativeColDn", type: "color", title: "", defval: "#ff5d00" },
  { id: "fixedCol", type: "color", title: "Fixed Color", defval: "#2157f3" },
  { id: "showHist", type: "bool", title: "Show Histogram", defval: true },
  { id: "distWin", type: "int", title: "Histogram Window", defval: 200, max: 500 },
  { id: "upCol", type: "color", title: "Bins Colors", defval: "rgba(33,87,243,0.5)" },
  { id: "dnCol", type: "color", title: "", defval: "rgba(255,93,0,0.5)" }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Levels [LuxAlgo]",
  shortTitle: "LiqLevels",
  overlay: true
};
function study(inputs) {
  const { length, show, lineCol, lvlStyle, relativeColUp, relativeColDn, fixedCol, showHist, distWin, upCol, dnCol } = { ...defaultInputs, ...inputs };
  let lineColors = [];
  return {
    init() {
      lineColors = [];
      for (let i = 0; i < show; i++) {
        if (lineCol === "Random") {
          const r = () => Math.round(Math.random() * 255);
          lineColors.push(`rgb(${r()},${r()},${r()})`);
        } else {
          lineColors.push(fixedCol);
        }
      }
      const phv = new PivotStep(length, length, true);
      return { phv, steps: [phv], vars: { pals: [] }, lists: [], series: [] };
    },
    bar(s, i, bars) {
      const phv = s.phv.step(i, bars[i].volume ?? 0);
      if (!isNaN(phv) && phv !== 0 && i >= length) {
        const pals = s.vars.pals;
        pals.unshift(bars[i - length].close);
        if (pals.length > show) {
          pals.pop();
        }
      }
    },
    copyVars: (v) => ({ pals: v.pals.slice() }),
    result(s, bars) {
      const n = bars.length;
      const pals = s.vars.pals.slice().sort((a, b) => a - b);
      const lines = [];
      const boxes = [];
      if (n === 0) {
        return {
          metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
          plots: {},
          lines,
          boxes
        };
      }
      const lastBar = bars[n - 1];
      pals.forEach((lvl, index) => {
        const col = lineCol === "Relative" ? lastBar.close > lvl ? relativeColUp : relativeColDn : lineColors[index];
        lines.push({
          time1: bars[Math.max(0, n - 2)].time,
          price1: lvl,
          time2: lastBar.time,
          price2: lvl,
          color: col,
          width: 1,
          style: lvlStyle,
          extend: "left"
        });
      });
      if (showHist && show >= 2 && pals.length >= 2) {
        const bull = new Array(show - 1).fill(0);
        const bear = new Array(show - 1).fill(0);
        for (let i = 0; i <= distWin - 1 && i < n; i++) {
          const b = bars[n - 1 - i];
          const idx = binarySearchRightmost(pals, b.close);
          if (idx >= 1 && idx < show) {
            if (b.close > b.open)
              bull[idx - 1]++;
            else
              bear[idx - 1]++;
          }
        }
        const interval = barInterval(bars);
        const at = (k) => barTime(bars, n - 1 + k, interval);
        for (let index = 0; index < Math.min(show - 1, pals.length - 1); index++) {
          boxes.push({ time1: at(0), price1: pals[index], time2: at(bull[index]), price2: pals[index + 1], bgColor: upCol, borderColor: "transparent" });
          boxes.push({
            time1: at(bull[index]),
            price1: pals[index],
            time2: at(bull[index] + bear[index]),
            price2: pals[index + 1],
            bgColor: dnCol,
            borderColor: "transparent"
          });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines,
        boxes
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
var LiquidityLevels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
function binarySearchRightmost(sorted, value) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (sorted[mid] <= value)
      lo = mid + 1;
    else
      hi = mid;
  }
  return lo > 0 && sorted[lo - 1] === value ? lo - 1 : lo;
}
export {
  LiquidityLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
