/**
 * Core types for OakScriptJS
 * These types mirror the PineScript type system
 */
// Constants
export const na = null;
/** What the x coordinates of a drawing (label, line, box, polyline) are (`xloc` option). */
export const xloc = {
    /** Bar indexes: 0 is the first bar, `bar_index` the current one (the default). */
    bar_index: 'bar_index',
    /** UNIX times in milliseconds, such as `time` or `time_close`. */
    bar_time: 'bar_time',
    /** Percents of the pane's width (0 left edge, 100 right edge): the drawing stays in place while the user scrolls and zooms. */
    pane: 'pane',
};
/**
 * Where a table sits in the pane: the first argument of `table.new()` and of `table.set_position()`
 * (`table.new(position.top_right, 2, 3)`).
 */
export const position = {
    /** The top-left corner of the pane. */
    top_left: 'top_left',
    /** The middle of the top edge. */
    top_center: 'top_center',
    /** The top-right corner of the pane. */
    top_right: 'top_right',
    /** The middle of the left edge. */
    middle_left: 'middle_left',
    /** The centre of the pane. */
    middle_center: 'middle_center',
    /** The middle of the right edge. */
    middle_right: 'middle_right',
    /** The bottom-left corner of the pane. */
    bottom_left: 'bottom_left',
    /** The middle of the bottom edge. */
    bottom_center: 'bottom_center',
    /** The bottom-right corner of the pane. */
    bottom_right: 'bottom_right',
};
//# sourceMappingURL=index.js.map