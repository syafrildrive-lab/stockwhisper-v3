// src/community/realtime-volume-bars.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  mode: "Up/Down/Neutral",
  showSplit: true,
  showMA: false,
  maPeriod: 20,
  showDelta: true
};
var inputConfig = [
  { id: "mode", type: "string", title: "Mode", defval: "Up/Down/Neutral", options: ["Up/Down/Neutral", "Up/Down"] },
  { id: "showSplit", type: "bool", title: "Show Split", defval: true },
  { id: "showMA", type: "bool", title: "Show MA", defval: false },
  { id: "maPeriod", type: "int", title: "MA Period", defval: 20, min: 1 },
  { id: "showDelta", type: "bool", title: "Show Net Delta Above Bar", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Volume Up", color: "#00FF00", lineWidth: 4, style: "columns" },
  { id: "plot1", title: "Volume Down", color: "#FF0000", lineWidth: 4, style: "columns" },
  { id: "plot2", title: "Volume Neutral", color: "#808080", lineWidth: 4, style: "columns" },
  { id: "plot3", title: "Volume MA", color: "#000000", lineWidth: 1 }
];
var metadata = {
  title: "Realtime Volume Bars",
  shortTitle: "VolBuySell",
  overlay: false
};
function calculate(bars, inputs = {}) {
  const { mode, showSplit, showMA, maPeriod, showDelta } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const isUpDownOnly = mode === "Up/Down";
  const volUp = new Array(n).fill(0);
  const volDn = new Array(n).fill(0);
  const volNt = new Array(n).fill(0);
  let prevPolarity = 0;
  for (let i = 0; i < n; i++) {
    const vol = bars[i].volume ?? 0;
    const prevClose = i > 0 ? bars[i - 1].close : bars[i].open;
    if (bars[i].close > prevClose) {
      prevPolarity = 1;
      volUp[i] = vol;
    } else if (bars[i].close < prevClose) {
      prevPolarity = -1;
      volDn[i] = vol;
    } else {
      if (isUpDownOnly) {
        if (prevPolarity === 1)
          volUp[i] = vol;
        else if (prevPolarity === -1)
          volDn[i] = vol;
        else
          volNt[i] = vol;
      } else {
        volNt[i] = vol;
      }
    }
  }
  const volSeries = new Series(bars, (b) => b.volume ?? 0);
  const volMaArr = ta.ema(volSeries, maPeriod).toArray();
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const markers = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const vol = bars[i].volume ?? 0;
    if (!showSplit) {
      const color = bars[i].close > bars[i].open ? "#0000FF" : bars[i].close < bars[i].open ? "#000000" : "#808080";
      plot0.push({ time: t, value: vol, color });
      plot1.push({ time: t, value: 0 });
      plot2.push({ time: t, value: 0 });
    } else {
      plot0.push({ time: t, value: vol, color: "#00FF00" });
      plot1.push({ time: t, value: volDn[i] + volNt[i], color: "#FF0000" });
      plot2.push({ time: t, value: volNt[i], color: "#808080" });
    }
    plot3.push({ time: t, value: showMA ? volMaArr[i] ?? NaN : NaN });
    if (showDelta) {
      const delta = volUp[i] - volDn[i];
      if (delta !== 0) {
        markers.push({
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: delta > 0 ? "#00FF00" : "#FF0000",
          text: String(Math.round(delta)),
          size: 1
        });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0, "plot1": plot1, "plot2": plot2, "plot3": plot3 },
    markers
  };
}
var RealtimeVolumeBars = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RealtimeVolumeBars,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
