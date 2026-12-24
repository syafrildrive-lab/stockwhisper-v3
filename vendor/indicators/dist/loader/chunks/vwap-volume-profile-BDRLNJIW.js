import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval
} from "./chunk-KSXRRFTI.js";

// src/community/vwap-volume-profile.ts
import {
  taCore,
  color,
  str,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
import { executeScript, ta as scriptTa, close as scriptClose } from "oakscriptjs/script";
var defaultInputs = {
  period: 250,
  offset: 10,
  bins: 50,
  pocType: "+/-VWAP",
  upCol: "#42bda8",
  dnCol: "#ffb950",
  // color.rgb(5, 38, 82, 80) as an input default: alpha 0.2
  bgCol: "rgba(5, 38, 82, 0.2)"
};
var inputConfig = [
  { id: "period", type: "int", title: "period", defval: 250 },
  { id: "offset", type: "int", title: "offset", defval: 10 },
  { id: "bins", type: "int", title: "bins", defval: 50 },
  { id: "pocType", type: "string", title: "POC", defval: "+/-VWAP", options: ["+VWAP", "-VWAP", "+/-VWAP"] },
  { id: "upCol", type: "color", title: "+/-", defval: "#42bda8", inline: "col" },
  { id: "dnCol", type: "color", title: "", defval: "#ffb950", inline: "col" },
  { id: "bgCol", type: "color", title: "", defval: "rgba(5, 38, 82, 0.2)", inline: "col" }
];
var plotConfig = [
  { id: "plot0", title: "VWAP", color: "#2962ff", lineWidth: 3, forceOverlay: true }
];
var metadata = {
  title: "VWAP Volume Profile [BigBeluga]",
  shortTitle: "VWAP Volume Profile [BigBeluga]",
  overlay: true
};
var MAX_BOXES = 500;
var DAY_SECONDS = 86400;
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var arrMax = (a) => a.reduce((m, v) => Number.isNaN(v) ? m : Number.isNaN(m) || v > m ? v : m, NaN);
var arrMin = (a) => a.reduce((m, v) => Number.isNaN(v) ? m : Number.isNaN(m) || v < m ? v : m, NaN);
function vwapOf(bars, chart) {
  const interval = barInterval(bars);
  if (interval > 0 && interval < DAY_SECONDS) {
    if (chart?.timezone === void 0 || chart.session === void 0) {
      throw new Error(
        "VWAP Volume Profile: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session of the chart context; without a chart context it works on daily and higher timeframes only."
      );
    }
    let vwap = [];
    executeScript(() => {
      vwap = scriptTa.vwap(scriptClose).toArray().map((v) => v ?? NaN);
    }, bars, {}, chart);
    return vwap;
  }
  return bars.map((b) => b.close * (b.volume ?? NaN) / (b.volume ?? NaN));
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const period = Math.trunc(cfg.period);
  const offset = Math.trunc(cfg.offset);
  const bins = Math.trunc(cfg.bins);
  const pocType = cfg.pocType === "+VWAP" ? 1 : cfg.pocType === "-VWAP" ? 2 : 3;
  const upCol = cfg.upCol;
  const dnCol = cfg.dnCol;
  const last = n - 1;
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const volume = bars.map((b) => b.volume ?? NaN);
  const vwap = vwapOf(bars, chart);
  const src = vwap;
  const volMax = taCore.highest(volume, 1e3);
  const volume_ = volume.map((v, i) => (i >= 2 && gt(src[i], src[i - 2]) ? v : -v) / volMax[i] * 20);
  const hh = taCore.highest(high, period);
  const ll = taCore.lowest(low, period);
  resetDrawings({ box: MAX_BOXES });
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === last);
      if (i !== last)
        continue;
      let cum = 0;
      for (const v of volume)
        cum += Number.isNaN(v) ? 0 : v;
      if (cum < 1) {
        label.new(
          i,
          (bars[i].high + bars[i].low) / 2,
          "No Volume Data Provided",
          "bar_index",
          "price",
          void 0,
          void 0,
          void 0,
          "huge"
        );
      }
      const H = hh[i];
      const L = ll[i];
      const step = (H - L) / bins;
      const x = i + offset;
      const vp = new Array(bins).fill(null);
      const volume1 = new Array(bins).fill(0);
      const volume2 = new Array(bins).fill(0);
      let posPoc = null;
      let negPoc = null;
      const bgBorder = backgroundColorOf(chart);
      for (let r = 0; r < bins; r++) {
        const lo = L + step * r;
        const hi = lo + step;
        for (let j = 0; j <= period - 1; j++) {
          const k = i - j;
          const source = k >= 0 ? src[k] : NaN;
          const value = k >= 0 ? Math.trunc(volume_[k]) : NaN;
          if (ge(source, lo - step) && le(source, hi + step)) {
            volume1[r] = volume1[r] + value;
            volume2[r] = volume2[r] + (k >= 0 ? volume[k] : NaN);
          }
        }
        const v1 = volume1[r];
        const bgCol = v1 > 0 ? color.from_gradient(v1, 0, arrMax(volume1), String(color.new(upCol, 90)), upCol) : color.from_gradient(v1, arrMin(volume1), 0, dnCol, String(color.new(dnCol, 90)));
        if (vp[r] === null) {
          vp[r] = box.new(
            x,
            hi,
            x + v1,
            lo,
            bgBorder,
            void 0,
            void 0,
            void 0,
            void 0,
            bgCol,
            void 0,
            void 0,
            WHITE,
            void 0,
            void 0,
            void 0,
            void 0,
            true
          );
        }
        const pocBox = (text) => {
          const b = box.new(
            i - period,
            hi,
            x,
            lo,
            void 0,
            void 0,
            void 0,
            void 0,
            void 0,
            void 0,
            void 0,
            "normal",
            void 0,
            void 0,
            void 0,
            void 0,
            void 0,
            true
          );
          box.set_bgcolor(b, String(color.new(bgCol, 90)));
          box.set_border_color(b, String(color.new(bgCol, 50)));
          box.set_text(b, text + str.tostring(volume2[r], "volume"));
          box.set_text_color(b, bgCol);
          box.set_text_halign(b, "left");
          return b;
        };
        if (v1 === arrMax(volume1) && (pocType === 1 || pocType === 3)) {
          if (posPoc)
            box.delete(posPoc);
          posPoc = pocBox("+VWAP: ");
        }
        if (v1 === arrMin(volume1) && (pocType === 2 || pocType === 3)) {
          if (negPoc)
            box.delete(negPoc);
          negPoc = pocBox("-VWAP: ");
        }
      }
      box.new(
        i - period,
        H,
        x,
        L,
        "transparent",
        void 0,
        void 0,
        void 0,
        void 0,
        cfg.bgCol,
        void 0,
        void 0,
        WHITE
      );
    }
  } finally {
    setDrawingBar(null);
  }
  const drawn = drawingOutputs(bars);
  resetDrawings();
  const inWindow = (i) => last - i < period;
  const colOf = (i) => inWindow(i) ? i >= 5 && gt(vwap[i], vwap[i - 5]) ? upCol : dnCol : "transparent";
  const plot0 = bars.map((b, i) => ({
    time: b.time,
    value: inWindow(i) && Number.isFinite(vwap[i]) ? vwap[i] : NaN,
    color: colOf(i)
  }));
  const candles = bars.map((b, i) => {
    const c = colOf(i);
    return {
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      color: c,
      wickColor: c,
      borderColor: c,
      forceOverlay: true
    };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    plotCandles: { candlesColor: candles },
    boxes: drawn.boxes ?? [],
    labels: drawn.labels ?? []
  };
}
var VwapVolumeProfile = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VwapVolumeProfile,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
