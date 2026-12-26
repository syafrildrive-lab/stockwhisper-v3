// src/community/trend-lines-for-rsi-cci-momentum-obv.ts
import {
  ta,
  color,
  line,
  Series,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  indi: "RSI",
  src: "close",
  rsiLen: 14,
  cciLen: 20,
  momLen: 10,
  prd: 10,
  ppNum: 3
};
var inputConfig = [
  { id: "indi", type: "string", title: "Indicator", defval: "RSI", options: ["RSI", "CCI", "OBV", "Momentum"] },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "cciLen", type: "int", title: "CCI Length", defval: 20, min: 1 },
  { id: "momLen", type: "int", title: "Momentum Length", defval: 10, min: 1 },
  { id: "prd", type: "int", title: "Pivot Point Period", defval: 10, min: 5, max: 50 },
  { id: "ppNum", type: "int", title: "Number of Pivot Point to check", defval: 3, min: 2, max: 3 }
];
var BLUE = "#2196F3";
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Indicator", color: BLUE, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_upper", price: 70, title: "Upper Level", color: GRAY, linestyle: "dashed" },
  { id: "hline_lower", price: 30, title: "Lower Level", color: GRAY, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_levels", plot1: "hline_upper", plot2: "hline_lower", color: String(color.new("#9915ff", 90)) }
];
var metadata = {
  title: "Trend Lines for RSI, CCI, Momentum, OBV",
  shortTitle: "Trend Lines for RSI, CCI, Momentum, OBV",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function sourceOf(b, src) {
  switch (src) {
    case "open":
      return b.open;
    case "high":
      return b.high;
    case "low":
      return b.low;
    case "hl2":
      return (b.high + b.low) / 2;
    case "hlc3":
      return (b.high + b.low + b.close) / 3;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    case "hlcc4":
      return (b.high + b.low + b.close + b.close) / 4;
    default:
      return b.close;
  }
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = Math.trunc(cfg.prd);
  const ppNum = Math.trunc(cfg.ppNum);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const srcSeries = new Series(bars, (b) => sourceOf(b, cfg.src));
  const osc = cfg.indi === "RSI" ? A(ta.rsi(srcSeries, cfg.rsiLen)) : cfg.indi === "CCI" ? A(ta.cci(srcSeries, cfg.cciLen)) : cfg.indi === "Momentum" ? A(ta.cci(srcSeries, cfg.momLen)) : A(ta.obv(bars));
  const oscSeries = Series.fromArray(bars, osc);
  const ph = A(ta.pivothigh(oscSeries, prd, prd));
  const pl = A(ta.pivotlow(oscSeries, prd, prd));
  const srcAt = (i) => i >= 0 && i < n && !Number.isNaN(osc[i]) ? osc[i] : 0;
  resetDrawings({ line: 50 });
  if (n > 0) {
    const last = n - 1;
    setDrawingBar(last, true);
    const latest = (p) => {
      const pos = [];
      for (let i = last; i >= 0 && pos.length < 3; i--)
        if (!Number.isNaN(p[i]) && p[i] !== 0)
          pos.push(i);
      while (pos.length < 3)
        pos.push(NaN);
      return pos;
    };
    const valueOf = (pos) => Number.isNaN(pos) ? srcAt(last) : srcAt(pos - prd);
    const lowPos = latest(pl);
    const highPos = latest(ph);
    const lowVal = lowPos.map(valueOf);
    const highVal = highPos.map(valueOf);
    let countLo = 0;
    let countHi = 0;
    for (let p1 = 1; p1 <= ppNum - 1; p1++) {
      let uv1 = 0;
      let uv2 = 0;
      let up1 = 0;
      let up2 = 0;
      for (let p2 = ppNum; p2 >= p1 + 1; p2--) {
        const val1 = lowVal[p1 - 1];
        const val2 = lowVal[p2 - 1];
        const pos1 = lowPos[p1 - 1];
        const pos2 = lowPos[p2 - 1];
        if (gt(val1, val2)) {
          const diff = (val1 - val2) / (pos1 - pos2);
          let hline = val2 + diff;
          let lloc = last;
          let valid = true;
          for (let x = pos2 + 1 - prd; x <= last; x++) {
            if (lt(srcAt(x), hline))
              valid = false;
            lloc = x;
            hline += diff;
          }
          if (valid) {
            uv1 = hline;
            uv2 = val2;
            up1 = lloc;
            up2 = pos2;
            break;
          }
        }
      }
      let dv1 = 0;
      let dv2 = 0;
      let dp1 = 0;
      let dp2 = 0;
      for (let p2 = ppNum; p2 >= p1 + 1; p2--) {
        const val1 = highVal[p1 - 1];
        const val2 = highVal[p2 - 1];
        const pos1 = highPos[p1 - 1];
        const pos2 = highPos[p2 - 1];
        if (lt(val1, val2)) {
          const diff = (val2 - val1) / (pos1 - pos2);
          let hline = val2 - diff;
          let lloc = last;
          let valid = true;
          for (let x = pos2 + 1 - prd; x <= last; x++) {
            if (gt(srcAt(x), hline)) {
              valid = false;
              break;
            }
            lloc = x;
            hline -= diff;
          }
          if (valid) {
            dv1 = hline;
            dv2 = val2;
            dp1 = lloc;
            dp2 = pos2;
            break;
          }
        }
      }
      if (up1 !== 0 && up2 !== 0 && !Number.isNaN(up2)) {
        countLo++;
        if (countLo <= 3)
          line.new(up2 - prd, uv2, up1, uv1, "bar_index", "none", BLUE);
      }
      if (dp1 !== 0 && dp2 !== 0 && !Number.isNaN(dp2)) {
        countHi++;
        if (countHi <= 3)
          line.new(dp2 - prd, dv2, dp1, dv1, "bar_index", "none", BLUE);
      }
    }
    setDrawingBar(null);
  }
  const drawn = drawingOutputs(bars);
  resetDrawings();
  const plot0 = bars.map((b, i) => ({ time: b.time, value: osc[i] }));
  const levels = cfg.indi === "RSI" ? [70, 30] : cfg.indi === "CCI" ? [100, -100] : null;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    hlines: levels ? [
      { value: levels[0], options: { title: "Upper Level", color: GRAY, linestyle: "dashed" } },
      { value: levels[1], options: { title: "Lower Level", color: GRAY, linestyle: "dashed" } }
    ] : [],
    fills: levels ? [{ plot1: "hline_upper", plot2: "hline_lower", options: { color: String(color.new("#9915ff", 90)) } }] : [],
    lines: drawn.lines ?? []
  };
}
var TrendLinesForRsiCciMomentumObv = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  TrendLinesForRsiCciMomentumObv,
  calculate,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
