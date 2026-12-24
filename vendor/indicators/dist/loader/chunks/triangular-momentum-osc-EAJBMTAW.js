// src/community/triangular-momentum-osc.ts
import { ta, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  length: 7,
  src: "close",
  showLines: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 7, min: 2 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showLines", type: "bool", title: "Show Lines", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Osc", color: "#2962FF", lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Triangular Momentum Oscillator",
  shortTitle: "TMO",
  overlay: false
};
function calculate(bars, inputs = {}) {
  const { length, src, showLines } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const source = getSourceSeries(bars, src);
  const sma1 = ta.sma(source, length);
  const sma2 = ta.sma(sma1, length);
  const sma2Arr = sma2.toArray();
  const oscArr = new Array(n);
  for (let i = 0; i < n; i++) {
    if (i < length || sma2Arr[i] == null || sma2Arr[i - length] == null) {
      oscArr[i] = NaN;
    } else {
      oscArr[i] = sma2Arr[i] - sma2Arr[i - length];
    }
  }
  const srcArr = source.toArray();
  const upArr = new Array(n);
  const dnArr = new Array(n);
  for (let i = 0; i < n; i++) {
    if (i < length - 1) {
      upArr[i] = NaN;
      dnArr[i] = NaN;
    } else {
      let hi = -Infinity, lo = Infinity;
      for (let j = i - length + 1; j <= i; j++) {
        const v = srcArr[j];
        if (v != null) {
          if (v > hi)
            hi = v;
          if (v < lo)
            lo = v;
        }
      }
      upArr[i] = hi === -Infinity ? NaN : hi;
      dnArr[i] = lo === Infinity ? NaN : lo;
    }
  }
  const warmup = 3 * length - 2;
  const plot0 = oscArr.map((val, i) => {
    if (isNaN(val) || i < warmup)
      return { time: bars[i].time, value: NaN };
    const prev = i > 0 && !isNaN(oscArr[i - 1]) && i - 1 >= warmup ? oscArr[i - 1] : val;
    let color;
    if (val > 0) {
      color = val > prev ? "#00c42b" : "#4ee567";
    } else {
      color = val < prev ? "#ff441f" : "#c03920";
    }
    return { time: bars[i].time, value: val, color };
  });
  const markers = [];
  const lines = [];
  let prevPhoscIdx = -1, prevPhoscOsc = NaN, prevPhoscUp = NaN;
  let curPhoscIdx = -1, curPhoscOsc = NaN, curPhoscUp = NaN;
  let prevPloscIdx = -1, prevPloscOsc = NaN, prevPloscDn = NaN;
  let curPloscIdx = -1, curPloscOsc = NaN, curPloscDn = NaN;
  for (let i = warmup + 2; i < n; i++) {
    const osc = oscArr[i];
    const oscPrev = oscArr[i - 1];
    const oscPrev2 = oscArr[i - 2];
    if (isNaN(osc) || isNaN(oscPrev) || isNaN(oscPrev2))
      continue;
    const chg = osc - oscPrev;
    const prevChg = oscPrev - oscPrev2;
    const phosc = chg < 0 && prevChg >= 0;
    const plosc = chg > 0 && prevChg <= 0;
    if (phosc) {
      prevPhoscIdx = curPhoscIdx;
      prevPhoscOsc = curPhoscOsc;
      prevPhoscUp = curPhoscUp;
      curPhoscIdx = i;
      curPhoscOsc = osc;
      curPhoscUp = upArr[i];
    }
    if (plosc) {
      prevPloscIdx = curPloscIdx;
      prevPloscOsc = curPloscOsc;
      prevPloscDn = curPloscDn;
      curPloscIdx = i;
      curPloscOsc = osc;
      curPloscDn = dnArr[i];
    }
    const bear = osc > 0 && phosc && !isNaN(curPhoscOsc) && !isNaN(prevPhoscOsc) && curPhoscOsc < prevPhoscOsc && !isNaN(curPhoscUp) && !isNaN(prevPhoscUp) && curPhoscUp > prevPhoscUp;
    const bull = osc < 0 && plosc && !isNaN(curPloscOsc) && !isNaN(prevPloscOsc) && curPloscOsc > prevPloscOsc && !isNaN(curPloscDn) && !isNaN(prevPloscDn) && curPloscDn < prevPloscDn;
    if (bull) {
      markers.push({ id: "shape0", time: bars[i].time, position: "atPriceMiddle", price: osc, shape: "circle", color: "#00c42b", size: "tiny" });
      markers.push({
        id: "shape2",
        time: bars[i].time,
        position: "atPriceBottom",
        price: osc,
        shape: "labelUp",
        color: "#00c42b",
        text: "Buy",
        textColor: "#FFFFFF",
        size: "tiny"
      });
    }
    if (bear) {
      markers.push({ id: "shape1", time: bars[i].time, position: "atPriceMiddle", price: osc, shape: "circle", color: "#ff441f", size: "tiny" });
      markers.push({
        id: "shape3",
        time: bars[i].time,
        position: "atPriceTop",
        price: osc,
        shape: "labelDown",
        color: "#ff441f",
        text: "Sell",
        textColor: "#FFFFFF",
        size: "tiny"
      });
    }
    if (showLines) {
      if (bull && prevPloscIdx >= 0) {
        lines.push({
          time1: bars[prevPloscIdx].time,
          price1: prevPloscOsc,
          time2: bars[i].time,
          price2: osc,
          color: "#00c42b",
          width: 1,
          style: "solid"
        });
      }
      if (bear && prevPhoscIdx >= 0) {
        lines.push({
          time1: bars[prevPhoscIdx].time,
          price1: prevPhoscOsc,
          time2: bars[i].time,
          price2: osc,
          color: "#ff441f",
          width: 1,
          style: "solid"
        });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0 },
    hlines: [
      { value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } }
    ],
    markers,
    lines
  };
}
var TriangularMomentumOsc = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TriangularMomentumOsc,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
