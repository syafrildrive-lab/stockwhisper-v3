import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-lines-v2.ts
import { time as pineTime } from "oakscriptjs";
var defaultInputs = {
  startYear: 2020,
  startMonth: 1,
  startDay: 1,
  prd: 20,
  ppNum: 3,
  utcol: "#00E676",
  dtcol: "#FF5252"
};
var inputConfig = [
  { id: "startYear", type: "int", title: "Start Year", defval: 2020 },
  { id: "startMonth", type: "int", title: "Start Month", defval: 1 },
  { id: "startDay", type: "int", title: "Start day", defval: 1 },
  { id: "prd", type: "int", title: "Pivot Period", defval: 20, min: 10, max: 50 },
  { id: "ppNum", type: "int", title: "Number of Pivot Points to check", defval: 3, min: 2, max: 6 },
  { id: "utcol", type: "color", title: "Colors", defval: "#00E676" },
  // Pine title is '' (same inline row as 'Colors')
  { id: "dtcol", type: "color", title: "Colors (down)", defval: "#FF5252" }
];
var plotConfig = [];
var metadata = {
  title: "Trend Lines v2",
  shortTitle: "TLv2",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const { startYear, startMonth, startDay, prd, ppNum, utcol, dtcol } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ph = new PivotStep(prd, prd, true);
      const pl = new PivotStep(prd, prd, false);
      return { ph, pl, steps: [ph, pl], vars: { tval: [], tpos: [], bval: [], bpos: [] }, lists: [], series: [] };
    },
    copyVars: (v) => ({ tval: v.tval.slice(), tpos: v.tpos.slice(), bval: v.bval.slice(), bpos: v.bpos.slice() }),
    bar(s, i, bars) {
      const b = bars[i];
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      const { tval, tpos, bval, bpos } = s.vars;
      if (ph != null && !isNaN(ph) && ph !== 0) {
        tval.unshift(ph);
        tpos.unshift(i);
        if (tval.length > ppNum) {
          tval.pop();
          tpos.pop();
        }
      }
      if (pl != null && !isNaN(pl) && pl !== 0) {
        bval.unshift(pl);
        bpos.unshift(i);
        if (bval.length > ppNum) {
          bval.pop();
          bpos.pop();
        }
      }
    },
    result(s, bars, chart) {
      const n = bars.length;
      const { tval, tpos, bval, bpos } = s.vars;
      const lines = [];
      const maxline = 3;
      const lastBar = n - 1;
      const startTime = (chart?.timezone === void 0 ? Date.UTC(startYear, startMonth - 1, startDay, 0, 0, 0) : pineTime.timestamp(chart.timezone, startYear, startMonth, startDay, 0, 0, 0)) / 1e3;
      if (n === 0 || bars[lastBar].time < startTime) {
        return {
          metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
          plots: {},
          lines: []
        };
      }
      let countlinelo = 0;
      let countlinehi = 0;
      for (let p1 = 0; p1 <= ppNum - 2; p1++) {
        let uv1 = 0, uv2 = 0, up1 = 0, up2 = 0;
        if (countlinelo < maxline && bval.length > p1) {
          for (let p2 = ppNum - 1; p2 >= p1 + 1; p2--) {
            if (p2 >= bval.length)
              continue;
            const val1 = bval[p1];
            const val2 = bval[p2];
            const pos1 = bpos[p1];
            const pos2 = bpos[p2];
            if (gt(val1, val2) && pos1 !== pos2) {
              const diff = (val1 - val2) / (pos1 - pos2);
              let hline = val2 + diff;
              let lloc = lastBar;
              let valid = true;
              const startCheck = Math.max(0, pos2 + 1 - prd);
              for (let x = startCheck; x <= lastBar; x++) {
                if (lt(bars[x].close, hline)) {
                  valid = false;
                  break;
                }
                lloc = x;
                hline = hline + diff;
              }
              if (valid) {
                uv1 = hline - diff;
                uv2 = val2;
                up1 = lloc;
                up2 = pos2;
                break;
              }
            }
          }
        }
        let dv1 = 0, dv2 = 0, dp1 = 0, dp2 = 0;
        if (countlinehi < maxline && tval.length > p1) {
          for (let p2 = ppNum - 1; p2 >= p1 + 1; p2--) {
            if (p2 >= tval.length)
              continue;
            const val1 = tval[p1];
            const val2 = tval[p2];
            const pos1 = tpos[p1];
            const pos2 = tpos[p2];
            if (lt(val1, val2) && pos1 !== pos2) {
              const diff = (val2 - val1) / (pos1 - pos2);
              let hline = val2 - diff;
              let lloc = lastBar;
              let valid = true;
              const startCheck = Math.max(0, pos2 + 1 - prd);
              for (let x = startCheck; x <= lastBar; x++) {
                if (gt(bars[x].close, hline)) {
                  valid = false;
                  break;
                }
                lloc = x;
                hline = hline - diff;
              }
              if (valid) {
                dv1 = hline + diff;
                dv2 = val2;
                dp1 = lloc;
                dp2 = pos2;
                break;
              }
            }
          }
        }
        if (up1 !== 0 && up2 !== 0 && countlinelo < maxline) {
          countlinelo++;
          const startIdx = Math.max(0, up2 - prd);
          lines.push({
            time1: bars[startIdx].time,
            price1: uv2,
            time2: bars[up1].time,
            price2: uv1,
            color: utcol,
            width: 1,
            style: "solid"
          });
        }
        if (dp1 !== 0 && dp2 !== 0 && countlinehi < maxline) {
          countlinehi++;
          const startIdx = Math.max(0, dp2 - prd);
          lines.push({
            time1: bars[startIdx].time,
            price1: dv2,
            time2: bars[dp1].time,
            price2: dv1,
            color: dtcol,
            width: 1,
            style: "solid"
          });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines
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
var TrendLinesV2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendLinesV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
