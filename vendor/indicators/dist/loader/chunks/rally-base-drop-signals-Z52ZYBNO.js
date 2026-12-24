import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rally-base-drop-signals.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  rbdTog: true,
  rbrTog: true,
  dbdTog: true,
  dbrTog: true,
  bcType: "Full Color",
  rallyCol: "#089981BF",
  baseCol: "#00000000",
  dropCol: "#F23645BF",
  txtCol: color.gray,
  labSize: "Small"
};
var inputConfig = [
  { id: "rbdTog", type: "bool", title: "Rally | Base | Drop", defval: true },
  { id: "rbrTog", type: "bool", title: "Rally | Base | Rally", defval: true },
  { id: "dbdTog", type: "bool", title: "Drop | Base | Drop", defval: true },
  { id: "dbrTog", type: "bool", title: "Drop | Base | Rally", defval: true },
  { id: "bcType", type: "string", title: "Bar Color Logic", defval: "Full Color", options: ["Full Color", "Color on Detection", "No Color"] },
  { id: "rallyCol", type: "color", title: "Rally Color", defval: "#089981BF" },
  { id: "baseCol", type: "color", title: "Base Color", defval: "#00000000" },
  { id: "dropCol", type: "color", title: "Drop Color", defval: "#F23645BF" },
  { id: "txtCol", type: "color", title: "Label Color", defval: color.gray },
  { id: "labSize", type: "string", title: "Label Size", defval: "Small", options: ["Tiny", "Small", "Normal", "Large", "Huge"] }
];
var plotConfig = [];
var metadata = {
  title: "Rally Base Drop Signals [LuxAlgo]",
  shortTitle: "LuxAlgo - RBD Signals",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        markers: [],
        barColors: [],
        steps: [],
        vars: { o: ["", "", ""], prevReadout: null, gc1: false, rc1: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      return s;
    },
    copyVars: (v) => ({ ...v, o: v.o.slice() }),
    bar(s, i, bars) {
      const v = s.vars;
      const o = v.o;
      const { markers, barColors } = s;
      const b = bars[i];
      const gc = gt(b.close, b.open);
      const rc = lt(b.close, b.open);
      const rally = gc && v.gc1;
      const drop = rc && v.rc1;
      const base = !rally && !drop;
      v.gc1 = gc;
      v.rc1 = rc;
      if (base && o[o.length - 1] !== "B") {
        o.shift();
        o.push("B");
      }
      if (rally && o[o.length - 1] !== "R") {
        o.shift();
        o.push("R");
      }
      if (drop && o[o.length - 1] !== "D") {
        o.shift();
        o.push("D");
      }
      const readout = `[${o.join(", ")}]`.split(", ").join("");
      const prevReadout = v.prevReadout;
      const isNew = (str) => readout === str && prevReadout !== str;
      const RBD = isNew("[RBD]") && cfg.rbdTog;
      const RBR = isNew("[RBR]") && cfg.rbrTog;
      const DBD = isNew("[DBD]") && cfg.dbdTog;
      const DBR = isNew("[DBR]") && cfg.dbrTog;
      v.prevReadout = readout;
      let barColor = null;
      if (cfg.bcType === "Full Color")
        barColor = rally ? cfg.rallyCol : drop ? cfg.dropCol : base ? cfg.baseCol : null;
      else if (cfg.bcType === "Color on Detection")
        barColor = RBR || DBR ? cfg.rallyCol : DBD || RBD ? cfg.dropCol : null;
      if (barColor !== null)
        barColors.push({ time: b.time, color: barColor });
      if (RBD)
        markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: cfg.dropCol, text: "RBD", textColor: cfg.txtCol, size: "auto" });
      if (RBR)
        markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: cfg.rallyCol, text: "RBR", textColor: cfg.txtCol, size: "auto" });
      if (DBD)
        markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: cfg.dropCol, text: "DBD", textColor: cfg.txtCol, size: "auto" });
      if (DBR)
        markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: cfg.rallyCol, text: "DBR", textColor: cfg.txtCol, size: "auto" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var RallyBaseDropSignals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RallyBaseDropSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
