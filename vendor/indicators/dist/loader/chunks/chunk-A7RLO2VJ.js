import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/lower-tf-volume.ts
import { timeframe } from "oakscriptjs";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function lowerTimeframe(bars, useCustomTimeframe, customTimeframe, context) {
  const chart = chartTimeframe(bars, context);
  if (chart === "")
    return { timeframe: useCustomTimeframe ? customTimeframe : "", chart, exact: false };
  const info = timeframe.info(chart);
  const tf = useCustomTimeframe ? customTimeframe : info.isseconds ? "1S" : info.isintraday ? "1" : info.isdaily ? "5" : "60";
  const lower = tf.trim() === "" ? timeframe.in_seconds(chart) : timeframe.in_seconds(tf);
  const chartSeconds = timeframe.in_seconds(chart);
  if (lower > chartSeconds) {
    throw new Error(`The chart's timeframe must be greater or equal to the \`${tf}\` timeframe used with \`request.security_lower_tf()\`.`);
  }
  return { timeframe: tf, chart, exact: lower === chartSeconds };
}
function upDownVolumeOfChartBars(bars) {
  const up = [];
  const down = [];
  const delta = [];
  let isBuyVolume = true;
  for (let i = 0; i < bars.length; i++) {
    const { open, close } = bars[i];
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    if (gt(close, open))
      isBuyVolume = true;
    else if (gt(open, close))
      isBuyVolume = false;
    else if (gt(close, prevClose))
      isBuyVolume = true;
    else if (gt(prevClose, close))
      isBuyVolume = false;
    const volume = bars[i].volume ?? 0;
    const pos = isBuyVolume ? volume : 0;
    const neg = isBuyVolume ? 0 : -volume;
    up.push(pos);
    down.push(neg);
    delta.push(pos + neg);
  }
  return { up, down, delta };
}

export {
  lowerTimeframe,
  upDownVolumeOfChartBars
};
