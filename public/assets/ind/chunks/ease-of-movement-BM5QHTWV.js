// src/standard/ease-of-movement.ts
import { Series, ta } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  divisor: 1e4
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 14, min: 1 },
  { id: "divisor", type: "int", title: "Divisor", defval: 1e4, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "EOM", color: "#43A047", lineWidth: 1 }
];
var metadata = {
  title: "Ease of Movement",
  shortTitle: "EOM",
  overlay: false
};
function calculate(bars, inputs = {}) {
  const { length, divisor } = { ...defaultInputs, ...inputs };
  const hl2 = new Series(bars, (b) => (b.high + b.low) / 2);
  const hl2Change = ta.change(hl2, 1);
  const boxRatio = new Series(bars, (b) => (b.high - b.low) / ((b.volume ?? 0) / divisor));
  const hl2ChangeArr = hl2Change.toArray();
  const boxRatioArr = boxRatio.toArray();
  const eomRaw = [];
  for (let i = 0; i < bars.length; i++) {
    const change = hl2ChangeArr[i];
    const ratio = boxRatioArr[i];
    if (change == null || ratio == null || !isFinite(ratio)) {
      eomRaw.push(NaN);
    } else {
      eomRaw.push(change * ratio);
    }
  }
  const eomRawSeries = new Series(bars, (_, i) => eomRaw[i]);
  const eom = ta.sma(eomRawSeries, length);
  const plotData = eom.toArray().map((value, i) => ({
    time: bars[i].time,
    value: value ?? NaN
  }));
  return {
    metadata: {
      title: metadata.title,
      shorttitle: metadata.shortTitle,
      overlay: metadata.overlay
    },
    plots: {
      "plot0": plotData
    }
  };
}
var EaseOfMovement = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EaseOfMovement,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
