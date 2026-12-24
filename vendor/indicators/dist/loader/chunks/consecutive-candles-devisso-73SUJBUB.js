// src/community/consecutive-candles-devisso.ts
import { callsite, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "1. Mum %50", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "2. Mum %50", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "3. Mum %50", color: color.yellow, lineWidth: 1 },
  { id: "plot3", title: "1. Mum %23.6", color: color.purple, lineWidth: 1 },
  { id: "plot4", title: "2. Mum %23.6", color: color.blue, lineWidth: 1 },
  { id: "plot5", title: "3. Mum %23.6", color: color.green, lineWidth: 1 },
  { id: "plot6", title: "Long Pullback Level", color: "#ee0ab5", lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Consecutive Candles DevisSo",
  shortTitle: "Consecutive Candles DevisSo",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, _inputs = {}) {
  const n = bars.length;
  const val = (k, i, f) => i - k >= 0 ? f(bars[i - k]) : NaN;
  const open = (i, k) => val(k, i, (b) => b.open);
  const close = (i, k) => val(k, i, (b) => b.close);
  const high = (i, k) => val(k, i, (b) => b.high);
  const low = (i, k) => val(k, i, (b) => b.low);
  const fifty = (i, k) => (open(i, k) + close(i, k)) / 2;
  const level236 = (i, k) => open(i, k) + (close(i, k) - open(i, k)) * 0.236;
  const plots = {};
  const colours = plotConfig.map((p) => p.color);
  for (let p = 0; p < 7; p++)
    plots[`plot${p}`] = [];
  const markers = [];
  let lastSignal = 0;
  let longLevel = NaN;
  let shortLevel = NaN;
  const crossOver = callsite.crossover();
  const crossUnder = callsite.crossunder();
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const f1 = fifty(i, 1);
    const f2 = fifty(i, 2);
    const f3 = fifty(i, 3);
    const rise = gt(low(i, 1), f2) && gt(low(i, 2), f3) && gt(low(i, 0), f1);
    const fall = lt(high(i, 1), f2) && lt(high(i, 2), f3) && lt(high(i, 0), f1);
    const longCond = rise && lastSignal !== 1;
    if (longCond)
      lastSignal = 1;
    const shortCond = fall && lastSignal !== -1;
    if (shortCond)
      lastSignal = -1;
    if (longCond)
      longLevel = bars[i].low;
    if (shortCond)
      shortLevel = bars[i].high;
    const collatz = (longLevel + shortLevel) / 2;
    const values = [f1, f2, f3, level236(i, 1), level236(i, 2), level236(i, 3), collatz];
    values.forEach((v, p) => plots[`plot${p}`].push({ time: t, value: v, color: colours[p] }));
    const c = bars[i].close;
    const longSignal = crossOver(c, collatz);
    const shortSignal = crossUnder(c, collatz);
    if (longSignal) {
      markers.push({
        time: t,
        position: "belowBar",
        shape: "triangleUp",
        color: color.green,
        text: "CR",
        textColor: color.green,
        size: "tiny"
      });
    }
    if (shortSignal) {
      markers.push({
        time: t,
        position: "aboveBar",
        shape: "triangleDown",
        color: "#c50fda",
        text: "CR",
        textColor: color.red,
        size: "tiny"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers
  };
}
var ConsecutiveCandlesDevisso = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ConsecutiveCandlesDevisso,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
