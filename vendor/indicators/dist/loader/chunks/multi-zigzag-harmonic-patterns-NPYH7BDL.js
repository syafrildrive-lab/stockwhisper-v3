import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/multi-zigzag-harmonic-patterns.ts
import {
  ta,
  line,
  label,
  table,
  Series,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  max_pivot_size: 100,
  showZigZag1: true,
  zigzag1Length: 5,
  zigzag1Color: "#00897B",
  showZigZag2: true,
  zigzag2Length: 10,
  zigzag2Color: "#808000",
  showZigZag3: true,
  zigzag3Length: 15,
  zigzag3Color: "#00E676",
  showZigZag4: true,
  zigzag4Length: 20,
  zigzag4Color: "#E040FB",
  abcdClassic: true,
  abEQcd: true,
  abcdExt: true,
  gartley: true,
  crab: true,
  deepCrab: true,
  bat: true,
  butterfly: true,
  shark: true,
  cypher: true,
  threeDrives: true,
  fiveZero: true,
  doubleBottomTop: true,
  errorPercent: 10,
  MaxRiskPerReward: 30,
  waitForConfirmation: true,
  bullishColor: "#4CAF50",
  bearishColor: "#FF5252"
};
var inputConfig = [
  { id: "max_pivot_size", type: "int", title: "max_pivot_size", defval: 100, step: 10 },
  { id: "showZigZag1", type: "bool", title: "showZigZag1", defval: true },
  { id: "zigzag1Length", type: "int", title: "zigzag1Length", defval: 5, min: 1, step: 5 },
  { id: "zigzag1Color", type: "color", title: "zigzag1Color", defval: "#00897B" },
  { id: "showZigZag2", type: "bool", title: "showZigZag2", defval: true },
  { id: "zigzag2Length", type: "int", title: "zigzag2Length", defval: 10, min: 1, step: 5 },
  { id: "zigzag2Color", type: "color", title: "zigzag2Color", defval: "#808000" },
  { id: "showZigZag3", type: "bool", title: "showZigZag3", defval: true },
  { id: "zigzag3Length", type: "int", title: "zigzag3Length", defval: 15, min: 1, step: 5 },
  { id: "zigzag3Color", type: "color", title: "zigzag3Color", defval: "#00E676" },
  { id: "showZigZag4", type: "bool", title: "showZigZag4", defval: true },
  { id: "zigzag4Length", type: "int", title: "zigzag4Length", defval: 20, min: 1, step: 5 },
  { id: "zigzag4Color", type: "color", title: "zigzag4Color", defval: "#E040FB" },
  { id: "abcdClassic", type: "bool", title: "abcdClassic", defval: true },
  { id: "abEQcd", type: "bool", title: "abEQcd", defval: true },
  { id: "abcdExt", type: "bool", title: "abcdExt", defval: true },
  { id: "gartley", type: "bool", title: "gartley", defval: true },
  { id: "crab", type: "bool", title: "crab", defval: true },
  { id: "deepCrab", type: "bool", title: "deepCrab", defval: true },
  { id: "bat", type: "bool", title: "bat", defval: true },
  { id: "butterfly", type: "bool", title: "butterfly", defval: true },
  { id: "shark", type: "bool", title: "shark", defval: true },
  { id: "cypher", type: "bool", title: "cypher", defval: true },
  { id: "threeDrives", type: "bool", title: "threeDrives", defval: true },
  { id: "fiveZero", type: "bool", title: "fiveZero", defval: true },
  { id: "doubleBottomTop", type: "bool", title: "doubleBottomTop", defval: true },
  { id: "errorPercent", type: "int", title: "errorPercent", defval: 10, min: 5, max: 20, step: 5 },
  { id: "MaxRiskPerReward", type: "int", title: "Max Risk Per Reward (Double Top/Bottom)", defval: 30, min: 0, step: 10 },
  { id: "waitForConfirmation", type: "bool", title: "waitForConfirmation", defval: true },
  { id: "bullishColor", type: "color", title: "bullishColor", defval: "#4CAF50" },
  { id: "bearishColor", type: "color", title: "bearishColor", defval: "#FF5252" }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "table"];
