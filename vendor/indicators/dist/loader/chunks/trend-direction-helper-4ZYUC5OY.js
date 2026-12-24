// src/community/trend-direction-helper.ts
import {
  ta,
  Series,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  td: true,
  risk: 14,
  size: "normal",
  textUp: "B",
  textDn: "S",
  showSR: true,
  left: 50,
  right: 25,
  quickRight: 5,
  showHHLL: false,
  showZZ: true,
  percent: 1.75
};
var inputConfig = [
  { id: "td", type: "bool", title: "== TREND DIRECTION ==", defval: true },
  { id: "risk", type: "int", title: "Risk", defval: 14 },
  { id: "size", type: "string", title: "Size", defval: "normal", options: ["tiny", "normal", "large", "huge"] },
  { id: "textUp", type: "string", title: "TEXT Buy", defval: "B" },
  { id: "textDn", type: "string", title: "TEXT Sell", defval: "S" },
  { id: "showSR", type: "bool", title: "Show Supports & Resistances", defval: true },
  { id: "left", type: "int", title: "Left Pivot", defval: 50 },
  { id: "right", type: "int", title: "Right Pivot", defval: 25 },
  { id: "quickRight", type: "int", title: "Quick Right Pivot", defval: 5 },
  { id: "showHHLL", type: "bool", title: "Show Higher/Highs and Lower Lows labels", defval: false },
  { id: "showZZ", type: "bool", title: "Show ZIG ZAG Lines", defval: true },
  { id: "percent", type: "float", title: "Percent of last pivot price for zigzag reversal:", defval: 1.75, min: 0, max: 99, step: 0.25 }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var MAROON = "#880E4F";
var PLOT_BLUE = "#2196F3";
var LABEL_UP = "rgba(0, 188, 212, 0.8)";
var LABEL_DN = "rgba(255, 82, 82, 0.8)";
var TEXT_UP = "rgba(136, 14, 79, 0.8)";
var TEXT_DN = "rgba(54, 58, 69, 0.8)";
var ZZ_COL1 = "#6d8b0d90";
var ZZ_COL2 = "#bb704590";
var ZZ_WIDTH = 5;
var MAX_LABELS = 50;
var ZZ_POINTS = 11;
var level = (id, title) => ({ id, title, color: PLOT_BLUE, lineWidth: 2, style: "circles" });
var plotConfig = [
  level("plot0", "Quick Pivot High"),
  level("plot1", "Quick Pivot Low"),
  level("plot2", "Pivot High"),
  level("plot3", "Pivot Low"),
  level("plot4", "Pivot High 2"),
  level("plot5", "Pivot Low 2"),
  level("plot6", "Pivot High 3"),
  level("plot7", "Pivot Low 3")
];
var metadata = {
  title: "Trend Direction Helper",
  shortTitle: "TDH",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var truthy = (v) => !Number.isNaN(v) && Math.abs(v) > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  if (n > 0 && cfg.risk < 5) {
    throw new Error(
      "Error on bar 0: The script attempts to reference historical data that is too far from the current bar (-1 bars back). The history-referencing length for the expression must be a value between 0 and 10000."
    );
  }
  if (n > 0 && cfg.risk > 10005) {
    throw new Error(
      "Error on bar 0: Invalid number of bars back specified in the history-referencing operator. It accepts a value between 0 and 10000."
    );
  }
  const wprLength = Math.abs(cfg.risk / 180) + 1;
  const x1 = 60 + cfg.risk;
  const x2 = 20 - cfg.risk;
  const upper = A(ta.highest(S(high), wprLength));
  const lower = A(ta.lowest(S(low), wprLength));
  const value2 = bars.map((b, i) => 100 - Math.abs(100 * (b.close - upper[i]) / (upper[i] - lower[i])));
  resetDrawings({ label: MAX_LABELS });
  const upLabel = varDrawing();
  const dnLabel = varDrawing();
  const labelInfo = /* @__PURE__ */ new Map();
  const newLabel = (bar, up, above) => {
    const obj = label.new(bar, NaN, up ? cfg.textUp : cfg.textDn, "bar_index", above ? "abovebar" : "belowbar");
    labelInfo.set(obj, { bar, up, above });
    return obj;
  };
  const cond = (pivot2) => S(A(pivot2).map((v) => truthy(v) ? 1 : 0));
  const back = (a, k) => S(a.map((_v, i) => at(a, i - k)));
  const pivotHigh = cond(ta.pivothigh(S(high), cfg.left, cfg.right));
  const pivotLow = cond(ta.pivotlow(S(low), cfg.left, cfg.right));
  const quickPivotHigh = cond(ta.pivothigh(S(high), cfg.left, cfg.quickRight));
  const quickPivotLow = cond(ta.pivotlow(S(low), cfg.left, cfg.quickRight));
  const highRight = back(high, cfg.right);
  const lowRight = back(low, cfg.right);
  const levels = [
    A(ta.valuewhen(quickPivotHigh, back(high, cfg.quickRight), 0)),
    A(ta.valuewhen(quickPivotLow, back(low, cfg.quickRight), 0)),
    A(ta.valuewhen(pivotHigh, highRight, 0)),
    A(ta.valuewhen(pivotLow, lowRight, 0)),
    A(ta.valuewhen(pivotHigh, highRight, 1)),
    A(ta.valuewhen(pivotLow, lowRight, 1)),
    A(ta.valuewhen(pivotHigh, highRight, 2)),
    A(ta.valuewhen(pivotLow, lowRight, 2))
  ];
  const topHighs = [];
  const botLows = [];
  const markers = [];
  const percent = cfg.percent / 100;
  let pivot = NaN;
  let isDirectionUp = null;
  let htrack = NaN;
  let ltrack = NaN;
  const xs = new Array(ZZ_POINTS).fill(NaN);
  const ys = new Array(ZZ_POINTS).fill(NaN);
  const compared = [];
  try {
    for (let i = 0; i < n; i++) {
      const bar = bars[i];
      setDrawingBar(i, i === n - 1);
      let ii1 = 1;
      for (let k = 1; k <= 50; k++) {
        const v = at(value2, i - k);
        if (gt(x2, v) || gt(v, x1)) {
          ii1 = k;
          break;
        }
      }
      const ref = at(value2, i - ii1);
      const dn = gt(x2, value2[i]) && gt(ref, x1) ? ii1 : 0;
      const up = gt(value2[i], x1) && gt(x2, ref) ? ii1 : 0;
      if (up !== 0)
        upLabel.value = newLabel(i, true, false);
      if (dn !== 0)
        dnLabel.value = newLabel(i, up !== 0, true);
      if (i >= 4) {
        const top = gt(high[i - 2], high[i - 4]) && ge(high[i - 2], high[i - 3]) && ge(high[i - 2], high[i - 1]) && gt(high[i - 2], high[i]);
        const bot = gt(low[i - 4], low[i - 2]) && ge(low[i - 3], low[i - 2]) && le(low[i - 2], low[i - 1]) && gt(low[i], low[i - 2]);
        const time = bars[i - 2].time;
        if (top) {
          topHighs.push(high[i - 2]);
          const [v2, v1, v0] = [at(topHighs, topHighs.length - 3), at(topHighs, topHighs.length - 2), high[i - 2]];
          const higherHigh = gt(v0, v1) && gt(v0, v2);
          const lowerHigh = gt(v1, v0) && gt(v2, v0);
          if (cfg.showHHLL && higherHigh)
            markers.push({ time, position: "aboveBar", shape: "square", color: MAROON, text: "[HH]", textColor: PLOT_BLUE, id: "shape0" });
          if (cfg.showHHLL && lowerHigh)
            markers.push({ time, position: "aboveBar", shape: "square", color: MAROON, text: "[LH]", textColor: PLOT_BLUE, id: "shape1" });
        }
        if (bot) {
          botLows.push(low[i - 2]);
          const [v2, v1, v0] = [at(botLows, botLows.length - 3), at(botLows, botLows.length - 2), low[i - 2]];
          const higherLow = gt(v0, v1) && gt(v0, v2);
          const lowerLow = gt(v1, v0) && gt(v2, v0);
          if (cfg.showHHLL && higherLow)
            markers.push({ time, position: "belowBar", shape: "square", color: GREEN, text: "[HL]", textColor: PLOT_BLUE, id: "shape2" });
          if (cfg.showHHLL && lowerLow)
            markers.push({ time, position: "belowBar", shape: "square", color: GREEN, text: "[LL]", textColor: PLOT_BLUE, id: "shape3" });
        }
      }
      const prevPivot = pivot;
      const prevHtrack = htrack;
      const prevLtrack = ltrack;
      if (i >= 1) {
        const reverseRange = (Number.isNaN(prevPivot) ? 0 : prevPivot) * percent;
        if (isDirectionUp === null)
          isDirectionUp = true;
        if (isDirectionUp) {
          htrack = Math.max(Math.max(bar.high, high[i - 1]), Number.isNaN(prevHtrack) ? bar.high : prevHtrack);
          ltrack = NaN;
          if (gt(prevHtrack - reverseRange, bar.close)) {
            pivot = htrack;
            isDirectionUp = false;
          }
        }
        if (!isDirectionUp) {
          ltrack = Math.min(Math.min(bar.low, low[i - 1]), Number.isNaN(prevLtrack) ? bar.low : prevLtrack);
          htrack = NaN;
          if (gt(bar.close, prevLtrack + reverseRange)) {
            pivot = ltrack;
            isDirectionUp = true;
          }
        }
      }
      const zz = truthy(pivot - prevPivot) ? pivot : NaN;
      let mode = null;
      if (truthy(zz)) {
        if (Number.isNaN(ys[1])) {
          mode = "push";
        } else {
          compared.push(zz);
          const f1 = at(compared, compared.length - 2);
          const f2 = at(compared, compared.length - 3);
          if (gt(zz, f1) && gt(zz, f2))
            mode = gt(ys[1], ys[0]) ? "push" : "replace";
          if (gt(f1, zz) && gt(f2, zz))
            mode = gt(ys[0], ys[1]) ? "push" : "replace";
        }
      }
      if (mode === "push") {
        xs.unshift(bar.time);
        ys.unshift(zz);
        xs.length = ZZ_POINTS;
        ys.length = ZZ_POINTS;
      } else if (mode === "replace") {
        xs[0] = bar.time;
        ys[0] = zz;
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const lines = [];
  if (cfg.showZZ && n > 0) {
    for (let k = 0; k < 8; k++) {
      if (Number.isNaN(ys[k]) || Number.isNaN(ys[k + 1]))
        continue;
      lines.push({
        time1: xs[k],
        price1: ys[k],
        time2: xs[k + 1],
        price2: ys[k + 1],
        color: gt(ys[k], ys[k + 1]) ? ZZ_COL1 : ZZ_COL2,
        width: ZZ_WIDTH,
        style: "solid"
      });
    }
  }
  const size = cfg.size;
  const labels = label.all().map((obj) => labelInfo.get(obj)).map((l) => ({
    time: bars[l.bar].time,
    price: NaN,
    yloc: l.above ? "abovebar" : "belowbar",
    text: l.up ? cfg.textUp : cfg.textDn,
    color: l.up ? LABEL_UP : LABEL_DN,
    textColor: l.up ? TEXT_UP : TEXT_DN,
    style: l.up ? "label_up" : "label_down",
    size
  }));
  resetDrawings();
  const plots = {};
  levels.forEach((lv, k) => {
    plots[`plot${k}`] = bars.map((b, i) => i === n - 1 && cfg.showSR && Number.isFinite(lv[i]) ? { time: b.time, value: lv[i], color: ge(b.close, lv[i]) ? GREEN : RED } : { time: b.time, value: NaN });
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    labels,
    lines
  };
}
var TrendDirectionHelper = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendDirectionHelper,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
