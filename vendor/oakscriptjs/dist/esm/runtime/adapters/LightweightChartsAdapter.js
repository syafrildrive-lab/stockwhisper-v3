/**
 * @fileoverview Lightweight-charts v5 adapter
 * Provides integration with lightweight-charts library
 * @module runtime/adapters/LightweightChartsAdapter
 */
/**
 * Adapter for lightweight-charts v5
 * Translates OakScriptJS chart operations into lightweight-charts API calls
 *
 * @example
 * ```typescript
 * import { createChart, CandlestickSeries, LineSeries, HistogramSeries } from 'lightweight-charts';
 *
 * const chart = createChart(container);
 * const candles = chart.addSeries(CandlestickSeries);
 * const adapter = new LightweightChartsAdapter(chart, { LineSeries, HistogramSeries }, candles);
 * ```
 */
export class LightweightChartsAdapter {
    chart;
    definitions;
    mainSeries;
    paneCount = 0;
    /**
     * Create a new LightweightChartsAdapter
     * @param chart - The lightweight-charts chart instance
     * @param definitions - The lightweight-charts series definitions (`LineSeries`, `HistogramSeries`...)
     * @param mainSeries - Optional main price series (candlestick/line series)
     */
    constructor(chart, definitions, mainSeries) {
        if (!definitions?.LineSeries) {
            throw new Error('LightweightChartsAdapter: pass the lightweight-charts series definitions, ' +
                "e.g. new LightweightChartsAdapter(chart, { LineSeries, HistogramSeries }) with the imports from 'lightweight-charts'.");
        }
        this.chart = chart;
        this.definitions = definitions;
        if (mainSeries) {
            this.mainSeries = this.wrapSeries(mainSeries);
        }
    }
    /**
     * Wrap a lightweight-charts series to implement SeriesHandle
     * @param lwcSeries - The lightweight-charts series
     * @returns SeriesHandle wrapper
     */
    wrapSeries(lwcSeries) {
        return {
            setData: (data) => {
                lwcSeries.setData(data);
            },
            // Store reference for removal
            _lwcSeries: lwcSeries,
        };
    }
    /**
     * Map series type string to lightweight-charts series definition
     * @param type - Series type ('line', 'histogram', 'area', 'baseline', 'bar')
     * @returns Lightweight-charts series definition
     * @throws When the definition of that series type was not given to the constructor
     */
    getSeriesDefinition(type) {
        const key = {
            histogram: 'HistogramSeries',
            area: 'AreaSeries',
            baseline: 'BaselineSeries',
            bar: 'BarSeries',
        }[type] ?? 'LineSeries';
        const definition = this.definitions[key];
        if (!definition) {
            throw new Error(`LightweightChartsAdapter: a '${type}' series needs ${key}; pass it in the constructor definitions.`);
        }
        return definition;
    }
    /**
     * Convert OakScriptJS series options to lightweight-charts options
     * @param options - OakScriptJS series options
     * @returns Lightweight-charts compatible options
     */
    convertOptions(options) {
        if (!options) {
            return {};
        }
        const lwcOptions = {};
        if (options.color) {
            lwcOptions.color = options.color;
        }
        if (options.lineWidth !== undefined) {
            lwcOptions.lineWidth = options.lineWidth;
        }
        if (options.lineStyle !== undefined) {
            lwcOptions.lineStyle = options.lineStyle;
        }
        if (options.priceScaleId) {
            lwcOptions.priceScaleId = options.priceScaleId;
        }
        return lwcOptions;
    }
    /**
     * Add a new series to the chart
     * @param type - Series type ('line', 'histogram', 'area', 'baseline', 'bar')
     * @param options - Series options (`pane` is the lightweight-charts pane index)
     * @returns SeriesHandle for the new series
     */
    addSeries(type, options) {
        const seriesDefinition = this.getSeriesDefinition(type);
        const lwcOptions = this.convertOptions(options);
        const lwcSeries = options?.pane !== undefined
            ? this.chart.addSeries(seriesDefinition, lwcOptions, options.pane)
            : this.chart.addSeries(seriesDefinition, lwcOptions);
        return this.wrapSeries(lwcSeries);
    }
    /**
     * Remove a series from the chart
     * @param series - SeriesHandle to remove
     */
    removeSeries(series) {
        const wrappedSeries = series;
        if (wrappedSeries._lwcSeries) {
            this.chart.removeSeries(wrappedSeries._lwcSeries);
        }
    }
    /**
     * Get the main price series
     * @returns Main series handle or undefined
     */
    getMainSeries() {
        return this.mainSeries;
    }
    /**
     * Create a new pane (if supported by the chart configuration)
     * @returns Index of the new pane
     */
    createPane() {
        // Lightweight-charts v5 doesn't have a direct createPane API
        // Panes are typically created via chart configuration
        // This returns an incremented pane count for reference
        return ++this.paneCount;
    }
}
//# sourceMappingURL=LightweightChartsAdapter.js.map