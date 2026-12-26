import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/al-brooks-ii-ioi-oo.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  showIi: true,
  showOo: true,
  showIoi: true,
  colorIi: color.green,
  colorOo: color.orange,
  colorIoi: color.purple
};
var inputConfig = [
  { id: "showIi", type: "bool", title: "\u663E\u793A ii \u6A21\u5F0F", defval: true },
  { id: "showOo", type: "bool", title: "\u663E\u793A OO \u6A21\u5F0F", defval: true },
  { id: "showIoi", type: "bool", title: "\u663E\u793A ioi \u6A21\u5F0F", defval: true },
  { id: "colorIi", type: "color", title: "ii \u6A21\u5F0F\u989C\u8272", defval: color.green },
  { id: "colorOo", type: "color", title: "OO \u6A21\u5F0F\u989C\u8272", defval: color.orange },
  { id: "colorIoi", type: "color", title: "ioi \u6A21\u5F0F\u989C\u8272", defval: color.purple }
];
var plotConfig = [];
var metadata = {
  title: "Al Brooks \u8FDE\u7EED\u6A21\u5F0F",
  shortTitle: "ii/OO/ioi",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { showIi, showOo, showIoi, colorIi, colorOo, colorIoi } = { ...defaultInputs, ...inputs };
  const bgIi = String(color.new(colorIi, 90));
  const bgOo = String(color.new(colorOo, 90));
  const bgIoi = String(color.new(colorIoi, 90));
  return {
    init() {
      const s = {
        markers: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const high = (k) => k >= 0 ? bars[k].high : NaN;
      const low = (k) => k >= 0 ? bars[k].low : NaN;
      const { markers, bgColors } = s;
      const t = bars[i].time;
      const insideBar = lt(high(i), high(i - 1)) && gt(low(i), low(i - 1));
      const outsideBar = gt(high(i), high(i - 1)) && lt(low(i), low(i - 1));
      const insideBar1 = lt(high(i - 1), high(i - 2)) && gt(low(i - 1), low(i - 2));
      const outsideBar1 = gt(high(i - 1), high(i - 2)) && lt(low(i - 1), low(i - 2));
      const insideBar2 = lt(high(i - 2), high(i - 3)) && gt(low(i - 2), low(i - 3));
      const iiPattern = insideBar && insideBar1;
      const ooPattern = outsideBar && outsideBar1;
      const ioiPattern = insideBar && outsideBar1 && insideBar2;
      s.flags[0][i] = iiPattern;
      s.flags[1][i] = ooPattern;
      s.flags[2][i] = ioiPattern;
      if (iiPattern)
        s.times[0].push(t);
      if (ooPattern)
        s.times[1].push(t);
      if (ioiPattern)
        s.times[2].push(t);
      if (showIi && iiPattern) {
        markers.push({
          id: "char0",
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "i",
          textColor: colorIi,
          size: "normal"
        });
      }
      if (showOo && ooPattern) {
        markers.push({
          id: "char1",
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "O",
          textColor: colorOo,
          size: "normal"
        });
      }
      if (showIoi && ioiPattern) {
        markers.push({
          id: "char2",
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "i",
          textColor: colorIoi,
          size: "small"
        });
      }
      if (showIi && iiPattern)
        bgColors.push({ id: "bgcolor0", time: t, color: bgIi });
      if (showOo && ooPattern)
        bgColors.push({ id: "bgcolor1", time: t, color: bgOo });
      if (showIoi && ioiPattern)
        bgColors.push({ id: "bgcolor2", time: t, color: bgIoi });
      if (insideBar) {
        markers.push({
          id: "char3",
          time: t,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "I",
          textColor: color.blue,
          size: "tiny"
        });
      }
      if (outsideBar) {
        markers.push({
          id: "char4",
          time: t,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "O",
          textColor: color.red,
          size: "tiny"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(ii_pattern) / (oo_pattern) / (ioi_pattern)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "ii Pattern Alert", message: "\u8FDE\u7EED\u4E24\u6839Inside Bar\u51FA\u73B0\u5728 {{ticker}}" },
  { id: "alert1", title: "OO Pattern Alert", message: "\u8FDE\u7EED\u4E24\u6839Outside Bar\u51FA\u73B0\u5728 {{ticker}}" },
  { id: "alert2", title: "ioi Pattern Alert", message: "ioi\u6A21\u5F0F\u51FA\u73B0\u5728 {{ticker}}" }
];
var AlBrooksIiIoiOo = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AlBrooksIiIoiOo,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
