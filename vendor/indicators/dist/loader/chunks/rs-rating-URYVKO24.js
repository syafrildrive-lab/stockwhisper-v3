// src/community/rs-rating.ts
import { callsite } from "oakscriptjs";
var defaultInputs = {
  len3m: 63,
  len6m: 126,
  len9m: 189,
  len12m: 252,
  w3m: 2,
  w6m: 1,
  w9m: 1,
  w12m: 1,
  distLen: 252,
  minBars: 189
};
var inputConfig = [
  { id: "len3m", type: "int", title: "3M bars", defval: 63, min: 1 },
  { id: "len6m", type: "int", title: "6M bars", defval: 126, min: 1 },
  { id: "len9m", type: "int", title: "9M bars", defval: 189, min: 1 },
  { id: "len12m", type: "int", title: "12M bars", defval: 252, min: 1 },
  { id: "w3m", type: "float", title: "Weight 3M", defval: 2, step: 0.25 },
  { id: "w6m", type: "float", title: "Weight 6M", defval: 1, step: 0.25 },
  { id: "w9m", type: "float", title: "Weight 9M", defval: 1, step: 0.25 },
  { id: "w12m", type: "float", title: "Weight 12M", defval: 1, step: 0.25 },
  { id: "distLen", type: "int", title: "Distribution window", defval: 252, min: 50 },
  { id: "minBars", type: "int", title: "Minimum bars before output", defval: 189, min: 63 }
];
var plotConfig = [
  { id: "plot0", title: "RS Rating (1\u201399 proxy)", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "RS Rating (1-99)",
  shortTitle: "RS Rating (1-99)",
  overlay: false
};
var EPS = 1e-10;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const ratio = (i, back) => {
    const b = Math.min(back, i);
    if (!(b > 0))
      return NaN;
    const prev = bars[i - b].close;
    return isNaN(prev) ? NaN : bars[i].close / prev;
  };
  const lowest = callsite.lowest();
  const highest = callsite.highest();
  const plot0 = bars.map((bar, i) => {
    const rsRaw = cfg.w3m * ratio(i, cfg.len3m) + cfg.w6m * ratio(i, cfg.len6m) + cfg.w9m * ratio(i, cfg.len9m) + cfg.w12m * ratio(i, cfg.len12m);
    const effLen = Math.max(2, Math.min(cfg.distLen, i + 1));
    const lo = lowest(rsRaw, effLen);
    const hi = highest(rsRaw, effLen);
    const ready = i + 1 >= cfg.minBars;
    let rating = NaN;
    if (ready && !isNaN(rsRaw) && ne(hi, lo)) {
      const x = 1 + 98 * (rsRaw - lo) / (hi - lo);
      rating = Math.sign(x) * Math.round(Math.abs(x));
    }
    if (!isNaN(rating))
      rating = Math.min(99, Math.max(1, rating));
    return { time: bar.time, value: Number.isFinite(rating) ? rating : NaN };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 }
  };
}
var RsRating = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsRating,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
