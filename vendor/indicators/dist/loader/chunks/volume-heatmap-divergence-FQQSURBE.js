import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/volume-heatmap-divergence.ts
import {
  ta,
  Series,
  color,
  str,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  showDiv: true,
  labelVolume: true,
  labelPercent: true,
  minRange: 5,
  maxRange: 60,
  divLookLeft: 10,
  divLookRight: 5,
  bullColor: "#19b493",
  bearColor: "#b95919",
  sizeOffset: 400
};
var inputConfig = [
  { id: "showDiv", type: "bool", title: "Divergence", defval: true, group: "Divergence", inline: "div" },
  { id: "labelVolume", type: "bool", title: "Volume", defval: true, group: "Divergence", inline: "div", active: "showDiv" },
  { id: "labelPercent", type: "bool", title: "Percent", defval: true, group: "Divergence", inline: "div", active: "showDiv" },
  { id: "minRange", type: "int", title: "Range Min", defval: 5, inline: "Range", group: "Divergence" },
  { id: "maxRange", type: "int", title: "Max", defval: 60, inline: "Range", group: "Divergence" },
  { id: "divLookLeft", type: "int", title: "Pivot Left", defval: 10, inline: "pivot", group: "Divergence" },
  { id: "divLookRight", type: "int", title: "Right", defval: 5, inline: "pivot", group: "Divergence" },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#19b493" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#b95919" },
  { id: "sizeOffset", type: "int", title: "Chart Scale", defval: 400 }
];
var plotConfig = [
  // plot(sizeOffset, editable = false, color = color(na))
  { id: "plot0", title: "Plot", color: "transparent", lineWidth: 1, editable: false },
  { id: "plot1", title: "Bullish Volume HL", color: "#2962FF", lineWidth: 2, offset: -5 },
  { id: "plot2", title: "Bearish Volume LH", color: "#2962FF", lineWidth: 2, offset: -5 }
];
var plotCandleConfig = [{ id: "candles", title: "Volume" }];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Bullish Price LL Label", style: "labelup", location: "absolute", color: "#19b493", text: "Bull", forceOverlay: true, offset: -5 },
  { id: "shape1", kind: "shape", title: "Bearish Price HH Label", style: "labeldown", location: "absolute", color: "#b95919", text: "Bear", forceOverlay: true, offset: -5 }
];
var drawingKinds = ["label"];
var metadata = {
  title: "Volume HeatMap Divergence [BigBeluga]",
  shortTitle: "Volume HeatMap Divergence [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var num = (v) => v === null || v === void 0 ? NaN : v;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const right = cfg.divLookRight;
  const left = cfg.divLookLeft;
  const fg = foregroundColorOf(chart);
  const volume = bars.map((b) => num(b.volume));
  const S = (values) => Series.fromArray(bars, values);
  const top = ta.percentile_nearest_rank(S(volume), 1e3, 100).toArray();
  const vol = volume.map((v, i) => v / num(top[i]) * 100);
  const volColor = vol.map((v) => lt(v, 20) ? color.from_gradient(v, 0, 20, color.aqua, color.yellow) : color.from_gradient(v, 20, 100, color.yellow, color.red));
  const back = (arr, i) => i - right >= 0 ? arr[i - right] : NaN;
  const volVal = vol.map((_, i) => back(vol, i));
  const lowR = bars.map((_, i) => i - right >= 0 ? bars[i - right].low : NaN);
  const highR = bars.map((_, i) => i - right >= 0 ? bars[i - right].high : NaN);
  const PH = new Array(n).fill(false);
  const bull = new Array(n).fill(false);
  const bear = new Array(n).fill(false);
  if (cfg.showDiv) {
    const piv = ta.pivothigh(S(vol), left, right).toArray();
    for (let i = 0; i < n; i++)
      PH[i] = !Number.isNaN(num(piv[i]));
    const prevPH = PH.map((_, i) => i > 0 && PH[i - 1] ? 1 : 0);
    const barCount = ta.barssince(S(prevPH)).toArray();
    const cond = S(PH.map((p) => p ? 1 : 0));
    const volPrev = ta.valuewhen(cond, S(volVal), 1).toArray();
    const lowPrev = ta.valuewhen(cond, S(lowR), 1).toArray();
    const highPrev = ta.valuewhen(cond, S(highR), 1).toArray();
    for (let i = 0; i < n; i++) {
      const bc = num(barCount[i]);
      const range = cfg.minRange <= bc && bc <= cfg.maxRange;
      const volHL = gt(volVal[i], num(volPrev[i])) && range;
      const priceLL = lt(lowR[i], num(lowPrev[i]));
      bull[i] = PH[i] && volHL && priceLL;
      const volLH = lt(volVal[i], num(volPrev[i])) && range;
      const priceHH = gt(highR[i], num(highPrev[i]));
      bear[i] = PH[i] && volLH && priceHH;
    }
  }
  const plot0 = bars.map((b) => ({ time: b.time, value: cfg.sizeOffset }));
  const candles = bars.map((b, i) => ({
    time: b.time,
    open: 0,
    high: vol[i],
    low: 0,
    close: vol[i],
    color: volColor[i] ?? "transparent",
    wickColor: volColor[i] ?? "transparent",
    borderColor: volColor[i] ?? "transparent"
  }));
  const plot1 = [];
  const plot2 = [];
  for (let i = right; i < n; i++) {
    const t = bars[i - right].time;
    const v = PH[i] ? volVal[i] : NaN;
    plot1.push({ time: t, value: v, color: bull[i] ? cfg.bullColor : "transparent" });
    plot2.push({ time: t, value: v, color: bear[i] ? cfg.bearColor : "transparent" });
  }
  resetDrawings({ label: 500 });
  const markers = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const volTXT = cfg.labelVolume ? "\n" + str.tostring(i - right >= 0 ? volume[i - right] : NaN, "volume") : "";
    const percentTXT = cfg.labelPercent ? "\n" + str.tostring(back(vol, i), "percent") : "";
    if (bull[i]) {
      label.new(
        i - right,
        volVal[i],
        "Bull" + volTXT + percentTXT,
        "bar_index",
        "price",
        cfg.bullColor,
        void 0,
        void 0,
        "small"
      );
    }
    if (bear[i]) {
      label.new(
        i - right,
        volVal[i],
        "Bear" + volTXT + percentTXT,
        "bar_index",
        "price",
        cfg.bearColor,
        void 0,
        void 0,
        "small"
      );
    }
    if (bull[i] && !Number.isNaN(lowR[i])) {
      markers.push({
        id: "shape0",
        time: bars[i - right].time,
        position: "atPriceBottom",
        price: lowR[i],
        shape: "labelUp",
        color: cfg.bullColor,
        text: "Bull",
        textColor: fg,
        forceOverlay: true
      });
    }
    if (bear[i] && !Number.isNaN(highR[i])) {
      markers.push({
        id: "shape1",
        time: bars[i - right].time,
        position: "atPriceTop",
        price: highR[i],
        shape: "labelDown",
        color: cfg.bearColor,
        text: "Bear",
        textColor: fg,
        forceOverlay: true
      });
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    plotCandles: { candles },
    markers,
    ...drawingOutputs(bars)
  };
}
var VolumeHeatmapDivergence = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  shapeConfig,
  drawingKinds
};
export {
  VolumeHeatmapDivergence,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig,
  shapeConfig
};
