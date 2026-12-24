import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/wick-volume-alert.ts
import { color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  wickToBodyRatio: 1.8,
  useVolumeFilter: true,
  volumeMultiplier: 1.3,
  alertMessage: "Long wick detected!",
  useUpperPriceLimit: false,
  upperPriceLimit: 200,
  useLowerPriceLimit: false,
  lowerPriceLimit: 100
};
var inputConfig = [
  { id: "wickToBodyRatio", type: "float", title: "Wick to body ratio", defval: 1.8, min: 0 },
  { id: "useVolumeFilter", type: "bool", title: "Use volume filter", defval: true },
  { id: "volumeMultiplier", type: "float", title: "Volume multiplier", defval: 1.3, min: 0 },
  { id: "alertMessage", type: "string", title: "Alert message", defval: "Long wick detected!" },
  { id: "useUpperPriceLimit", type: "bool", title: "Only trigger alert above a certain price", defval: false },
  { id: "upperPriceLimit", type: "float", title: "Upper price limit", defval: 200 },
  { id: "useLowerPriceLimit", type: "bool", title: "Only trigger alert below a certain price", defval: false },
  { id: "lowerPriceLimit", type: "float", title: "Lower price limit", defval: 100 }
];
var plotConfig = [];
var metadata = {
  title: "Wick Volume Alert",
  shortTitle: "Wick Volume Alert",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const upperColor = String(color.new(color.red, 0));
  const lowerColor = String(color.new(color.green, 0));
  const markers = [];
  const alertCalls = [];
  bars.forEach((b, i) => {
    const bodySize = Math.abs(b.close - b.open);
    const upperWick = b.high - Math.max(b.open, b.close);
    const lowerWick = Math.min(b.open, b.close) - b.low;
    const longUpperWick = ge(upperWick / bodySize, cfg.wickToBodyRatio);
    const longLowerWick = ge(lowerWick / bodySize, cfg.wickToBodyRatio);
    const volume = b.volume ?? NaN;
    const volume1 = i > 0 ? bars[i - 1].volume ?? NaN : NaN;
    const highVolume = cfg.useVolumeFilter ? ge(volume, volume1 * cfg.volumeMultiplier) : true;
    let priceWithinLimits = true;
    if (cfg.useLowerPriceLimit)
      priceWithinLimits = lt(b.close, cfg.lowerPriceLimit);
    if (cfg.useUpperPriceLimit)
      priceWithinLimits = gt(b.close, cfg.upperPriceLimit);
    const isConfirmed = barIsConfirmed(i);
    if (longUpperWick && highVolume && isConfirmed && priceWithinLimits) {
      markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: upperColor, size: "small" });
    }
    if (longLowerWick && highVolume && isConfirmed && priceWithinLimits) {
      markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: lowerColor, size: "small" });
    }
    if (isConfirmed && highVolume && priceWithinLimits && (longUpperWick || longLowerWick)) {
      alertCalls.push({ time: b.time, message: cfg.alertMessage, freq: "once_per_bar_close" });
    }
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    alertCalls
  };
}
var WickVolumeAlert = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  WickVolumeAlert,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
