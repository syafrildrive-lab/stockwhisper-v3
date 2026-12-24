import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/deltaflow-volume-profile.ts
import {
  str,
  color,
  box,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  lookBack: 200,
  binsAmount: 30,
  offset: 5,
  deltaHeatMap: true,
  deltaDisplay: true,
  volumeBars: true,
  pocDisplay: true,
  pocColor: "#00B7FF",
  bullColor: "#089981",
  bearColor: "#E6961E"
};
var inputConfig = [
  { id: "lookBack", type: "int", title: "LookBack", defval: 200 },
  { id: "binsAmount", type: "int", title: "Bins", defval: 30, min: 10, max: 100 },
  { id: "offset", type: "int", title: "offset", defval: 5 },
  { id: "deltaHeatMap", type: "bool", title: "Delta Heat Map", defval: true, group: "Features" },
  { id: "deltaDisplay", type: "bool", title: "Delta", defval: true, group: "Features" },
  { id: "volumeBars", type: "bool", title: "Volume Bars", defval: true, group: "Features" },
  { id: "pocDisplay", type: "bool", title: "", defval: true, inline: "poc", group: "Features" },
  { id: "pocColor", type: "color", title: "PoC Color", defval: "#00B7FF", inline: "poc", group: "Features" },
  { id: "bullColor", type: "color", title: "Volume +/-", defval: "#089981", inline: "vol" },
  { id: "bearColor", type: "color", title: "", defval: "#E6961E", inline: "vol" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "DeltaFlow Volume Profile [BigBeluga]",
  shortTitle: "DeltaFlow Volume Profile [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lookBack = Math.trunc(cfg.lookBack);
  const bins = Math.trunc(cfg.binsAmount);
  const bg = backgroundColorOf(chart);
  const fg = foregroundColorOf(chart);
  resetDrawings({ box: 500 });
  const plot0 = bars.map((b) => ({ time: b.time, value: NaN }));
  if (n > 0) {
    const last = n - 1;
    setDrawingBar(last, true);
    const at = (i) => last - i >= 0 ? bars[last - i] : void 0;
    let top = -Infinity;
    let bot = Infinity;
    for (let i = 0; i <= lookBack; i++) {
      const b = at(i);
      if (!b)
        continue;
      top = Math.max(top, b.high);
      bot = Math.min(bot, b.low);
    }
    if (top === -Infinity)
      top = NaN;
    if (bot === Infinity)
      bot = NaN;
    const step = (top - bot) / bins;
    const volumeArr = new Array(bins).fill(0);
    const bearVolume = new Array(bins).fill(0);
    const bullVolume = new Array(bins).fill(0);
    for (let i = 0; i <= lookBack; i++) {
      const b = at(i);
      const price = b ? b.close : NaN;
      const isBear = b ? b.close - b.open < -EPS : false;
      const voll = b ? b.volume ?? NaN : NaN;
      for (let k = 0; k < bins; k++) {
        const lower = bot + step * k;
        const mid = lower + step / 2;
        if (Math.abs(mid - price) - step <= EPS) {
          volumeArr[k] += voll;
          if (isBear)
            bearVolume[k] += voll;
          else
            bullVolume[k] += voll;
        }
      }
    }
    const finite = volumeArr.filter((v) => !isNaN(v));
    const maxVol = finite.length ? Math.max(...finite) : NaN;
    const start = last + 100 + cfg.offset;
    for (let i = 0; i < bins; i++) {
      const value = volumeArr[i];
      const lower = bot + step * i;
      const upper = lower + step;
      const mid = lower + step / 2;
      const vol = Math.trunc(value / maxVol * 100);
      const bullV = Math.floor(bullVolume[i] / maxVol * 100);
      const bearV = Math.floor(bearVolume[i] / maxVol * 100);
      const size = start - start - vol;
      let bullsPercent = Math.abs(bullV / size * 100);
      const bearsPercent = Math.abs(bearV / size * 100);
      bullsPercent = bullsPercent - 100 > EPS ? 100 : bullsPercent;
      const delta = bullsPercent - bearsPercent;
      const deltaColor = color.from_gradient(delta, -30, 30, cfg.bearColor, cfg.bullColor);
      if (cfg.deltaHeatMap) {
        box.new(
          start - lookBack - 50 - vol,
          upper,
          start,
          lower,
          bg,
          0,
          void 0,
          void 0,
          void 0,
          color.from_gradient(vol, 0, 100, color.new(deltaColor, 100), color.new(deltaColor, 70))
        );
      }
      if (Math.abs(vol - 100) <= EPS && cfg.pocDisplay) {
        box.new(
          start - lookBack - 50 - vol,
          upper,
          start,
          lower,
          cfg.pocColor,
          1,
          void 0,
          void 0,
          void 0,
          "transparent",
          str.tostring(value, "volume"),
          void 0,
          fg
        );
      }
      if (cfg.deltaDisplay) {
        box.new(
          start + 15,
          upper,
          start,
          lower,
          bg,
          1,
          void 0,
          void 0,
          void 0,
          color.new(deltaColor, 80),
          "\u0394 " + str.tostring(delta, "percent"),
          void 0,
          deltaColor
        );
      }
      box.new(start - vol, upper, start, lower, bg, 1, void 0, void 0, void 0, color.new(deltaColor, 50));
      if (cfg.volumeBars) {
        box.new(
          start - bullV,
          mid,
          start,
          lower,
          bg,
          1,
          void 0,
          void 0,
          void 0,
          cfg.bullColor,
          str.tostring(bullsPercent, "percent"),
          void 0,
          void 0,
          "right"
        );
        box.new(
          start - bearV,
          upper,
          start,
          mid,
          bg,
          1,
          void 0,
          void 0,
          void 0,
          cfg.bearColor,
          str.tostring(bearsPercent, "percent"),
          void 0,
          void 0,
          "right"
        );
      }
    }
    setDrawingBar(null);
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const col = (c) => c === null || c === void 0 || c === "" ? "transparent" : String(c);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    // a box with an na coordinate is not drawn
    boxes: box.all().filter((b) => ![b.left, b.right, b.top, b.bottom].some((v) => isNaN(v))).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: col(b.bgcolor),
      borderColor: col(b.border_color),
      borderWidth: b.border_width,
      ...b.text ? { text: b.text, textColor: b.text_color === void 0 ? "#FFFFFF" : col(b.text_color) } : {},
      ...b.text_halign && b.text_halign !== "center" ? { textHAlign: b.text_halign } : {}
    }))
  };
}
var DeltaflowVolumeProfile = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DeltaflowVolumeProfile,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