var alertConditions = [
  { id: "alert0", title: "New harmonic pattern alert", message: "New harmonic pattern detected on {{ticker}}" }
];
var metadata = {
  title: "Multi ZigZag Harmonic Patterns",
  shortTitle: "MZigZag - HP",
  overlay: true
};
var MAX_OBJECTS = 500;
var BLACK = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var truthy = (x) => !Number.isNaN(x) && x !== 0;
var NAMES = [
  [0, "Gartley"],
  [1, "Crab"],
  [2, "Deep Crab"],
  [3, "Bat"],
  [4, "Butterfly"],
  [5, "Shark"],
  [6, "Cypher"],
  [7, "3 Drive"],
  [8, "5-0"],
  [9, "ABCD"],
  [10, "AB=CD"],
  [11, "ABCD Extension"]
];
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { bullishColor, bearishColor } = cfg;
  const errMin = (100 - cfg.errorPercent) / 100;
  const errMax = (100 + cfg.errorPercent) / 100;
  const start = cfg.waitForConfirmation ? 1 : 0;
  const highs = new Series(bars, (b) => b.high);
  const lows = new Series(bars, (b) => b.low);
  const within = (r, lo, hi) => ge(r, lo * errMin) && le(r, hi * errMax);
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const zigzag = (length, show, zzColor) => {
    const hb = ta.highestbars(highs, length).toArray();
    const lb = ta.lowestbars(lows, length).toArray();
    const pivots = [];
    const pivotBars = [];
    const pivotDirs = [];
    const wmLines = new Array(8).fill(null);
    let wmLabel = null;
    const wmLabels = new Array(13).fill(false);
    let dirPrev = NaN;
    let wmPrev = false, abcdPrev = false, doublePrev = false;
    let xPrev = NaN, aPrev = NaN, bPrev = NaN, cPrev = NaN;
    const pivotStep = (i) => {
      const bar = bars[i];
      const phigh = hb[i] === 0 ? bar.high : NaN;
      const plow = lb[i] === 0 ? bar.low : NaN;
      const iff1 = truthy(plow) && Number.isNaN(phigh) ? -1 : dirPrev;
      const dir = truthy(phigh) && Number.isNaN(plow) ? 1 : iff1;
      const dirchanged = truthy(dir - dirPrev);
      dirPrev = dir;
      if (truthy(phigh) || truthy(plow)) {
        let value = eq(dir, 1) ? phigh : plow;
        let pivotBar = i;
        let newDir = dir;
        if (!dirchanged && pivots.length >= 1) {
          const pivot = pivots.shift();
          const pbar = pivotBars.shift();
          const pdir = pivotDirs.shift();
          const useNewValues = lt(value * pdir, pivot * pdir);
          value = useNewValues ? pivot : value;
          pivotBar = useNewValues ? pbar : pivotBar;
        }
        if (pivots.length >= 2) {
          const lastPoint = pivots[1];
          newDir = gt(dir * value, dir * lastPoint) ? dir * 2 : dir;
        }
        pivots.unshift(value);
        pivotBars.unshift(pivotBar);
        pivotDirs.unshift(newDir);
        if (pivots.length > cfg.max_pivot_size) {
          pivots.pop();
          pivotBars.pop();
          pivotDirs.pop();
        }
      }
    };
    const harmonicLabel = (dir, price, bar) => {
      const isDoubleTop = wmLabels[12] && dir < 0;
      const isDoubleBottom = wmLabels[12] && dir > 0;
      let text = "";
      const add = (on, name) => {
        if (on)
          text += (text === "" ? "" : "\n") + name;
      };
      for (const [k, name] of NAMES)
        add(wmLabels[k], name);
      add(isDoubleTop, "Double Top");
      add(isDoubleBottom, "Double Bottom");
      return label.new(
        bar,
        price,
        text,
        "bar_index",
        "price",
        dir > 0 ? bullishColor : bearishColor,
        dir < 1 ? "label_down" : "label_up",
        BLACK,
        "normal"
      );
    };
    const newLine = (y1, y2, x1, x2) => line.new(x1, y1, x2, y2, "bar_index", "none", zzColor, "solid", 1);
    const del = (k) => {
      const l = wmLines[k];
      if (l)
        line.delete(l);
    };
    const delLabel = () => {
      if (wmLabel)
        label.delete(wmLabel);
    };
    const detect = () => {
      let wm = false, abcd = false, dbl = false;
      if (pivots.length >= 6 + start && show) {
        const d = pivots[start], dBar = pivotBars[start], dDir = pivotDirs[start];
        const c = pivots[start + 1], cBar = pivotBars[start + 1], cDir = pivotDirs[start + 1];
        const b = pivots[start + 2], bBar = pivotBars[start + 2], bDir = pivotDirs[start + 2];
        const a = pivots[start + 3], aBar = pivotBars[start + 3];
        const x = pivots[start + 4], xBar = pivotBars[start + 4];
        const y = pivots[start + 5];
        const highPoint = Math.max(x, a, b, c, d);
        const lowPoint = Math.min(x, a, b, c, d);
        const dir = gt(c, d) ? 1 : -1;
        const xabRatio = Math.abs(b - a) / Math.abs(x - a);
        const abcRatio = Math.abs(c - b) / Math.abs(a - b);
        const bcdRatio = Math.abs(d - c) / Math.abs(b - c);
        const xadRatio = Math.abs(d - a) / Math.abs(x - a);
        const yxaRatio = Math.abs(a - x) / Math.abs(y - x);
        const abTime = Math.abs(aBar - bBar);
        const cdTime = Math.abs(cBar - dBar);
        const abPrice = Math.abs(a - b);
        const cdPrice = Math.abs(c - d);
        const timeRatio = cdTime / abTime;
        const priceRatio = cdPrice / abPrice;
        const abcdDirection = lt(a, b) && lt(a, c) && lt(c, b) && lt(c, d) && lt(a, d) && lt(b, d) ? 1 : gt(a, b) && gt(a, c) && gt(c, b) && gt(c, d) && gt(a, d) && gt(b, d) ? -1 : 0;
        const risk = Math.abs(b - d);
        const reward = Math.abs(c - d);
        const riskPerReward = risk * 100 / (risk + reward);
        const flag = (k, on, harmonic) => {
          if (on) {
            if (harmonic)
              wm = true;
            else
              abcd = true;
          }
          wmLabels[k] = on;
        };
        if (lt(b, highPoint) && gt(b, lowPoint)) {
          flag(0, cfg.gartley && within(xabRatio, 0.618, 0.618) && within(abcRatio, 0.382, 0.886) && (within(bcdRatio, 1.272, 1.618) || within(xadRatio, 0.786, 0.786)), true);
          flag(1, cfg.crab && within(xabRatio, 0.382, 0.618) && within(abcRatio, 0.382, 0.886) && (within(bcdRatio, 2.24, 3.618) || within(xadRatio, 1.618, 1.618)), true);
          flag(2, cfg.deepCrab && within(xabRatio, 0.886, 0.886) && within(abcRatio, 0.382, 0.886) && (within(bcdRatio, 2, 3.618) || within(xadRatio, 1.618, 1.618)), true);
          flag(3, cfg.bat && within(xabRatio, 0.382, 0.5) && within(abcRatio, 0.382, 0.886) && (within(bcdRatio, 1.618, 2.618) || within(xadRatio, 0.886, 0.886)), true);
          flag(4, cfg.butterfly && within(xabRatio, 0.786, 0.786) && within(abcRatio, 0.382, 0.886) && (within(bcdRatio, 1.618, 2.618) || within(xadRatio, 1.272, 1.618)), true);
          flag(5, cfg.shark && within(abcRatio, 1.13, 1.618) && within(bcdRatio, 1.618, 2.24) && within(xadRatio, 0.886, 1.13), true);
          flag(6, cfg.cypher && within(xabRatio, 0.382, 0.618) && within(abcRatio, 1.13, 1.414) && (within(bcdRatio, 1.272, 2) || within(xadRatio, 0.786, 0.786)), true);
        }
        flag(7, cfg.threeDrives && within(yxaRatio, 0.618, 0.618) && within(xabRatio, 1.27, 1.618) && within(abcRatio, 0.618, 0.618) && within(bcdRatio, 1.27, 1.618), true);
        flag(8, cfg.fiveZero && within(xabRatio, 1.13, 1.618) && within(abcRatio, 1.618, 2.24) && within(bcdRatio, 0.5, 0.5), true);
        flag(9, cfg.abcdClassic && within(abcRatio, 0.618, 0.786) && within(bcdRatio, 1.272, 1.618) && abcdDirection !== 0, false);
        flag(10, cfg.abEQcd && within(timeRatio, 1, 1) && within(priceRatio, 1, 1) && abcdDirection !== 0, false);
        flag(11, cfg.abcdExt && within(priceRatio, 1.272, 1.618) && within(abcRatio, 0.618, 0.786) && abcdDirection !== 0, false);
        const isDouble = cfg.doubleBottomTop && (dDir === 1 && bDir === 2 && cDir === -1 || dDir === -1 && bDir === -2 && cDir === 1) && lt(riskPerReward, cfg.MaxRiskPerReward);
        if (isDouble)
          dbl = true;
        wmLabels[12] = isDouble;
        if (wmPrev && eq(x, xPrev) && eq(a, aPrev) && eq(b, bPrev) && eq(c, cPrev)) {
          for (let k = 0; k < 8; k++)
            del(k);
          delLabel();
        }
        if (abcdPrev && eq(a, aPrev) && eq(b, bPrev) && eq(c, cPrev)) {
          del(1);
          del(2);
          del(3);
          delLabel();
        }
        if (doublePrev && eq(a, aPrev) && eq(b, bPrev) && eq(c, cPrev)) {
          del(5);
          delLabel();
        }
        if (wm) {
          wmLines[0] = newLine(x, a, xBar, aBar);
          wmLines[1] = newLine(a, b, aBar, bBar);
          wmLines[2] = newLine(b, c, bBar, cBar);
          wmLines[3] = newLine(c, d, cBar, dBar);
          wmLines[4] = newLine(x, b, xBar, bBar);
          wmLines[5] = newLine(b, d, bBar, dBar);
          wmLines[6] = newLine(x, d, xBar, dBar);
          wmLines[7] = newLine(a, c, aBar, cBar);
        }
        if (abcd && !wm) {
          wmLines[1] = newLine(a, b, aBar, bBar);
          wmLines[2] = newLine(b, c, bBar, cBar);
          wmLines[3] = newLine(c, d, cBar, dBar);
        }
        if (dbl && !wm) {
          wmLines[5] = newLine(b, d, bBar, dBar);
        }
        if (wm || abcd || dbl)
          wmLabel = harmonicLabel(dir, d, dBar);
        xPrev = x;
        aPrev = a;
        bPrev = b;
        cPrev = c;
      }
      const pattern = wm && !wmPrev || abcd && !abcdPrev || dbl && !doublePrev;
      wmPrev = wm;
      abcdPrev = abcd;
      doublePrev = dbl;
      return pattern;
    };
    return { pivotStep, detect };
  };
  const zigzags = [
    zigzag(cfg.zigzag1Length, cfg.showZigZag1, cfg.zigzag1Color),
    zigzag(cfg.zigzag2Length, cfg.showZigZag2, cfg.zigzag2Color),
    zigzag(cfg.zigzag3Length, cfg.showZigZag3, cfg.zigzag3Color),
    zigzag(cfg.zigzag4Length, cfg.showZigZag4, cfg.zigzag4Color)
  ];
  const alert = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1, n - 1);
    for (const z of zigzags)
      z.pivotStep(i);
    let any = false;
    for (const z of zigzags)
      if (z.detect())
        any = true;
    alert[i] = any;
    if (i === 0)
      table.new("top_right", 8, cfg.max_pivot_size + 2, void 0, void 0, void 0, void 0, 1);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alerts: alertStates(alertConditions, bars, [alert])
  };
}
var MultiZigzagHarmonicPatterns = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  alertConditions
};
export {
  MultiZigzagHarmonicPatterns,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
