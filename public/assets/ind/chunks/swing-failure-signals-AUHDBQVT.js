import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/swing-failure-signals.ts
import {
  ta,
  color,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish SFP", message: "Bullish Swing Failure Pattern Detected" },
  { id: "alert1", title: "Bearish SFP", message: "Bearish Swing Failure Pattern Detected" }
];
var defaultInputs = {
  len: 12,
  maxEdge: 50,
  patience: 7,
  tolerance: 0.7,
  bullCol: "#00FFBB",
  bearCol: "#FF1100"
};
var inputConfig = [
  {
    id: "len",
    type: "int",
    title: "Pivot Detection Length",
    defval: 12,
    group: "Calculations",
    tooltip: "The lookback window of the swing high/low detection"
  },
  {
    id: "maxEdge",
    type: "int",
    title: "Max Pivot Point Edge",
    defval: 50,
    group: "Calculations",
    tooltip: "Max history when looking for swing sweeps"
  },
  {
    id: "patience",
    type: "int",
    title: "Patience",
    defval: 7,
    group: "Calculations",
    tooltip: "The maximum bars to wait for a change in direction after a swing has been sweeped"
  },
  {
    id: "tolerance",
    type: "float",
    title: "Trend Noise Filter",
    defval: 0.7,
    group: "Calculations",
    tooltip: "The maximum bars to wait for a change in direction after a swing has been sweeped"
  },
  { id: "bullCol", type: "color", title: "Bullish Colour", defval: "#00FFBB", group: "Appearance" },
  { id: "bearCol", type: "color", title: "Bearish Colour", defval: "#FF1100", group: "Appearance" }
];
var plotConfig = [];
var metadata = {
  title: "Swing Failure Signals [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Swing Failure",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) > EPS;
