// src/standard/volume-oscillator.ts
import { Series, ta } from "oakscriptjs";
var defaultInputs = {
  shortLength: 12,
  longLength: 26,
  signalLength: 9,
  oscMaType: "EMA",
  signalMaType: "EMA"
};
var inputConfig = [
  { id: "shortLength", type: "int", title: "Fast length", defval: 12, min: 1 },
  { id: "longLength", type: "int", title: "Slow length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal length", defval: 9, min: 1 },
  { id: "oscMaType", type: "string", title: "Oscillator MA type", defval: "EMA", options: ["EMA", "SMA"], display: "none" },
  { id: "signalMaType", type: "string", title: "Signal MA type", defval: "EMA", options: ["EMA", "SMA"], display: "none" }
];
var plotConfig = [
  { id: "histogram", title: "Histogram", color: "#2962FF", lineWidth: 1, style: "columns" },
  { id: "plot0", title: "PVO", color: "#2962FF", lineWidth: 1 },
  { id: "signal", title: "Signal line", color: "#FF6D00", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B8680", linestyle: "dashed", title: "Zero" }
];
var metadata = {
  title: "Percentage Volume Oscillator",
  shortTitle: "PVO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}) {
  const { shortLength, longLength, signalLength, oscMaType, signalMaType } = { ...defaultInputs, ...inputs };
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const ma = (source, length, maType) => maType === "SMA" ? ta.sma(source, length) : ta.ema(source, length);
  const volume = Series.fromArray(bars, bars.map((b) => b.volume ?? NaN));
  const maFast = A(ma(volume, shortLength, oscMaType));
  const maSlow = A(ma(volume, longLength, oscMaType));
  const pvo = maFast.map((f, i) => 100 * (f - maSlow[i]) / maSlow[i]);
  const signal = A(ma(Series.fromArray(bars, pvo), signalLength, signalMaType));
  const hist = pvo.map((p, i) => p - signal[i]);
  const val = (v) => Number.isFinite(v) ? v : NaN;
  const histogram = hist.map((h, i) => {
    const prev = i > 0 ? hist[i - 1] : NaN;
    const color = ge(h, 0) ? gt(h, prev) ? "#26A69A" : "#B2DFDB" : gt(h, prev) ? "#FFCDD2" : "#FF5252";
    return { time: bars[i].time, value: val(h), color };
  });
  return {
    metadata: {
      title: metadata.title,
      shorttitle: metadata.shortTitle,
      overlay: metadata.overlay
    },
    plots: {
      histogram,
      plot0: pvo.map((v, i) => ({ time: bars[i].time, value: val(v) })),
      signal: signal.map((v, i) => ({ time: bars[i].time, value: val(v) }))
    }
  };
}
var VolumeOscillator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  VolumeOscillator,
  calculate,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
