import {
  otherSymbolChart,
  securityOtherValues,
  spreadBars,
  spreadOptions,
  spreadSymbols
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";

// src/community/global-monetary-supply-m2.ts
import {
  timeframe,
  str,
  math,
  barInterval,
  barTime
} from "oakscriptjs";
var defaultInputs = {
  labelsCondition: true,
  offset: 0
};
var inputConfig = [
  { id: "labelsCondition", type: "bool", title: "Label", defval: true },
  {
    id: "offset",
    type: "int",
    title: "Offset (move the chart horizontally in time -time shift-)",
    defval: 0,
    tooltip: "For BTC as of 2025 the best correlation is on 107 days of offset "
  }
];
var plotConfig = [
  { id: "plot0", title: "Global (World) Money Supply M2", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "MF Global Money Supply M2 by MigueFinance",
  shortTitle: "MF Global M2 by MigueFinance",
  overlay: false
};
var SERIES = [
  "ECONOMICS:EUM2*FX:EURUSD",
  "ECONOMICS:USM2",
  "ECONOMICS:CAM2*FX_IDC:CADUSD",
  "ECONOMICS:CHM2*FX_IDC:CHFUSD",
  "ECONOMICS:GBM2*FX:GBPUSD",
  "ECONOMICS:FIM2/FX_IDC:USDFIM",
  "ECONOMICS:RUM2*FX_IDC:RUBUSD",
  "ECONOMICS:NZM2*FX_IDC:NZDUSD",
  "ECONOMICS:CNM2*FX_IDC:CNYUSD",
  "ECONOMICS:TWM2*FX_IDC:TWDUSD",
  "ECONOMICS:HKM2*FX_IDC:HKDUSD",
  "ECONOMICS:INM2*FX_IDC:INRUSD",
  "ECONOMICS:JPM2*FX_IDC:JPYUSD",
  "ECONOMICS:PHM2*FX_IDC:PHPUSD",
  "ECONOMICS:SGM2*FX_IDC:SGDUSD",
  "ECONOMICS:BRM2*FX_IDC:BRLUSD",
  "ECONOMICS:COM2*FX_IDC:COPUSD",
  "ECONOMICS:MXM2*FX_IDC:MXNUSD",
  "ECONOMICS:AEM2*FX_IDC:AEDUSD",
  "ECONOMICS:TRM2*FX_IDC:TRYUSD",
  "ECONOMICS:ZAM2*FX_IDC:ZARUSD"
];
function symbolsOf(exprs) {
  const out = [];
  for (const expr of exprs) {
    for (const s of spreadSymbols(expr))
      if (!out.includes(s))
        out.push(s);
  }
  return out;
}
function periodOf(bars, chart) {
  return chart?.timeframe ? timeframe.info(chart.timeframe).period : chartTimeframe(bars, chart) || "1D";
}
function requiredSymbols(_inputs = {}, chart) {
  const tf = chart?.timeframe ? timeframe.info(chart.timeframe).period : "1D";
  if (timeframe.info(tf).isintraday)
    return [];
  return symbolsOf(SERIES).map((symbol) => ({ symbol, timeframe: tf }));
}
function calculate(bars, inputs = {}, chart) {
  const { labelsCondition, offset } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tf = periodOf(bars, chart);
  if (timeframe.info(tf).isintraday)
    throw new Error(`unsupported resolution: ECONOMICS:USM2, ${tf}`);
  const symbols = symbolsOf(SERIES);
  const other = symbolBarsOf(symbols.map((symbol) => ({ symbol, timeframe: tf })), chart);
  const bySymbol = new Map(symbols.map((s, k) => [s, other[k]]));
  const glm2 = new Array(n).fill(0);
  for (const expr of SERIES) {
    const exprBars = spreadBars(expr, bySymbol, chart);
    const values = securityOtherValues(
      bars,
      exprBars,
      tf,
      exprBars.map((x) => x.close),
      otherSymbolChart(bars, chart),
      spreadOptions(expr, chart)
    );
    for (let i = 0; i < n; i++)
      glm2[i] += values[i];
  }
  const interval = barInterval(bars);
  const plot0 = [];
  for (let i = 0; i < n; i++) {
    const k = i + offset;
    if (k < 0)
      continue;
    plot0.push({ time: barTime(bars, k, interval), value: Number.isFinite(glm2[i]) ? glm2[i] : NaN });
  }
  const labels = [];
  if (labelsCondition && n > 0) {
    const last = glm2[n - 1];
    const text = `Global M2: ${str.tostring(math.round(last / 1e12, 2))}T` + (offset !== 0 ? `, Offset= ${str.tostring(offset)}` : "");
    const x = n - 1 + 10 + offset;
    if (Number.isFinite(last) && x >= 0) {
      labels.push({
        time: x <= n - 1 ? bars[x].time : timeAfterLastBar(bars, x - (n - 1), chart),
        price: last,
        text,
        color: "#2962FF",
        textColor: "#FFFFFF",
        style: "label_left"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    labels
  };
}
var GlobalMonetarySupplyM2 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols
};
export {
  GlobalMonetarySupplyM2,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
