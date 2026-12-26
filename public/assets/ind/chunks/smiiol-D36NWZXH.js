import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smiiol.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  shortlength: 5,
  longlength: 24,
  signallength: 5,
  hmalength: 18,
  bandLine: 0.35
};
var inputConfig = [
  { id: "shortlength", type: "int", title: "Short Period", defval: 5 },
  { id: "longlength", type: "int", title: "Long Period", defval: 24 },
  { id: "signallength", type: "int", title: "Signal Line Period", defval: 5 },
  { id: "hmalength", type: "int", title: "HMA Period", defval: 18 },
  { id: "bandLine", type: "float", title: "Band Line (+/-)", defval: 0.35 }
];
var IND_COL = String(color.rgb(11, 230, 33));
var SIG_COL = String(color.rgb(236, 25, 25));
var plotConfig = [
  { id: "plot0", title: "Indicator", color: IND_COL, lineWidth: 1 },
  { id: "plot1", title: "Signal", color: SIG_COL, lineWidth: 1 },
  { id: "plot2", title: "Oscillator", color: color.red, lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "SMIIOL",
  shortTitle: "SMIIOL",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyCol = String(color.rgb(15, 231, 15));
  const buyText = String(color.rgb(227, 236, 229));
  return {
    init(bars) {
      const momLong = taStep.ema(cfg.longlength);
      const momShort = taStep.ema(cfg.shortlength);
      const absLong = taStep.ema(cfg.longlength);
      const absShort = taStep.ema(cfg.shortlength);
      const sig = taStep.ema(cfg.signallength);
      if (Math.floor(cfg.hmalength / 2) < 1 && bars.length > 0) {
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      const s = {
        momLong,
        momShort,
        absLong,
        absShort,
        sig,
        hma: taStep.hma(cfg.hmalength),
        cross: taStep.crossover(),
        co97: [],
        hmaArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [momLong, momShort, absLong, absShort, sig, s.hma, s.cross];
      s.lists = [s.markers];
      s.series = [s.co97, s.hmaArr, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const momentum = i > 0 ? b.close - bars[i - 1].close : NaN;
      const m = s.momShort.step(s.momLong.step(momentum));
      const d = s.absShort.step(s.absLong.step(Math.abs(momentum)));
      const ergonic = d === 0 ? NaN : m / d;
      const signal = s.sig.step(ergonic);
      const oscillator = ergonic - signal;
      const hma = s.hma.step(b.close);
      s.hmaArr[i] = hma;
      s.co97[i] = s.cross.step(ergonic, -cfg.bandLine);
      if (i >= 1 && s.co97[i - 1] && gt(hma, s.hmaArr[i - 1])) {
        s.markers.push({
          time: b.time,
          position: "bottom",
          shape: "triangleUp",
          color: buyCol,
          text: "",
          textColor: buyText,
          size: "tiny"
        });
      }
      s.plot0[i] = { time, value: ergonic, color: IND_COL };
      s.plot1[i] = { time, value: signal, color: SIG_COL };
      s.plot2[i] = { time, value: oscillator, color: color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: -cfg.bandLine, options: { title: "SMIIOL Lower Band", color: "#e7350d", linestyle: "dashed" } },
          { value: cfg.bandLine, options: { title: "SMIIOL Upper Band", color: "#5cf10c", linestyle: "dashed" } }
        ],
        markers: s.markers.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var Smiiol = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Smiiol,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
