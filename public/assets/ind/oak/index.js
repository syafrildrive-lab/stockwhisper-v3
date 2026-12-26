/**
 * OakScriptJS - Simplified PineScript-like library for JavaScript
 *
 * This library provides Series-based lazy evaluation and technical analysis functions
 * for building trading indicators. The PineScript-style script API is in `oakscriptjs/script`.
 *
 * Key features:
 * - Series class for lazy evaluation and method chaining
 * - Core TA functions (array-based)
 * - TA-Series wrappers (Series-based)
 *
 * @packageDocumentation
 */
// Export all types
export * from './types/index.js';
export * from './types/metadata.js';
// Export core namespaces (array-based functions)
import * as taCore from './ta/index.js';
import * as math from './math/index.js';
import * as array from './array/index.js';
import * as map from './map/index.js';
import * as str from './str/index.js';
import * as color from './color/index.js';
import * as time from './time/index.js';
import * as timeframe from './timeframe/index.js';
import * as matrix from './matrix/index.js';
import * as line from './line/index.js';
import * as box from './box/index.js';
import * as label from './label/index.js';
import * as linefill from './linefill/index.js';
import * as chartPoint from './chartpoint/index.js';
import * as polyline from './polyline/index.js';
import * as table from './table/index.js';
import * as text from './text/index.js';
import * as compare from './compare/index.js';
import * as callsite from './callsite/index.js';
export { taCore, math, array, map, str, color, time, timeframe, matrix, line, box, label, linefill, chartPoint, polyline, table, text, compare, callsite };
// ta.* one bar at a time (step / commit), for incremental calculations (#196)
export { taStep } from './ta/step.js';
// Renderable drawings (IndicatorResult labels, lines, boxes, linefills, polylines, tables) and future bar times
export { drawingOutputs } from './drawing/output.js';
export { barInterval, barTime } from './drawing/bar-time.js';
// Drawing registry limits (PineScript indicator(max_lines_count / max_labels_count / max_boxes_count / max_polylines_count)),
// and the drawing checkpoint of a port with its own bar loop (live updates of the forming bar, #203)
export { resetDrawings, setDrawingLimits, setDrawingBar, holdDrawing, releaseDrawing, varDrawing, createdDrawingKinds, saveDrawingCheckpoint, restoreDrawingCheckpoint, } from './drawing/registry.js';
// The session of a chart context without a script run: time(tf, session, timezone), time_close(...), time_tradingday,
// session.* flags, request.security periods with the session and holidays, and bars after the last bar on the trading
// calendar
export { chartSessions, sessionPeriods, periodTime, periodClose, tradingDayTime, chartSessionFlags, resampleSession, barTimeAfter, barsUntil, } from './session/context.js';
export { TradingCalendar } from './session/calendar.js';
export { SessionBars, sessionFlags } from './session/bars.js';
// Same-symbol request.security on a higher timeframe (completion and lookahead rules) and ticker.heikinashi
export { resample, periodsOf, afterCompletion, mapToChart, heikinAshi } from './security/resample.js';
// request.security of another symbol: which bar of the other symbol each chart bar shows (#179)
export { securityOther, securityOtherValues, securityLowerTf, MAX_INTRABARS, } from './security/other.js';
// Export Series class (self-contained, no context)
export { Series, BarData } from './runtime/series.js';
// Export TA-Series namespace (Series-based wrappers)
import * as ta from './ta-series.js';
export { ta };
// Re-export commonly used functions for convenience
export { sma, ema, rsi, macd, bb, stdev, crossover, crossunder, change, tr, atr, cum, vwap } from './ta-series.js';
export { abs, ceil, floor, round, max, min, avg, sum, sqrt, pow, exp, log, sin, cos, tan } from './math/index.js';
export { rgb, from_hex as color_from_hex, new_color } from './color/index.js';
// Export chart data utilities
export { ohlcFromBars, getClose, getHigh, getLow, getOpen, getSource, getSourceSeries, at, div } from './utils/index.js';
export { setSourceResolver, externalSource, BUILTIN_SOURCES } from './utils/source-resolver.js';
// Export libraries (ZigZag, etc.)
export * from './lib/index.js';
// Export helper functions for generated indicators (PineScript compatibility)
export { isNA as na, nz, fixnan } from './utils/index.js';
// Export indicator infrastructure
export { indicator, } from './indicator.js';
export { input, } from './input.js';
export { plot as plotHelper, createPlot, } from './plot.js';
// Runtime exports - global context runtime (setContext, plot, hline) drawing through a ChartAdapter
export { setContext, clearContext, getContext, registerCalculate, recalculate, plot, hline, clearPlots, } from './runtime/runtime.js';
export { input_int, input_float, input_bool, input_string, input_text_area, input_source, input_timeframe, input_session, input_symbol, input_time, } from './runtime/inputs.js';
export { isInputActive } from './runtime/input-active.js';
// Strategy types and constants (the script API forwards strategy.* calls to a host engine)
export { STRATEGY_CONSTANTS, STRATEGY_DEFAULTS, STRATEGY_NUMBER_VARIABLES, STRATEGY_TEXT_VARIABLES, } from './strategy/index.js';
export { LightweightChartsAdapter } from './runtime/adapters/LightweightChartsAdapter.js';
export { SimpleInputAdapter } from './runtime/adapters/SimpleInputAdapter.js';
// Version
export const VERSION = '0.29.0';
/**
 * Library information
 */
export const info = {
    name: 'OakScriptJS',
    version: VERSION,
    description: 'Script runtime and technical-analysis library - Series + TA functions',
    features: {
        series: 'Lazy evaluation with Series class',
        ta: 'Technical analysis functions (Series and array-based)',
        script: 'Script API (oakscriptjs/script): indicator, strategy, inputs, plots, request.security',
        runtime: 'Global context runtime drawing through a ChartAdapter',
        indicator: 'Indicator function with automatic pane management'
    },
    namespaces: {
        core: ['ta', 'math', 'array', 'map', 'str', 'color', 'time', 'timeframe', 'matrix'],
        drawing: ['line', 'box', 'label', 'linefill', 'chartPoint', 'polyline', 'table', 'text'],
        runtime: ['setContext', 'plot', 'hline', 'input_*'],
        indicator: ['indicator', 'input', 'plotHelper', 'createPlot']
    }
};
// PineScript compatibility stubs - functions that have no runtime effect
// These are no-ops so that PineScript-style code runs without modification
/**
 * alertcondition() - Stub for PineScript alert configuration
 * In PineScript, this registers an alert condition. In oakscriptjs, it's a no-op
 * since alert configuration is handled by the host application.
 */
export function alertcondition(_condition, _title, _message) {
    // No-op: Alert conditions are handled by the host application
}
//# sourceMappingURL=index.js.map