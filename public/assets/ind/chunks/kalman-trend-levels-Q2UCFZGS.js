// src/community/kalman-trend-levels.ts
import {
  ta,
  str,
  math,
  color,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  shortLen: 50,
  longLen: 150,
  retestSig: false,
  candleColor: true,
  upperCol: "#13bd6e",
  lowerCol: "#af0d4b"
};
var inputConfig = [
  { id: "shortLen", type: "int", title: "short_len", defval: 50 },
  { id: "longLen", type: "int", title: "long_len", defval: 150 },
  { id: "retestSig", type: "bool", title: "Retest Signals", defval: false },
  { id: "candleColor", type: "bool", title: "Candle Color", defval: true },
  { id: "upperCol", type: "color", title: "up", defval: "#13bd6e", inline: "colors" },
  { id: "lowerCol", type: "color", title: "dn", defval: "#af0d4b", inline: "colors" }
];
var plotConfig = [
  { id: "plot0", title: "Short Kalman", color: "#13bd6e", lineWidth: 1 },
  { id: "plot1", title: "Long Kalman", color: "#13bd6e", lineWidth: 2 }
];
var metadata = {
  title: "Kalman Trend Levels [BigBeluga]",
  shortTitle: "Kalman Trend Levels [BigBeluga]",
  overlay: true
};
var MAX_OBJECTS = 500;
var GRAY = "#787B86";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
function kalmanFilter(src, length, R = 0.01, Q = 0.1) {
  const out = new Array(src.length);
  let estimate = NaN;
  let errorEst = 1;
  const errorMeas = R * length;
  for (let i = 0; i < src.length; i++) {
    if (Number.isNaN(estimate))
      estimate = i >= 1 ? src[i - 1] : NaN;
    const prediction = estimate;
    const kalmanGain = errorEst / (errorEst + errorMeas);
    estimate = prediction + kalmanGain * (src[i] - prediction);
    errorEst = (1 - kalmanGain) * errorEst + Q / length;
    out[i] = estimate;
  }
  return out;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const upperCol = cfg.upperCol;
  const lowerCol = cfg.lowerCol;
  const close = bars.map((b) => b.close);
  const atr = ta.atr(bars, 200).toArray().map((v) => (v ?? NaN) * 0.5);
  const shortKalman = kalmanFilter(close, cfg.shortLen);
  const longKalman = kalmanFilter(close, cfg.longLen);
  resetDrawings({ label: MAX_OBJECTS, box: MAX_OBJECTS });
  const lowerBox = varDrawing();
  const upperBox = varDrawing();
  const upBox = String(color.new(upperCol, 60));
  const dnBox = String(color.new(lowerCol, 60));
  const bottomOf = (b) => b ? box.get_bottom(b) : NaN;
  const topOf = (b) => b ? box.get_top(b) : NaN;
  const plots = { plot0: [], plot1: [] };
  const fillBottom = [];
  const fillTop = [];
  const candles = [];
  let prevTrendUp = false;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const s = shortKalman[i];
    const s2 = i >= 2 ? shortKalman[i - 2] : NaN;
    const trendUp = gt(s, longKalman[i]);
    const trendCol = trendUp ? upperCol : lowerCol;
    const trendCol1 = gt(s, s2) ? upperCol : lowerCol;
    const candleCol = cfg.candleColor ? trendUp && gt(s, s2) ? upperCol : !trendUp && lt(s, s2) ? lowerCol : GRAY : "transparent";
    const changed = i > 0 && trendUp !== prevTrendUp;
    if (trendUp && !prevTrendUp) {
      label.new(
        i,
        s,
        "\u{1F879}\n" + str.tostring(math.round(b.close, 1)),
        "bar_index",
        "price",
        "transparent",
        "label_up",
        upperCol,
        "normal"
      );
      lowerBox.value = box.new(i, b.low + atr[i], i, b.low, "transparent", void 0, void 0, void 0, void 0, upBox);
    }
    if (!changed && lowerBox.value)
      box.set_right(lowerBox.value, i);
    if (prevTrendUp && !trendUp) {
      label.new(
        i,
        s,
        str.tostring(math.round(b.close, 1)) + "\n\u{1F883}",
        "bar_index",
        "price",
        "transparent",
        "label_down",
        lowerCol,
        "normal"
      );
      upperBox.value = box.new(i, b.high, i, b.high - atr[i], "transparent", void 0, void 0, void 0, void 0, dnBox);
    }
    if (!changed && upperBox.value)
      box.set_right(upperBox.value, i);
    if (cfg.retestSig && i >= 1) {
      const p = bars[i - 1];
      const ubBottom = bottomOf(upperBox.value);
      if (lt(b.high, ubBottom) && ge(p.high, ubBottom)) {
        label.new(i - 1, p.high, "x", "bar_index", "price", "transparent", "label_down", lowerCol, "normal");
      }
      const lbTop = topOf(lowerBox.value);
      if (gt(b.low, lbTop) && ge(lbTop, p.low)) {
        label.new(i - 1, p.low, "+", "bar_index", "price", "transparent", "label_up", upperCol, "normal");
      }
    }
    prevTrendUp = trendUp;
    plots.plot0.push({ time: b.time, value: s, color: trendCol1 });
    plots.plot1.push({ time: b.time, value: longKalman[i], color: trendCol });
    fillTop.push(null);
    fillBottom.push(String(color.new(trendCol, 80)));
    candles.push({
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      color: candleCol,
      wickColor: candleCol,
      borderColor: candleCol
    });
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills: [{
      plot1: "plot0",
      plot2: "plot1",
      options: { title: "Plots Background" },
      gradient: { topValue: shortKalman, bottomValue: longKalman, topColor: fillTop, bottomColor: fillBottom }
    }],
    plotCandles: { candles },
    labels: drawn.labels ?? [],
    boxes: drawn.boxes ?? []
  };
}
var KalmanTrendLevels = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KalmanTrendLevels,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
