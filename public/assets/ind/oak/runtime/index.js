/**
 * @fileoverview OakScriptJS Runtime Module
 * Provides global context management, plot functions, and input handling
 * for indicators that draw through a ChartAdapter
 * @module runtime
 */
// Core runtime exports
export { setContext, clearContext, getContext, registerCalculate, recalculate, plot, hline, clearPlots, getActivePlots, } from './runtime.js';
// Input function exports
export { input_int, input_float, input_bool, input_string, input_text_area, input_source, input_timeframe, input_session, input_symbol, input_time, enableAutoRecalculate, disableAutoRecalculate, resetInputs, } from './inputs.js';
export { isInputActive } from './input-active.js';
// Adapter exports
export { LightweightChartsAdapter } from './adapters/LightweightChartsAdapter.js';
export { SimpleInputAdapter } from './adapters/SimpleInputAdapter.js';
//# sourceMappingURL=index.js.map