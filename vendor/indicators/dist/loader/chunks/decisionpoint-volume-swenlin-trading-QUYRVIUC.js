import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/decisionpoint-volume-swenlin-trading.ts
import { ta, Series, color, timeframe } from "oakscriptjs";
var defaultInputs = {
  mkt: 1,
  aic: "AVVD",
  dic: "DVCD",
  sh: true
};
var inputConfig = [
  { id: "mkt", type: "int", title: "Market (0=>AMEX/NASD/NYSE Combined, 1=NYSE, 2=NASDAQ, 3=AMEX, 4=CUSTOM)", defval: 1, min: 0, max: 4 },
  { id: "aic", type: "symbol", title: "CUSTOM: Advancing Volume Symbol", defval: "AVVD" },
  { id: "dic", type: "symbol", title: "CUSTOM: Declining Volume Symbol", defval: "DVCD" },
  { id: "sh", type: "bool", title: "Show Histo", defval: true }
];
var V1 = (c) => String(color.new(c, 35));
var GRAY = V1("#808080");
var MAROON = V1("#800000");
var GREEN = "#008000";
var ORANGE = "#FF7F00";
var RED = "#FF0000";
var plotConfig = [
  { id: "plot0", title: "MidLine", color: GRAY, lineWidth: 1 },
  { id: "plot1", title: "Histo", color: GREEN, lineWidth: 1, style: "histogram" },
  { id: "plot2", title: "DSTO-Volume", color: MAROON, lineWidth: 2 }
];
var metadata = {
  title: "DecisionPoint Volume Swenlin Trading Oscillator [LazyBear]",
  shortTitle: "DVSTO_LB",
  overlay: false
};
function marketSymbols(cfg) {
  const mkt = cfg.mkt;
  if (mkt === 0) {
    return { adv: ["INDEX:AVVN", "INDEX:AVVQ", "INDEX:AVVA"], dec: ["INDEX:DVCN", "INDEX:DVCQ", "INDEX:DVCA"] };
  }
  if (mkt === 1)
    return { adv: ["INDEX:AVVN"], dec: ["INDEX:DVCN"] };
  if (mkt === 2)
    return { adv: ["INDEX:AVVQ"], dec: ["INDEX:DVCQ"] };
  if (mkt === 3)
    return { adv: ["INDEX:AVVA"], dec: ["INDEX:DVCA"] };
  return { adv: [cfg.aic], dec: [cfg.dic] };
}
function resolution(chartTf) {
  return chartTf !== "" && timeframe.info(chartTf).isintraday ? "1D" : chartTf;
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const res = resolution(chartTimeframe([], chart));
  const { adv, dec } = marketSymbols(cfg);
  return [...adv, ...dec].map((symbol) => ({ symbol, timeframe: res }));
}
function spreadBars(parts) {
  const times = [...new Set(parts.flatMap((p) => p.map((b) => b.time)))].sort((a, b) => a - b);
  const pos = parts.map(() => -1);
  const out = [];
  for (const t of times) {
    parts.forEach((p, k) => {
      while (pos[k] + 1 < p.length && p[pos[k] + 1].time <= t)
        pos[k]++;
    });
    if (pos.some((j) => j < 0))
      continue;
    const [a, b, c] = parts.map((p, k) => p[pos[k]].close);
    const close = (a + b + c) / 3;
    out.push({ time: t, open: close, high: close, low: close, close, volume: 0 });
  }
  return out;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const res = resolution(chartTimeframe(bars, chart));
  const { adv: advSyms, dec: decSyms } = marketSymbols(cfg);
  const all = symbolBarsOf([...advSyms, ...decSyms].map((symbol) => ({ symbol, timeframe: res })), chart);
  const advParts = all.slice(0, advSyms.length);
  const decParts = all.slice(advSyms.length);
  const closeOf = (parts, syms) => {
    const other = parts.length === 1 ? parts[0] : spreadBars(parts);
    const index = securityOther(bars, other, res, otherSymbolChart(bars, chart), { lookahead: true, other: chart?.symbolInfo?.(syms[0]) });
    return index.map((j) => j < 0 ? NaN : other[j].close);
  };
  const adv = closeOf(advParts, advSyms);
  const dec = closeOf(decParts, decSyms);
  const i1000 = bars.map((_, k) => (adv[k] - dec[k]) / (adv[k] + dec[k]) * 1e3);
  const ema = ta.ema(Series.fromArray(bars, i1000), 4);
  const sto = ta.sma(ema, 5).toArray().map((v) => v ?? NaN);
  const EPS = 1e-10;
  const gt = (a, b) => a - b > EPS;
  const value = (v) => Number.isFinite(v) ? v : NaN;
  const plot0 = bars.map((b) => ({ time: b.time, value: 0 }));
  const plot1 = bars.map((b, k) => {
    const s = sto[k];
    const prev = k > 0 ? sto[k - 1] : NaN;
    const c = gt(s, 0) ? gt(s, prev) ? GREEN : ORANGE : gt(prev, s) ? RED : ORANGE;
    return { time: b.time, value: cfg.sh ? value(s) : NaN, color: c };
  });
  const plot2 = bars.map((b, k) => ({ time: b.time, value: value(sto[k]) }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 }
  };
}
var DecisionPointVolumeSwenlin = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols
};
export {
  DecisionPointVolumeSwenlin,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