var MAX_BACK = 4999;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = Math.trunc(cfg.len);
  const maxEdge = Math.trunc(cfg.maxEdge);
  const patience = Math.trunc(cfg.patience);
  const tolerance = cfg.tolerance;
  const bullCol = cfg.bullCol;
  const bearCol = cfg.bearCol;
  const fg = foregroundColorOf(chart);
  const pivh = ta.pivothigh(new Series(bars, (b) => b.high), len, len).toArray();
  const pivl = ta.pivotlow(new Series(bars, (b) => b.low), len, len).toArray();
  const close = bars.map((b) => b.close);
  const open = bars.map((b) => b.open);
  const pivhs = [];
  const pivls = [];
  const tempBull = [];
  const tempBear = [];
  const bearPotential = [];
  const bullPotential = [];
  let barSweepBull = 0;
  let barSweepBear = 0;
  let cisdLevel = NaN;
  let cisdIdx = NaN;
  let trend = 0;
  let prevTrend = NaN;
  let sfpTrendState = 0;
  resetDrawings({ line: 50, label: 50 });
  const markers = [];
  const barColors = [];
  const bullFlags = [];
  const bearFlags = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    let bullsfp = false;
    let bearsfp = false;
    const ph = pivh[i] ?? NaN;
    const pl = pivl[i] ?? NaN;
    if (!Number.isNaN(ph))
      pivhs.unshift(i, ph);
    if (!Number.isNaN(pl))
      pivls.unshift(i, pl);
    while (pivhs.length > 100)
      pivhs.length -= 2;
    while (pivls.length > 100)
      pivls.length -= 2;
    if (tempBull.length > 3)
      tempBull.length = 3;
    if (tempBear.length > 3)
      tempBear.length = 3;
    if (pivhs.length > 1) {
      let lvl = 0;
      for (let k = pivhs.length - 1; k >= 1; k -= 2) {
        if (k < pivhs.length) {
          const pivotPrice = pivhs[k];
          const pivotIdx = pivhs[k - 1];
          if (gt(b.high, pivotPrice)) {
            if (i - pivotIdx < maxEdge) {
              if (gt(pivotPrice, lvl))
                lvl = pivotPrice;
              tempBear.unshift(pivotIdx, pivotPrice, i);
            }
            pivhs.splice(k - 1, 2);
          }
        }
      }
      if (ne(lvl, 0))
        barSweepBear = i;
    }
    if (pivls.length > 1) {
      let lvl = 0;
      for (let k = pivls.length - 1; k >= 1; k -= 2) {
        if (k < pivls.length) {
          const pivotPrice = pivls[k];
          const pivotIdx = pivls[k - 1];
          if (lt(b.low, pivotPrice)) {
            if (i - pivotIdx < maxEdge) {
              if (lt(pivotPrice, lvl) || Math.abs(lvl) <= EPS)
                lvl = pivotPrice;
              tempBull.unshift(pivotIdx, pivotPrice, i);
            }
            pivls.splice(k - 1, 2);
          }
        }
      }
      if (ne(lvl, 0))
        barSweepBull = i;
    }
    if (i > 0 && lt(close[i - 1], open[i - 1]) && gt(b.close, b.open))
      bearPotential.unshift(b.open, i);
    if (i > 0 && gt(close[i - 1], open[i - 1]) && lt(b.close, b.open))
      bullPotential.unshift(b.open, i);
    const c = (k) => k <= i ? close[i - k] : NaN;
    const o = (k) => k <= i ? open[i - k] : NaN;
    let cisd = 0;
    if (bearPotential.length > 0) {
      let inloop = true;
      while (inloop && bearPotential.length > 0) {
        const pIdx = bearPotential[1];
        const pVal = bearPotential[0];
        if (lt(b.close, pVal)) {
          let highest = 0;
          const lenCheck = i - Math.trunc(pIdx);
          if (lenCheck >= 0 && lenCheck < MAX_BACK) {
            for (let k = 0; k <= lenCheck; k++)
              if (gt(c(k), highest))
                highest = c(k);
            let running = true;
            let init = lenCheck + 1;
            let top = 0;
            while (running && init < MAX_BACK) {
              if (lt(c(init), o(init))) {
                top = o(init);
                init += 1;
              } else {
                running = false;
              }
            }
            const denom = top - pVal;
            if (ne(denom, 0) && gt((highest - pVal) / denom, tolerance)) {
              cisdLevel = pVal;
              cisdIdx = Math.trunc(pIdx);
              bearPotential.length = 0;
              cisd = 1;
              inloop = false;
            } else {
              bearPotential.splice(0, 2);
            }
          } else {
            bearPotential.splice(0, 2);
          }
        } else {
          inloop = false;
        }
      }
    }
    if (bullPotential.length > 0) {
      let inloop = true;
      while (inloop && bullPotential.length > 0) {
        const pIdx = bullPotential[1];
        const pVal = bullPotential[0];
        if (gt(b.close, pVal)) {
          let lowest = b.close;
          const lenCheck = i - Math.trunc(pIdx);
          if (lenCheck >= 0 && lenCheck < MAX_BACK) {
            for (let k = 0; k <= lenCheck; k++)
              if (lt(c(k), lowest))
                lowest = c(k);
            let running = true;
            let init = lenCheck + 1;
            let bottom = 0;
            while (running && init < MAX_BACK) {
              if (gt(c(init), o(init))) {
                bottom = o(init);
                init += 1;
              } else {
                running = false;
              }
            }
            const denom = pVal - bottom;
            if (ne(denom, 0) && gt((pVal - lowest) / denom, tolerance)) {
              cisdLevel = pVal;
              cisdIdx = Math.trunc(pIdx);
              bullPotential.length = 0;
              cisd = 2;
              inloop = false;
            } else {
              bullPotential.splice(0, 2);
            }
          } else {
            bullPotential.splice(0, 2);
          }
        } else {
          inloop = false;
        }
      }
    }
    trend = cisd === 1 ? -1 : cisd === 2 ? 1 : trend;
    if (prevTrend <= 0 && trend > 0 && i - barSweepBull < patience)
      bullsfp = true;
    if (prevTrend >= 0 && trend < 0 && i - barSweepBear < patience)
      bearsfp = true;
    prevTrend = trend;
    const draw = (temp, col, style) => {
      if (temp.length >= 3) {
        const lx = Math.trunc(temp[0]);
        const ly = temp[1];
        const lineStart = lx - len;
        const lineEnd = Math.trunc(temp[2]);
        line.new(lineStart, ly, lineEnd, ly, "bar_index", "none", col, "dashed", 1);
        const midX = Math.trunc((lineStart + lineEnd) / 2);
        label.new(midX, ly, "$", "bar_index", "price", String(color.new(col, 100)), style, col);
      }
      if (!Number.isNaN(cisdIdx))
        line.new(cisdIdx, cisdLevel, i, cisdLevel, "bar_index", "none", col, "solid", 1);
    };
    if (bullsfp)
      draw(tempBull, bullCol, "label_up");
    if (bearsfp)
      draw(tempBear, bearCol, "label_down");
    bullFlags.push(bullsfp);
    bearFlags.push(bearsfp);
    if (bullsfp)
      sfpTrendState = 1;
    else if (bearsfp)
      sfpTrendState = -1;
    else if (sfpTrendState === 1 && trend === -1)
      sfpTrendState = 0;
    else if (sfpTrendState === -1 && trend === 1)
      sfpTrendState = 0;
    if (sfpTrendState !== 0)
      barColors.push({ time: b.time, color: sfpTrendState === 1 ? bullCol : bearCol });
    if (bullsfp) {
      markers.push({
        time: b.time,
        position: "atPriceBottom",
        price: b.low,
        shape: "labelUp",
        color: bullCol,
        text: "\u25B2",
        textColor: fg,
        size: "small"
      });
    }
    if (bearsfp) {
      markers.push({
        time: b.time,
        position: "atPriceTop",
        price: b.high,
        shape: "labelDown",
        color: bearCol,
        text: "\u25BC",
        textColor: fg,
        size: "small"
      });
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lines = line.all().map((l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    ...l.style === "dashed" ? { style: "dashed" } : {}
  }));
  const labels = label.all().map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    lines,
    labels,
    // alertcondition(bullsfp, 'Bullish SFP') / alertcondition(bearsfp, 'Bearish SFP')
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var SwingFailureSignals = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SwingFailureSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
