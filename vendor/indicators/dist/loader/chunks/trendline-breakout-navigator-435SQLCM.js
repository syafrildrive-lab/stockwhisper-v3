import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/trendline-breakout-navigator.ts
import {
  ta,
  Series,
  color,
  timeframe,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  res: "",
  i1: true,
  i2: true,
  i3: true,
  l1: 60,
  l2: 30,
  l3: 10,
  cBull: "#089981",
  cBear: "#F23645",
  cWickBull: "#085DEF",
  cWickBear: "#FF5D00",
  term: "Long",
  hhll: "None",
  bg: false,
  cc: false
};
var SP = "\xA0".repeat(9);
var inputConfig = [
  { id: "res", type: "timeframe", title: `Period${"\xA0".repeat(8)}`, defval: "" },
  { id: "i1", type: "bool", title: "", defval: true, inline: "1", group: "Swing Length" },
  { id: "i2", type: "bool", title: "", defval: true, inline: "2", group: "Swing Length" },
  { id: "i3", type: "bool", title: "", defval: true, inline: "3", group: "Swing Length" },
  { id: "l1", type: "int", title: `Long${"\xA0".repeat(5)}`, defval: 60, min: 1, inline: "1", group: "Swing Length" },
  { id: "l2", type: "int", title: "Medium", defval: 30, min: 1, inline: "2", group: "Swing Length" },
  { id: "l3", type: "int", title: `Short${"\xA0".repeat(4)}`, defval: 10, min: 1, inline: "3", group: "Swing Length" },
  { id: "cBull", type: "color", title: `Trendline${SP}`, defval: "#089981", inline: "d", group: "Style" },
  { id: "cBear", type: "color", title: "", defval: "#F23645", inline: "d", group: "Style", tooltip: "Bullish/Bearish Trendline" },
  { id: "cWickBull", type: "color", title: `Wick Dot${SP}`, defval: "#085DEF", inline: "w", group: "Style" },
  { id: "cWickBear", type: "color", title: "", defval: "#FF5D00", inline: "w", group: "Style", tooltip: "Bullish/Bearish Wick" },
  { id: "term", type: "string", title: "Term", defval: "Long", options: ["Long", "Medium", "Short"] },
  { id: "hhll", type: "string", title: "HH/LL", defval: "None", options: ["None", "Only HH/LL", "HH/LL & previous H/L"] },
  { id: "bg", type: "bool", title: "Background Color", defval: false },
  { id: "cc", type: "bool", title: "Bar Color", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Long Trendline", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Medium Trendline", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Short Trendline", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Long Trend", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Trendline Breakout Navigator [LuxAlgo]",
  shortTitle: "LuxAlgo - Trendline Breakout Navigator",
  overlay: true
};
var MAX_OBJECTS = 500;
var MAX_BACK = 5e3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var x1Of = (l) => l ? line.get_x1(l) : NaN;
var y1Of = (l) => l ? line.get_y1(l) : NaN;
var x2Of = (l) => l ? line.get_x2(l) : NaN;
var y2Of = (l) => l ? line.get_y2(l) : NaN;
var setXY1 = (l, x, y) => {
  if (l)
    line.set_xy1(l, x, y);
};
var setXY2 = (l, x, y) => {
  if (l)
    line.set_xy2(l, x, y);
};
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const CHART_FG = foregroundColorOf(chart);
  const n = bars.length;
  const { cBull, cBear } = cfg;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const ps = cfg.term === "Long" ? 1 : cfg.term === "Medium" ? 2 : 3;
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const newLine = (x1, y1, x2, y2, css, pos) => line.new(x1, y1, x2, y2, "bar_index", void 0, css, pos === 1 ? "solid" : pos === 2 ? "dashed" : "dotted", pos === 1 ? 2 : 1);
  const newLabel = (x, y, text, textColor, size, style) => {
    label.new(x, y, text, "bar_index", void 0, NaN, style, textColor, size);
  };
  const { htf, latest } = timeframeBars(bars, cfg.res, chart);
  const highs = Series.fromArray(htf, htf.map((b) => b.high));
  const lows = Series.fromArray(htf, htf.map((b) => b.low));
  const swings = (left) => {
    const phH = A(ta.pivothigh(highs, left, 1));
    const plH = A(ta.pivotlow(lows, left, 1));
    const time2 = latest.map((k) => k >= 2 ? htf[k - 2].time : NaN);
    const change = (pivots) => {
      let last = NaN;
      return latest.map((k) => {
        const before = last;
        const v = k >= 0 ? pivots[k] : NaN;
        if (!isNaN(v))
          last = v;
        return last - before;
      });
    };
    const cH = change(phH);
    const cL = change(plH);
    return {
      time2,
      chH: cH.map((v, i) => ne(v, 0) && eq(cL[i], 0)),
      chL: cL.map((v, i) => ne(v, 0) && eq(cH[i], 0))
    };
  };
  const makeDraw = (toggle, left, pos) => {
    const { time2, chH, chL } = swings(left);
    let trend = 0;
    let prevPh = { index: NaN, price: NaN };
    let prevPl = { index: NaN, price: NaN };
    let bn = { lin: null, slope: 0, active: false, cp: null };
    const tilt = (i, v, idx, x, c, bullish) => {
      const cp = bn.cp;
      let slope = (v - cp.price) / (x - cp.index);
      const inside = bullish ? gt(v, y1Of(bn.lin) + slope) && (lt(v, y2Of(bn.lin) + slope) || eq(bn.slope, 0)) : lt(v, y1Of(bn.lin) + slope) && (gt(v, y2Of(bn.lin) + slope) || eq(bn.slope, 0));
      if (!inside)
        return;
      const priceLin = line.get_price(bn.lin, i - idx);
      if (bullish ? gt(c, priceLin) : lt(c, priceLin)) {
        if (ne(bn.slope, 0)) {
          newLabel(i - idx, priceLin, "\u25CF", bullish ? cfg.cWickBull : cfg.cWickBear, void 0, "label_center");
        }
        setXY2(bn.lin, i, v + slope * idx);
        if (eq(bn.slope, 0)) {
          let stop = false;
          let guard = 0;
          while (!stop) {
            if (++guard > 1e5)
              throw new Error("Loop takes too long to execute");
            const arr = [];
            const span = i - x1Of(bn.lin);
            for (let k = 0; k <= span; k++) {
              const lineY = line.get_price(bn.lin, i - k);
              arr.push(bullish ? lineY - bars[i - k].close : bars[i - k].close - lineY);
            }
            let farthest = NaN;
            for (const d of arr)
              if (Number.isFinite(d) && !(d <= farthest))
                farthest = d;
            if (gt(farthest, 0)) {
              const ix = arr.findIndex((d) => Math.abs(d - farthest) <= EPS);
              const nx1 = i - ix;
              const ny1 = bullish ? bars[i - ix].low : bars[i - ix].high;
              cp.index = nx1;
              cp.price = ny1;
              slope = (v - ny1) / (x - nx1);
              setXY2(bn.lin, i, v + slope * idx);
              setXY1(bn.lin, nx1, ny1);
              bn.slope = slope;
            } else {
              setXY2(bn.lin, i, v + slope * idx);
              bn.slope = slope;
              stop = true;
            }
          }
        } else {
          bn.slope = slope;
        }
      } else {
        bn.active = false;
      }
    };
    return (i) => {
      if (!toggle)
        return [trend, NaN];
      const close = bars[i].close;
      if (bn.active) {
        if (x2Of(bn.lin) - x1Of(bn.lin) > MAX_BACK) {
          bn.active = false;
          if (bn.lin)
            line.delete(bn.lin);
        } else {
          setXY2(bn.lin, i, y2Of(bn.lin) + bn.slope);
        }
      }
      if (chH[i]) {
        let v = 0;
        let idx = 0;
        for (let k = 0; k <= MAX_BACK && k <= i; k++) {
          if (gt(bars[i - k].high, v)) {
            v = bars[i - k].high;
            idx = k;
          }
          if (lt(bars[i - k].time, time2[i]))
            break;
        }
        const x = i - idx;
        const c = bars[i - idx].close;
        if (trend < 1) {
          if (gt(v, prevPh.price) && x - prevPh.index > 5 && i - prevPl.index < MAX_BACK) {
            if (pos === ps && cfg.hhll !== "None") {
              newLabel(x, v, "HH\n", CHART_FG, "tiny");
              if (cfg.hhll === "HH/LL & previous H/L") {
                newLabel(prevPh.index, prevPh.price, "\u25CF", CHART_FG, "tiny");
              }
            }
            trend = 1;
            bn = {
              lin: newLine(prevPl.index, prevPl.price, i, prevPl.price, cBull, pos),
              slope: 0,
              active: true,
              cp: { index: prevPl.index, price: prevPl.price }
            };
          } else if (bn.active) {
            tilt(i, v, idx, x, c, false);
          }
        }
        prevPh = { index: x, price: v };
      } else if (trend < 1) {
        if (gt(close, y2Of(bn.lin)))
          bn.active = false;
      }
      if (chL[i]) {
        let v = 1e7;
        let idx = 0;
        for (let k = 0; k <= MAX_BACK && k <= i; k++) {
          if (lt(bars[i - k].low, v)) {
            v = bars[i - k].low;
            idx = k;
          }
          if (lt(bars[i - k].time, time2[i]))
            break;
        }
        const x = i - idx;
        const c = bars[i - idx].close;
        if (trend > -1) {
          if (lt(v, prevPl.price) && x - prevPl.index > 5 && i - prevPh.index < MAX_BACK) {
            if (pos === ps && cfg.hhll !== "None") {
              newLabel(x, v, "\nLL", CHART_FG, "tiny", "label_up");
              if (cfg.hhll === "HH/LL & previous H/L") {
                newLabel(prevPl.index, prevPl.price, "\u25CF", CHART_FG, "tiny", "label_up");
              }
            }
            trend = -1;
            bn = {
              lin: newLine(prevPh.index, prevPh.price, i, prevPh.price, cBear, pos),
              slope: 0,
              active: true,
              cp: { index: prevPh.index, price: prevPh.price }
            };
          } else if (bn.active) {
            tilt(i, v, idx, x, c, true);
          }
        }
        prevPl = { index: x, price: v };
      } else if (trend > -1) {
        if (lt(close, y2Of(bn.lin)))
          bn.active = false;
      }
      return [trend, y2Of(bn.lin)];
    };
  };
  const draw1 = makeDraw(cfg.i1, cfg.l1, 1);
  const draw2 = makeDraw(cfg.i2, cfg.l2, 2);
  const draw3 = makeDraw(cfg.i3, cfg.l3, 3);
  const shade = (css, transp) => String(color.new(css, transp));
  const termOn = cfg.term === "Long" ? cfg.i1 : cfg.term === "Medium" ? cfg.i2 : cfg.i3;
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const barColors = [];
  const bgColors = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const time = bars[i].time;
    const close = bars[i].close;
    const [trend1, value1] = draw1(i);
    const [, value2] = draw2(i);
    const [, value3] = draw3(i);
    plot0.push({ time, value: value1 });
    plot1.push({ time, value: value2 });
    plot2.push({ time, value: value3 });
    plot3.push({ time, value: trend1 });
    if (cfg.cc) {
      const col = gt(close, value1) ? gt(close, value2) ? shade(cBull, gt(close, value3) ? 20 : 43) : shade(cBull, gt(close, value3) ? 66 : 89) : lt(close, value2) ? shade(cBear, lt(close, value3) ? 20 : 43) : shade(cBear, lt(close, value3) ? 66 : 89);
      barColors.push({ time, color: col });
    }
    if (cfg.bg && termOn) {
      const value = cfg.term === "Long" ? value1 : cfg.term === "Medium" ? value2 : value3;
      bgColors.push({ time, color: shade(gt(close, value) ? cBull : cBear, 97) });
    }
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3 },
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    barColors,
    bgColors
  };
}
var TrendlineBreakoutNavigator = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendlineBreakoutNavigator,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
