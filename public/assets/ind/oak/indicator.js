/**
 * @fileoverview Indicator function for creating reusable technical indicators
 * This module provides the `indicator()` function that handles pane management
 * automatically based on the overlay metadata.
 * @module indicator
 */
/**
 * Creates an indicator class that handles pane management automatically.
 *
 * When `overlay: false` (default), the indicator will be displayed in a separate pane.
 * When `overlay: true`, the indicator will be overlaid on the main price chart.
 *
 * @param metadata - Indicator metadata (title, overlay setting, etc.)
 * @param setup - Setup function that receives the indicator context and defines calculations
 * @returns A class constructor for creating indicator instances
 *
 * @example
 * ```typescript
 * const SMAIndicator = indicator({
 *   title: 'Simple Moving Average',
 *   shortTitle: 'SMA',
 *   overlay: true, // Display on price chart
 * }, (ctx) => {
 *   const length = 9;
 *   const sma = ta.sma(ctx.close, length);
 *   // Plot or return data...
 * });
 *
 * const instance = new SMAIndicator();
 * instance.calculate(barData);
 * ```
 */
export function indicator(metadata, setup) {
    // Normalize metadata with defaults
    const normalizedMetadata = {
        title: metadata.title,
        shortTitle: metadata.shortTitle ?? metadata.title,
        overlay: metadata.overlay ?? false, // Default to separate pane
        format: metadata.format ?? 'price',
        precision: metadata.precision ?? 2,
    };
    return class {
        metadata = normalizedMetadata;
        inputDefinitions = [];
        inputValues = {};
        paneIndex = 0;
        constructor() {
            // Calculate initial pane index based on overlay setting
            this.paneIndex = normalizedMetadata.overlay ? 0 : 1;
        }
        getPaneIndex() {
            return this.paneIndex;
        }
        isOverlay() {
            return normalizedMetadata.overlay ?? false;
        }
        getInputs() {
            return [...this.inputDefinitions];
        }
        updateInputs(inputs) {
            this.inputValues = { ...this.inputValues, ...inputs };
        }
        getInputValues() {
            return { ...this.inputValues };
        }
        calculate(data) {
            const ctx = this.createContext(data);
            setup(ctx);
        }
        createContext(data) {
            return {
                data,
                open: data.map(d => d.open),
                high: data.map(d => d.high),
                low: data.map(d => d.low),
                close: data.map(d => d.close),
                volume: data.map(d => d.volume ?? 0),
                time: data.map(d => d.time),
                paneIndex: this.paneIndex,
            };
        }
    };
}
//# sourceMappingURL=indicator.js.map