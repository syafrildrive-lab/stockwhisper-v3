import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/trendwave-bands.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  factor: 1,
  colUp: color.lime,
  colDn: "#DD1A1A",
  colUl: color.aqua
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 50 },
  { id: "factor", type: "float", title: "Factor", defval: 1, step: 0.1 },
  { id: "colUp", type: "color", title: "Up Color", defval: color.lime },
  { id: "colDn", type: "color", title: "Down Color", defval: "#DD1A1A" },
  { id: "colUl", type: "color", title: "Wave Color", defval: color.aqua }
];
var plotConfig = [
  { id: "plot0", title: "Upper Wave", color: color.aqua, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Lower Wave", color: color.aqua, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Upper Band", color: "#DD1A1A", lineWidth: 2, style: "linebr" },
  { id: "plot3", title: "Lower Band", color: color.lime, lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "Upper Band Shadow", color: "#DD1A1A", lineWidth: 6, style: "linebr" },
  { id: "plot5", title: "Lower Band Shadow", color: color.lime, lineWidth: 6, style: "linebr" }
];
var metadata = {
  title: "TrendWave Bands [BigBeluga]",
  shortTitle: "TrendWave Bands",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const { length, factor, colUp, colDn, colUl } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const arr = (s) => s.toArray().map((v) => v ?? NaN);
  const half = Math.trunc(length / 2);
  const vol = arr(ta.sma(Series.fromArray(bars, bars.map((b) => b.high - b.low)), 70)).map((v) => v * factor);
  const smaFast = arr(ta.sma(new Series(bars, (b) => b.close), 25));
  const smaSlow = arr(ta.sma(new Series(bars, (b) => b.close), length));
  const upperRaw = arr(ta.highest(Series.fromArray(bars, smaFast.map((v, i) => v + vol[i])), half));
  const lowerRaw = arr(ta.lowest(Series.fromArray(bars, smaSlow.map((v, i) => v - vol[i])), half));
  const atr = arr(ta.atr(bars, 100));
  const upper = new Array(n);
  const lower = new Array(n);
  const direction = new Array(n);
  const countUp = new Array(n);
  const countDn = new Array(n);
  let dir = 0;
  let cUp = 0;
  let cDn = 0;
  for (let i = 0; i < n; i++) {
    const hlc3 = (bars[i].high + bars[i].low + bars[i].close) / 3;
    const prevHlc3 = i > 0 ? (bars[i - 1].high + bars[i - 1].low + bars[i - 1].close) / 3 : NaN;
    const sigUp = i > 0 && hlc3 > upperRaw[i] && prevHlc3 <= upperRaw[i - 1] && barIsConfirmed(i);
    const sigDn = i > 0 && hlc3 < lowerRaw[i] && prevHlc3 >= lowerRaw[i - 1] && barIsConfirmed(i);
    if (sigUp)
      dir = 1;
    else if (sigDn)
      dir = -1;
    upper[i] = dir === 1 ? NaN : upperRaw[i];
    lower[i] = dir === -1 ? NaN : lowerRaw[i];
    if (dir === 1) {
      cUp += 0.5;
      cDn = 0;
    }
    if (dir === -1) {
      cDn += 0.5;
      cUp = 0;
    }
    cUp = cUp > 70 ? 70 : cUp;
    cDn = cDn > 70 ? 70 : cDn;
    direction[i] = dir;
    countUp[i] = cUp;
    countDn[i] = cDn;
  }
  const col = (c, transp) => String(color.new(c, transp));
  const plots = {
    plot0: [],
    plot1: [],
    plot2: [],
    plot3: [],
    plot4: [],
    plot5: []
  };
  const markers = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const upperBand = lower[i] + atr[i] * 5;
    const lowerBand = upper[i] - atr[i] * 5;
    const cu = Math.trunc(countUp[i]);
    const cd = Math.trunc(countDn[i]);
    plots.plot0.push({ time: t, value: upperBand, color: i % 2 === 0 ? "transparent" : col(colUl, 70 - cu) });
    plots.plot1.push({ time: t, value: lowerBand, color: i % 2 === 0 ? "transparent" : col(colUl, 70 - cd) });
    plots.plot2.push({ time: t, value: upper[i], color: col(colDn, cd) });
    plots.plot3.push({ time: t, value: lower[i], color: col(colUp, cu) });
    plots.plot4.push({ time: t, value: upper[i], color: col(colDn, Math.trunc(countDn[i] * 2)) });
    plots.plot5.push({ time: t, value: lower[i], color: col(colUp, Math.trunc(countUp[i] * 2)) });
    const changed = i > 0 && direction[i] !== direction[i - 1];
    if (changed && direction[i] === 1 && !isNaN(lower[i])) {
      markers.push({ id: "shape0", time: t, position: "atPriceMiddle", price: lower[i], shape: "circle", color: colUp, size: "tiny" });
      markers.push({ id: "shape1", time: t, position: "atPriceMiddle", price: lower[i], shape: "circle", color: col(colUp, 70), size: "small" });
    }
    if (changed && direction[i] === -1 && !isNaN(upper[i])) {
      markers.push({ id: "shape2", time: t, position: "atPriceMiddle", price: upper[i], shape: "circle", color: colDn, size: "tiny" });
      markers.push({ id: "shape3", time: t, position: "atPriceMiddle", price: upper[i], shape: "circle", color: col(colDn, 70), size: "small" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers
  };
}
var TrendWaveBands = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendWaveBands,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
