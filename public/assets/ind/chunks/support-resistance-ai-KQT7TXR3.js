// src/community/support-resistance-ai.ts
import {
  array,
  color,
  math,
  str,
  line,
  linefill,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  k: 3,
  centMeth: "K means",
  trainN: 252,
  plotBand: true
};
var inputConfig = [
  { id: "k", type: "int", title: "Number of clusters", defval: 3, min: 3, max: 5, step: 1 },
  { id: "centMeth", type: "string", title: "Cluster Method", defval: "K means", options: ["K means", "K median"] },
  { id: "trainN", type: "int", title: "Bars back from last bar to train on", defval: 252, min: 20, max: 1e3, step: 1 },
  { id: "plotBand", type: "bool", title: "Show SD bands", defval: true }
];
var plotConfig = [];
var drawingKinds = ["line", "linefill", "table"];
var metadata = {
  title: "K clustering",
  shortTitle: "K clustering",
  overlay: true
};
var MAX_LINES = 10;
var MAX_LABELS = 251;
var MAX_PASSES = 1e5;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLUE = "#2962FF";
var ORANGE = "#FF9800";
var YELLOW = "#FFEB3B";
var WHITE = "#FFFFFF";
var GRAY = "#787B86";
var CLUSTER_COLOURS = [GREEN, RED, BLUE, ORANGE, YELLOW];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const k = cfg.k;
  const trainN = cfg.trainN;
  const kMeans = cfg.centMeth === "K means";
  const n = bars.length;
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS });
  const tab = n > 0 ? table.new("top_right", 2, k + 1) : null;
  const kLines = CLUSTER_COLOURS.map(() => varDrawing());
  const shLines = CLUSTER_COLOURS.map(() => varDrawing());
  const slLines = CLUSTER_COLOURS.map(() => varDrawing());
  if (n > 0 && tab) {
    const last = n - 1;
    setDrawingBar(last, true);
    const x = (i) => last - i >= 0 ? bars[last - i].close : NaN;
    const center = (arr) => {
      const a = array.from(...arr);
      return kMeans ? array.avg(a) : array.median(a);
    };
    const sdOf = (arr, mu) => {
      let sumDif = 0;
      if (arr.length > 0) {
        for (let i = 0; i < arr.length; i++)
          sumDif += Math.pow(arr[i] - mu, 2);
        sumDif = Math.sqrt(sumDif / (arr.length - 0));
      }
      return sumDif;
    };
    let clust = new Array(k).fill(0);
    let sdClust = new Array(k).fill(0);
    let nClust = new Array(k).fill(0);
    for (let i = 0; i < k; i++)
      clust[i] = i === 0 ? x(Math.floor(trainN * 0.02)) : x(Math.floor(trainN * (i / k)));
    let err = 100;
    let passes = 0;
    while (gt(err, 0.01)) {
      if (++passes > MAX_PASSES)
        throw new Error("K clustering: the clustering loop takes too long");
      const c = [[], [], [], [], [], []];
      for (let i = 1; i <= trainN; i++) {
        let idx = NaN;
        let dist = 1e6;
        for (let j = 0; j < k; j++) {
          const dTemp = Math.sqrt(Math.pow(x(i) - clust[j], 2));
          if (lt(dTemp, dist)) {
            dist = dTemp;
            idx = j;
          }
        }
        if (!isNaN(idx))
          c[idx].push(x(i));
      }
      const mu = c.map(center);
      const sd = c.map((arr, j) => sdOf(arr, mu[j]));
      const sizes = c.map((arr) => arr.length);
      const diff = array.from(...clust.map((v, i) => v - mu[i]));
      err = Math.pow(array.sum(diff), 2);
      clust = mu.slice(0, k);
      sdClust = sd.slice(0, k);
      nClust = sizes.slice(0, k);
    }
    const header = String(color.new(GRAY, 50));
    table.cell(tab, 0, 0, "Cluster", void 0, void 0, WHITE, void 0, void 0, void 0, header);
    table.cell(tab, 1, 0, "Density", void 0, void 0, WHITE, void 0, void 0, void 0, header);
    let denom = 0;
    for (let j = 0; j < k; j++)
      denom += nClust[j];
    for (let j = 0; j < k; j++) {
      const share = str.tostring(100 * math.round(nClust[j] / denom, 3)) + "%";
      table.cell(
        tab,
        1,
        j + 1,
        share,
        void 0,
        void 0,
        WHITE,
        void 0,
        void 0,
        void 0,
        String(color.new(CLUSTER_COLOURS[j], 50))
      );
    }
    for (let j = 0; j < k; j++) {
      table.cell(tab, 0, j + 1, String(j + 1), void 0, void 0, WHITE, void 0, void 0, void 0, GRAY);
    }
    const xloc = k === 3 ? "bar_time" : "bar_index";
    for (let j = 0; j < k; j++) {
      if (!gt(nClust[j], 0))
        continue;
      const level = clust[j];
      kLines[j].value = line.new(last - 1, level, last, level, xloc, "both", CLUSTER_COLOURS[j], void 0, 2);
      if (cfg.plotBand) {
        const up = clust[j] + sdClust[j];
        const dn = clust[j] - sdClust[j];
        const sh = line.new(last - 1, up, last, up, xloc, "both", WHITE, void 0, 1);
        const sl = line.new(last - 1, dn, last, dn, xloc, "both", WHITE, void 0, 1);
        shLines[j].value = sh;
        slLines[j].value = sl;
        linefill.new(sh, sl, String(color.new(CLUSTER_COLOURS[j], 90)));
      }
    }
    setDrawingBar(null);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var SupportResistanceAi = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  SupportResistanceAi,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
