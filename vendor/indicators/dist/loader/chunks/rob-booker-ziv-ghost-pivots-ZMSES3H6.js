import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/standard/rob-booker-ziv-ghost-pivots.ts
import { mapToChart, timeframe } from "oakscriptjs";
var defaultInputs = {
  s4: true,
  sd: true,
  sw: true,
  sm: true
};
var inputConfig = [
  { id: "s4", type: "bool", title: "Show Next 4 HR Pivot", defval: true, display: "none" },
  { id: "sd", type: "bool", title: "Show Next Day (8 HR) Pivot", defval: true, display: "none" },
  { id: "sw", type: "bool", title: "Show Next Week Pivot", defval: true, display: "none" },
  { id: "sm", type: "bool", title: "Show Next Month Pivot", defval: true, display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Close Price", color: "#00BCD4", lineWidth: 1 }
];
var metadata = {
  title: "Rob Booker - Ziv Ghost Pivots",
  shortTitle: "Ghost Pivots",
  overlay: true
};
var PIVOTS = [
  { tf: "240", char: "8", color: "#00BCD4", show: "sd" },
  { tf: "D", char: "d", color: "#2962FF", show: "sd" },
  { tf: "W", char: "w", color: "#673AB7", show: "sw" },
  { tf: "M", char: "m", color: "#E91E63", show: "sm" }
];
function lowerRequests(cfg, chartTf) {
  if (chartTf === "")
    return [];
  const chartSeconds = timeframe.in_seconds(chartTf);
  return PIVOTS.filter((p) => cfg[p.show] && timeframe.in_seconds(p.tf) < chartSeconds).map((p) => p.tf);
}
function higherRequests(cfg, chartTf) {
  if (chartTf === "")
    return [];
  const chartSeconds = timeframe.in_seconds(chartTf);
  return PIVOTS.filter((p) => cfg[p.show] && p.tf !== "240" && timeframe.in_seconds(p.tf) > chartSeconds).map((p) => p.tf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const symbol = tickeridOf(chart);
  const chartTf = chartTimeframe([], chart);
  const intraday = chartTf !== "" && timeframe.in_seconds(chartTf) < 86400;
  return [...lowerRequests(cfg, chartTf), ...intraday ? higherRequests(cfg, chartTf) : []].map((tf) => ({ symbol, timeframe: tf }));
}
var hlc3 = (b) => (b.high + b.low + b.close) / 3;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chartTimeframe(bars, chart);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const symbol = tickeridOf(chart);
  const lower = lowerRequests(cfg, chartTf);
  const lowerBars = symbolBarsOf(lower.map((tf) => ({ symbol, timeframe: tf })), chart);
  const security = (tf) => {
    const k = lower.indexOf(tf);
    if (k >= 0) {
      const other = lowerBars[k];
      return securityOtherValues(
        bars,
        other,
        tf,
        other.map(hlc3),
        otherSymbolChart(bars, chart),
        { lookahead: true, other: chart?.symbolInfo?.(symbol) }
      );
    }
    if (chartTf === "" || timeframe.in_seconds(tf) === chartSeconds)
      return bars.map(hlc3);
    const own = tf !== "240" ? chart?.bars?.(symbol, tf) : void 0;
    if (own) {
      return securityOtherValues(
        bars,
        own,
        tf,
        own.map(hlc3),
        otherSymbolChart(bars, chart),
        { lookahead: true, other: chart?.symbolInfo?.(symbol) }
      );
    }
    const htf = higherTimeframeBars(bars, tf, chart);
    return mapToChart(htf.htf.map(hlc3), htf.group, htf.latest, true, false);
  };
  const markers = [];
  const outputValues = {};
  for (const p of PIVOTS) {
    if (!cfg[p.show])
      continue;
    const values = security(p.tf);
    outputValues[`pivot${p.tf}`] = bars.flatMap((b, i) => Number.isFinite(values[i]) ? [{ time: b.time, value: values[i] }] : []);
    bars.forEach((b, i) => {
      const v = values[i];
      if (!Number.isFinite(v))
        return;
      markers.push({ time: b.time, position: "atPriceMiddle", price: v, shape: "circle", char: p.char, color: p.color, id: `pivot${p.tf}` });
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      // plot(close, "Close Price", color = #00BCD4)
      plot0: bars.map((b) => ({ time: b.time, value: b.close }))
    },
    markers,
    outputValues
  };
}
var outputs = [
  { kind: "plot", id: "plot0" },
  ...PIVOTS.map((p) => ({ kind: "char", id: `pivot${p.tf}`, title: "Chars" }))
];
var RobBookerZivGhostPivots = {
  outputs,
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RobBookerZivGhostPivots,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  outputs,
  plotConfig,
  requiredSymbols
};
