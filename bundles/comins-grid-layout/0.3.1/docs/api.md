# comins-grid-layout 0.3.1 API 선언

괄호 안은 import할 수 있는 진입점이다. `type`은 `import type`으로 가져온다. `internal`로 표시한 타입은 공개 타입이 참조하지만 앱에서 import할 수 없다.

## DASHBOARD_COLUMN_COUNTS (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare const DASHBOARD_COLUMN_COUNTS: readonly [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
```

## DashboardColumnCount (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardColumnCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
```

## DashboardColumnLayout (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardColumnLayout = "list" | "compact" | "moveScale" | "move" | "scale" | "none";
```

## DashboardColumnLayoutSnapshot (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardColumnLayoutSnapshot = {
    widgets: DashboardWidgetLayout[];
    previousLayouts: Record<DashboardWidgetId, DashboardWidgetLayout>;
};
```

## DashboardDragInPreviewLayout (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardDragInPreviewLayout = Pick<DashboardWidgetLayout, "w" | "h" | "minW" | "minH" | "maxW" | "maxH">;
```

## DashboardDragOptions (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardDragOptions = {
    handle?: string;
    appendTo?: string;
    pause?: boolean | number;
    scroll?: boolean;
    cancel?: string;
};
```

## DashboardExternalDropTarget (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardExternalDropTarget = {
    id: string;
    selector: string;
};
```

## DashboardGrid (comins-grid-layout, comins-grid-layout/react)

```ts
export declare const DashboardGrid: <TData = unknown>(props: DashboardGridProps<TData> & RefAttributes<DashboardGridHandle>) => ReactElement | null;
```

## DashboardGridAdapterOptionOverrides (type, comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
/**
 * @deprecated Adapter-owned bridge type. Consumers should configure
 * DashboardGrid.acceptExternalWidgets. Retained in the root export in 0.3.0; removal is deferred to a future version.
 */
export type DashboardGridAdapterOptionOverrides = {
    acceptWidgets?: GridStackOptions["acceptWidgets"];
};
```

## DashboardGridCommands (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardGridCommands<TData = unknown> = {
    addWidget: (widget: DashboardWidget<TData>) => void;
    insertWidgetAt: (widget: DashboardWidget<TData>, targetLayout: DashboardWidgetLayout, targetSnapshot: DashboardLayoutSnapshot) => void;
    updateWidget: (id: DashboardWidgetId, patch: Partial<DashboardWidget<TData>>) => void;
    updateWidgetLayout: (id: DashboardWidgetId, patch: Partial<Omit<DashboardWidgetLayout, "id">>) => void;
    removeWidget: (id: DashboardWidgetId) => void;
    clearWidgets: () => void;
    /** @deprecated Use resizeWidget(id, { w, h }). Retains the legacy full-width behavior. */
    maximizeWidget: (id: DashboardWidgetId) => void;
    /** @deprecated Use resizeWidget(id, { w, h }). Retains the legacy one-row behavior. */
    minimizeWidget: (id: DashboardWidgetId) => void;
    resizeWidget: (id: DashboardWidgetId, size: Pick<DashboardWidgetLayout, "w" | "h">) => void;
    restoreWidget: (id: DashboardWidgetId) => void;
    autoArrangeWidgets: () => void;
    fitWidgetsToColumns: () => void;
    fitWidgetToColumns: (id: DashboardWidgetId) => void;
    setColumns: (columns: number) => void;
    applyLayoutSnapshot: (snapshot: DashboardLayoutSnapshot) => void;
    resetLayout: (snapshot?: DashboardLayoutSnapshot | DashboardStateSnapshotInput<TData>) => void;
    restoreLayout: (snapshot: DashboardStateSnapshotInput<TData>) => void;
    refreshLayout: () => void;
    serializeLayout: () => DashboardLayoutSnapshot;
    serializeState: () => DashboardStateSnapshot<TData>;
};
```

## DashboardGridConfiguration (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardGridConfiguration<TData = unknown> = {
    engineOptions?: DashboardGridEngineOptions;
    responsive?: DashboardResponsiveOptions;
    externalDropTargets?: ReadonlyArray<DashboardExternalDropTarget>;
    gridId?: string;
    acceptExternalWidgets?: boolean | ((candidate: DashboardWidgetDropCandidate<TData>) => boolean);
    gridTransferMode?: DashboardWidgetTransferMode;
};
```

## DashboardGridConfigurationError (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare class DashboardGridConfigurationError extends Error {
    constructor();
}
```

## DashboardGridEngineOptions (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardGridEngineOptions = {
    cellHeight?: number | string;
    margin?: number | string;
    float?: boolean;
    animate?: boolean;
    staticGrid?: boolean;
    rtl?: boolean | "auto";
    minRow?: number;
    maxRow?: number;
    sizeToContent?: boolean;
    /**
     * @deprecated GridStack native lazy loading does not defer React-owned widget content.
     * Use DashboardGrid.lazyRenderWidget with DashboardWidget.lazyLoad instead.
     * This option remains mapped for compatibility in 0.3.0; removal is deferred to a future version.
     */
    lazyLoad?: boolean;
    dragHandle?: string;
    resizeHandles?: string;
    alwaysShowResizeHandle?: boolean | "mobile";
    nonce?: string;
};
```

## DashboardGridHandle (type, comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export interface DashboardGridHandle {
    getGridStack(): GridStack | null;
    getColumnCount(): number | null;
    getRowCount(): number | null;
    getFloat(): boolean | null;
    isAreaEmpty(layout: Omit<DashboardWidgetLayout, "id">): boolean | null;
    willItFit(layout: Omit<DashboardWidgetLayout, "id">): boolean | null;
    refresh(): void;
    compact(layout?: CompactOptions, doSort?: boolean): DashboardLayoutSnapshot | null;
    commitLayout(): DashboardLayoutSnapshot | null;
}
```

## DashboardGridOptionInput (type, comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardGridOptionInput = DashboardInteractionOptions & {
    columns?: number;
    engineOptions?: DashboardGridEngineOptions;
    responsive?: DashboardResponsiveOptions;
    /** @deprecated Use engineOptions.cellHeight. Retained in 0.3.0; removal is deferred to a future version. */
    cellHeight?: GridStackOptions["cellHeight"];
    /** @deprecated Use engineOptions.margin. Retained in 0.3.0; removal is deferred to a future version. */
    margin?: GridStackOptions["margin"];
};
```

## DashboardGridProps (type, comins-grid-layout, comins-grid-layout/react)

```ts
export type DashboardGridProps<TData = unknown> = DashboardInteractionOptions & {
    widgets: DashboardWidgetModel<TData>[];
    columns?: DashboardColumnCount;
    engineOptions?: DashboardGridEngineOptions;
    responsive?: DashboardResponsiveOptions;
    externalDropTargets?: ReadonlyArray<DashboardExternalDropTarget>;
    gridId?: string;
    acceptExternalWidgets?: boolean | ((candidate: DashboardWidgetDropCandidate<TData>) => boolean);
    gridTransferMode?: DashboardWidgetTransferMode;
    className?: string;
    refreshKey?: number;
    showControls?: boolean;
    /** Default title double-click fills the current row's unused columns. */
    titleDoubleClickAction?: 'fill' | 'none';
    lazyRenderWidget?: boolean;
    actionLabels?: Partial<DashboardWidgetActionLabels>;
    renderWidget: (widget: DashboardWidgetModel<TData>) => ReactNode;
    renderWidgetActions?: (widget: DashboardWidgetModel<TData>) => ReactNode;
    onColumnsChange?: (columns: DashboardColumnCount) => void;
    onLayoutCommit?: (snapshot: DashboardLayoutSnapshot) => void;
    onWidgetLayoutChange?: (id: string, layout: DashboardWidgetModel<TData>["layout"]) => void;
    onWidgetResizeFrame?: (event: DashboardWidgetResizeFrameEvent) => void;
    onWidgetExternalDrop?: (event: DashboardWidgetExternalDropEvent) => void;
    onWidgetDropRequest?: (request: DashboardWidgetDropRequest<TData>) => void;
    /** @deprecated Use onBeforeMove. Retained in 0.3.0; removal is deferred to a future version. */
    onWidgetDragStart?: (event: DashboardWidgetInteractionEvent) => void;
    /** @deprecated Use onAfterMove. Retained in 0.3.0; removal is deferred to a future version. */
    onWidgetDragStop?: (event: DashboardWidgetInteractionEvent) => void;
    /** @deprecated Use onBeforeResize. Retained in 0.3.0; removal is deferred to a future version. */
    onWidgetResizeStart?: (event: DashboardWidgetInteractionEvent) => void;
    /** @deprecated Use onAfterResize. Retained in 0.3.0; removal is deferred to a future version. */
    onWidgetResizeStop?: (event: DashboardWidgetInteractionEvent) => void;
    onBeforeMove?: (event: DashboardWidgetInteractionEvent) => void;
    onMove?: (event: DashboardWidgetInteractionEvent) => void;
    onAfterMove?: (event: DashboardWidgetInteractionEvent) => void;
    onBeforeResize?: (event: DashboardWidgetInteractionEvent) => void;
    onResize?: (event: DashboardWidgetInteractionEvent) => void;
    onAfterResize?: (event: DashboardWidgetInteractionEvent) => void;
    onBeforeTitleDoubleClick?: (event: DashboardWidgetInteractionEvent) => void;
    onTitleDoubleClick?: (event: DashboardWidgetInteractionEvent) => void;
    onAfterTitleDoubleClick?: (event: DashboardWidgetInteractionEvent) => void;
    /** @deprecated Supply a custom action using resizeWidget. */
    onMaximizeWidget?: (id: string) => void;
    /** @deprecated Supply a custom action using resizeWidget. */
    onMinimizeWidget?: (id: string) => void;
    onRestoreWidget?: (id: string) => void;
    onRemoveWidget?: (id: string) => void;
    /**
     * @deprecated This is a title-only legacy alias. Use onTitleDoubleClick.
     * Retained in 0.3.0; removal is deferred to a future version.
     */
    onWidgetHeaderDoubleClick?: (id: string) => void;
};
```

## DashboardInteractionOptions (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardInteractionOptions = {
    editable?: boolean;
    movable?: boolean;
    resizable?: boolean;
};
```

## DashboardLayoutMutationEvent (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardLayoutMutationEvent<TData = unknown> = {
    kind: DashboardLayoutMutationKind;
    widgetIds: DashboardWidgetId[];
    columns: DashboardColumnCount;
    snapshot: DashboardStateSnapshot<TData>;
};
```

## DashboardLayoutMutationKind (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardLayoutMutationKind = "widget:add" | "widget:update" | "widget:remove" | "widgets:clear" | "layout:commit" | "layout:reset" | "layout:restore" | "layout:arrange" | "layout:fill" | "columns:change";
```

## DashboardLayoutSnapshot (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardLayoutSnapshot = {
    columns: DashboardColumnCount;
    widgets: DashboardWidgetLayout[];
};
```

## DashboardLayoutState (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardLayoutState<TData = unknown> = {
    columns: DashboardColumnCount;
    widgets: DashboardWidget<TData>[];
    previousLayouts: Record<DashboardWidgetId, DashboardWidgetLayout | undefined>;
    layoutsByColumn: DashboardLayoutsByColumn;
    refreshVersion: number;
};
```

## DashboardLayoutStateInput (internal)

```ts
type DashboardLayoutStateInput<TData> = DashboardLayoutSnapshot | DashboardStateSnapshotInput<TData>;
```

## DashboardLayoutsByColumn (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardLayoutsByColumn = Partial<Record<DashboardColumnCount, DashboardColumnLayoutSnapshot>>;
```

## DashboardResizeScheduler (type, comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardResizeScheduler = {
    schedule: (event: DashboardWidgetResizeFrameEvent) => void;
    cancel: () => void;
};
```

## DashboardResponsiveBreakpoint (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardResponsiveBreakpoint = {
    maxWidth: number;
    columns: DashboardColumnCount;
    layout?: DashboardColumnLayout;
};
```

## DashboardResponsiveOptions (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardResponsiveOptions = {
    columnWidth?: number;
    columnMax?: DashboardColumnCount;
    breakpoints?: ReadonlyArray<DashboardResponsiveBreakpoint>;
    breakpointForWindow?: boolean;
    layout?: DashboardColumnLayout;
};
```

## DashboardStateSnapshot (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardStateSnapshot<TData = unknown> = {
    columns: DashboardColumnCount;
    widgets: DashboardWidget<TData>[];
    previousLayouts: Record<DashboardWidgetId, DashboardWidgetLayout>;
    layoutsByColumn: DashboardLayoutsByColumn;
};
```

## DashboardStateSnapshotInput (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardStateSnapshotInput<TData = unknown> = {
    columns: number;
    widgets: DashboardWidget<TData>[];
    previousLayouts?: Record<DashboardWidgetId, DashboardWidgetLayout>;
    layoutsByColumn?: DashboardLayoutsByColumn;
};
```

## DashboardWidget (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidget<TData = unknown> = {
    id: DashboardWidgetId;
    title?: string;
    layout: DashboardWidgetLayout;
    data?: TData;
    minimized?: boolean;
    maximized?: boolean;
    locked?: boolean;
    movable?: boolean;
    resizable?: boolean;
    lazyLoad?: boolean;
    sizeToContent?: boolean | number;
    resizeToContentParent?: string;
};
```

## DashboardWidgetActionLabels (type, comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetActionLabels = {
    /** @deprecated No default maximize button is rendered. */
    maximize: string;
    /** @deprecated No default minimize button is rendered. */
    minimize: string;
    restore: string;
    remove: string;
};
```

## DashboardWidgetDropCandidate (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetDropCandidate<TData = unknown> = {
    source: {
        kind: "palette";
        sourceId: string;
    } | {
        kind: "grid";
        gridId: string;
        widgetId: DashboardWidgetId;
    };
    targetGridId: string;
    widget: DashboardWidget<TData>;
    mode: DashboardWidgetTransferMode;
};
```

## DashboardWidgetDropRequest (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetDropRequest<TData = unknown> = DashboardWidgetDropCandidate<TData> & {
    operationId: string;
    targetLayout: DashboardWidgetLayout;
    targetSnapshot: DashboardLayoutSnapshot;
};
```

## DashboardWidgetExternalDropEvent (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetExternalDropEvent = {
    widgetId: DashboardWidgetId;
    targetId: string;
    columns: DashboardColumnCount;
    layout: DashboardWidgetLayout;
};
```

## DashboardWidgetId (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetId = string;
```

## DashboardWidgetInsertionResult (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetInsertionResult<TData = unknown> = {
    accepted: true;
    state: DashboardLayoutState<TData>;
} | {
    accepted: false;
    reason: Extract<DashboardWidgetTransferRejection, "duplicate-id" | "invalid-layout">;
    state: DashboardLayoutState<TData>;
};
```

## DashboardWidgetInteractionEvent (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetInteractionEvent = {
    id: DashboardWidgetId;
    layout: DashboardWidgetLayout;
};
```

## DashboardWidgetLayout (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetLayout = {
    id: DashboardWidgetId;
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
    maxW?: number;
    maxH?: number;
};
```

## DashboardWidgetResizeFrameEvent (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetResizeFrameEvent = {
    id: DashboardWidgetId;
    width: number;
    height: number;
};
```

## DashboardWidgetShell (comins-grid-layout, comins-grid-layout/react)

```ts
export declare function DashboardWidgetShell<TData = unknown>({ widget, children, showControls, labels, onRestore, onRemove, onHeaderDoubleClick, onBeforeTitleDoubleClick, onTitleDoubleClick, onAfterTitleDoubleClick, renderActions, }: DashboardWidgetShellProps<TData>): import("react").JSX.Element;
```

## DashboardWidgetShellProps (type, comins-grid-layout, comins-grid-layout/react)

```ts
export type DashboardWidgetShellProps<TData = unknown> = {
    widget: DashboardWidgetModel<TData>;
    children: ReactNode;
    showControls?: boolean;
    labels?: DashboardWidgetActionLabels;
    /** @deprecated Supply a custom action using resizeWidget. */
    onMaximize?: (id: string) => void;
    /** @deprecated Supply a custom action using resizeWidget. */
    onMinimize?: (id: string) => void;
    onRestore?: (id: string) => void;
    onRemove?: (id: string) => void;
    /**
     * @deprecated This is a title-only legacy alias. Use onTitleDoubleClick.
     * Removal is deferred to a future release.
     */
    onHeaderDoubleClick?: (id: string) => void;
    onBeforeTitleDoubleClick?: (event: DashboardWidgetInteractionEvent) => void;
    onTitleDoubleClick?: (event: DashboardWidgetInteractionEvent) => void;
    onAfterTitleDoubleClick?: (event: DashboardWidgetInteractionEvent) => void;
    renderActions?: (widget: DashboardWidgetModel<TData>) => ReactNode;
};
```

## DashboardWidgetTransferInput (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetTransferInput<TData = unknown> = {
    source: DashboardLayoutState<TData>;
    target: DashboardLayoutState<TData>;
    widgetId: DashboardWidgetId;
    targetLayout: DashboardWidgetLayout;
    targetSnapshot: DashboardLayoutSnapshot;
    mode: DashboardWidgetTransferMode;
};
```

## DashboardWidgetTransferMode (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetTransferMode = "copy" | "move";
```

## DashboardWidgetTransferRejection (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetTransferRejection = "duplicate-id" | "missing-widget" | "not-transferable" | "invalid-layout";
```

## DashboardWidgetTransferResult (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type DashboardWidgetTransferResult<TData = unknown> = {
    accepted: true;
    source: DashboardLayoutState<TData>;
    target: DashboardLayoutState<TData>;
} | {
    accepted: false;
    reason: DashboardWidgetTransferRejection;
    source: DashboardLayoutState<TData>;
    target: DashboardLayoutState<TData>;
};
```

## UseDashboardDragInOptions (type, comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type UseDashboardDragInOptions<TData> = {
    sourceId: string;
    previewLayout: DashboardDragInPreviewLayout;
    createWidget: () => DashboardWidget<TData>;
    dragOptions?: DashboardDragOptions;
    disabled?: boolean;
};
```

## UseDashboardGridOptions (type, comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export type UseDashboardGridOptions<TData = unknown> = {
    initialColumns?: number;
    initialWidgets?: DashboardWidget<TData>[];
    onLayoutMutation?: (event: DashboardLayoutMutationEvent<TData>) => void;
};
```

## UseDashboardGridResult (type, comins-grid-layout, comins-grid-layout/react)

```ts
export type UseDashboardGridResult<TData = unknown> = {
    state: DashboardLayoutState<TData>;
    widgets: DashboardWidget<TData>[];
    columns: DashboardLayoutState<TData>["columns"];
    refreshVersion: number;
    commands: DashboardGridCommands<TData>;
};
```

## addDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function addDashboardWidget<TData>(state: DashboardLayoutState<TData>, widget: DashboardWidget<TData>): DashboardLayoutState<TData>;
```

## applyDashboardLayoutSnapshot (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function applyDashboardLayoutSnapshot<TData>(state: DashboardLayoutState<TData>, snapshot: DashboardLayoutSnapshot): DashboardLayoutState<TData>;
```

## autoArrangeDashboardWidgets (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function autoArrangeDashboardWidgets<TData>(state: DashboardLayoutState<TData>): DashboardLayoutState<TData>;
```

## clampDashboardColumnCount (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function clampDashboardColumnCount(value: number): DashboardColumnCount;
```

## clearDashboardWidgets (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function clearDashboardWidgets<TData>(state: DashboardLayoutState<TData>): DashboardLayoutState<TData>;
```

## cominsGridLayoutPackage (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare const cominsGridLayoutPackage = "comins-grid-layout";
```

## createDashboardLayoutState (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function createDashboardLayoutState<TData = unknown>(snapshot: DashboardLayoutStateInput<TData>): DashboardLayoutState<TData>;
```

## createDashboardResizeScheduler (comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function createDashboardResizeScheduler(callback: (event: DashboardWidgetResizeFrameEvent) => void): DashboardResizeScheduler;
```

## fitDashboardWidgetToColumns (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function fitDashboardWidgetToColumns<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId): DashboardLayoutState<TData>;
```

## fitDashboardWidgetsToColumns (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function fitDashboardWidgetsToColumns<TData>(state: DashboardLayoutState<TData>): DashboardLayoutState<TData>;
```

## insertDashboardWidgetAtLayout (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function insertDashboardWidgetAtLayout<TData>(state: DashboardLayoutState<TData>, widget: DashboardWidget<TData>, targetLayout: DashboardWidgetLayout, targetSnapshot: DashboardLayoutSnapshot): DashboardWidgetInsertionResult<TData>;
```

## mapDashboardGridOptions (comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function mapDashboardGridOptions(options?: DashboardGridOptionInput,
/**
 * @deprecated Adapter-owned bridge. Consumers should configure
 * DashboardGrid.acceptExternalWidgets. Retained in 0.3.0; removal is deferred to a future version.
 */
adapterOverrides?: DashboardGridAdapterOptionOverrides): GridStackOptions;
```

## mapDashboardWidgetOptions (comins-grid-layout, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function mapDashboardWidgetOptions<TData>(widget: DashboardWidget<TData>, options: DashboardGridOptionInput): Pick<GridStackWidget, "locked" | "noMove" | "noResize" | "lazyLoad" | "sizeToContent" | "resizeToContentParent">;
```

## maximizeDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
/** @deprecated Use resizeDashboardWidget(state, id, { w, h }) for explicit dimensions. */
export declare function maximizeDashboardWidget<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId): DashboardLayoutState<TData>;
```

## minimizeDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
/** @deprecated Use resizeDashboardWidget(state, id, { w, h }) for explicit dimensions. */
export declare function minimizeDashboardWidget<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId): DashboardLayoutState<TData>;
```

## removeDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function removeDashboardWidget<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId): DashboardLayoutState<TData>;
```

## resizeDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
/** Resize in grid units. Restore retains the geometry before the first resize. */
export declare function resizeDashboardWidget<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId, size: Pick<DashboardWidgetLayout, "w" | "h">): DashboardLayoutState<TData>;
```

## restoreDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function restoreDashboardWidget<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId): DashboardLayoutState<TData>;
```

## serializeDashboardLayout (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function serializeDashboardLayout<TData>(state: DashboardLayoutState<TData>): DashboardLayoutSnapshot;
```

## serializeDashboardState (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function serializeDashboardState<TData>(state: DashboardLayoutState<TData>): DashboardStateSnapshot<TData>;
```

## setDashboardColumns (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function setDashboardColumns<TData>(state: DashboardLayoutState<TData>, columns: number): DashboardLayoutState<TData>;
```

## transferDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function transferDashboardWidget<TData>(input: DashboardWidgetTransferInput<TData>): DashboardWidgetTransferResult<TData>;
```

## updateDashboardWidget (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function updateDashboardWidget<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId, patch: Partial<DashboardWidget<TData>>): DashboardLayoutState<TData>;
```

## updateDashboardWidgetLayout (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function updateDashboardWidgetLayout<TData>(state: DashboardLayoutState<TData>, id: DashboardWidgetId, patch: Partial<Omit<DashboardWidgetLayout, "id">>): DashboardLayoutState<TData>;
```

## useDashboardDragIn (comins-grid-layout, comins-grid-layout/react)

```ts
export declare function useDashboardDragIn<TData>(options: UseDashboardDragInOptions<TData>): RefCallback<HTMLElement>;
```

## useDashboardGrid (comins-grid-layout, comins-grid-layout/react)

```ts
export declare function useDashboardGrid<TData = unknown>(options?: UseDashboardGridOptions<TData>): UseDashboardGridResult<TData>;
```

## validateDashboardGridConfiguration (comins-grid-layout, comins-grid-layout/core, comins-grid-layout/react, comins-grid-layout/vue)

```ts
export declare function validateDashboardGridConfiguration<TData>(configuration: DashboardGridConfiguration<TData>): void;
```

## DashboardGrid (comins-grid-layout/vue)

```ts
declare const _default: typeof __VLS_export;
```

## DashboardGridEmits (type, comins-grid-layout/vue)

```ts
export type DashboardGridEmits<TData = unknown> = {
    columnsChange: [columns: DashboardColumnCount];
    layoutCommit: [snapshot: DashboardLayoutSnapshot];
    widgetLayoutChange: [id: string, layout: DashboardWidgetLayout];
    widgetResizeFrame: [event: DashboardWidgetResizeFrameEvent];
    widgetExternalDrop: [event: DashboardWidgetExternalDropEvent];
    widgetDropRequest: [request: DashboardWidgetDropRequest<TData>];
    beforeMove: [event: DashboardWidgetInteractionEvent];
    move: [event: DashboardWidgetInteractionEvent];
    afterMove: [event: DashboardWidgetInteractionEvent];
    beforeResize: [event: DashboardWidgetInteractionEvent];
    resize: [event: DashboardWidgetInteractionEvent];
    afterResize: [event: DashboardWidgetInteractionEvent];
    beforeTitleDoubleClick: [event: DashboardWidgetInteractionEvent];
    titleDoubleClick: [event: DashboardWidgetInteractionEvent];
    afterTitleDoubleClick: [event: DashboardWidgetInteractionEvent];
    /** @deprecated Use a custom action calling resizeWidget. */
    maximizeWidget: [id: string];
    /** @deprecated Use a custom action calling resizeWidget. */
    minimizeWidget: [id: string];
    restoreWidget: [id: string];
    removeWidget: [id: string];
};
```

## DashboardGridProps (type, comins-grid-layout/vue)

```ts
export type DashboardGridProps<TData = unknown> = {
    widgets: DashboardWidget<TData>[];
    columns?: DashboardColumnCount;
    editable?: boolean;
    movable?: boolean;
    resizable?: boolean;
    engineOptions?: DashboardGridEngineOptions;
    responsive?: DashboardResponsiveOptions;
    externalDropTargets?: ReadonlyArray<DashboardExternalDropTarget>;
    gridId?: string;
    acceptExternalWidgets?: boolean | ((candidate: DashboardWidgetDropCandidate<TData>) => boolean);
    gridTransferMode?: DashboardWidgetTransferMode;
    refreshKey?: number;
    showControls?: boolean;
    /** Default title double-click fills the current row's unused columns. */
    titleDoubleClickAction?: 'fill' | 'none';
    lazyRenderWidget?: boolean;
    actionLabels?: Partial<DashboardWidgetActionLabels>;
};
```

## DashboardWidgetShell (comins-grid-layout/vue)

```ts
declare const _default: typeof __VLS_export;
```

## DashboardWidgetShellEmits (type, comins-grid-layout/vue)

```ts
export type DashboardWidgetShellEmits = {
    /** @deprecated Use a custom action calling resizeWidget. */
    maximize: [id: string];
    /** @deprecated Use a custom action calling resizeWidget. */
    minimize: [id: string];
    restore: [id: string];
    remove: [id: string];
    beforeTitleDoubleClick: [event: DashboardWidgetInteractionEvent];
    titleDoubleClick: [event: DashboardWidgetInteractionEvent];
    afterTitleDoubleClick: [event: DashboardWidgetInteractionEvent];
};
```

## DashboardWidgetShellProps (type, comins-grid-layout/vue)

```ts
export type DashboardWidgetShellProps<TData = unknown> = {
    widget: DashboardWidget<TData>;
    showControls?: boolean;
    labels?: DashboardWidgetActionLabels;
};
```

## UseDashboardGridResult (type, comins-grid-layout/vue)

```ts
export type UseDashboardGridResult<TData = unknown> = {
    state: ComputedRef<DashboardLayoutState<TData>>;
    widgets: ComputedRef<DashboardWidget<TData>[]>;
    columns: ComputedRef<DashboardLayoutState<TData>["columns"]>;
    refreshVersion: ComputedRef<number>;
    commands: DashboardGridCommands<TData>;
};
```

## __VLS_PrettifyLocal (internal)

```ts
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};
```

## __VLS_PrettifyLocal (internal)

```ts
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};
```

## __VLS_export (internal)

```ts
declare const __VLS_export: <TData = unknown>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_exposed?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: import("vue").PublicProps & __VLS_PrettifyLocal<DashboardGridProps<TData> & {
        onMove?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onResize?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onBeforeTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onColumnsChange?: ((columns: DashboardColumnCount) => any) | undefined;
        onLayoutCommit?: ((snapshot: DashboardLayoutSnapshot) => any) | undefined;
        onWidgetLayoutChange?: ((id: string, layout: DashboardWidgetLayout) => any) | undefined;
        onWidgetResizeFrame?: ((event: DashboardWidgetResizeFrameEvent) => any) | undefined;
        onWidgetExternalDrop?: ((event: DashboardWidgetExternalDropEvent) => any) | undefined;
        onWidgetDropRequest?: ((request: DashboardWidgetDropRequest<TData>) => any) | undefined;
        onBeforeMove?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterMove?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onBeforeResize?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterResize?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onMaximizeWidget?: ((id: string) => any) | undefined;
        onMinimizeWidget?: ((id: string) => any) | undefined;
        onRestoreWidget?: ((id: string) => any) | undefined;
        onRemoveWidget?: ((id: string) => any) | undefined;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: import("vue").ShallowUnwrapRef<DashboardGridHandle>) => void;
    attrs: any;
    slots: {
        default?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
        actions?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
    };
    emit: ((evt: "move", event: DashboardWidgetInteractionEvent) => void) & ((evt: "resize", event: DashboardWidgetInteractionEvent) => void) & ((evt: "beforeTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "titleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "columnsChange", columns: DashboardColumnCount) => void) & ((evt: "layoutCommit", snapshot: DashboardLayoutSnapshot) => void) & ((evt: "widgetLayoutChange", id: string, layout: DashboardWidgetLayout) => void) & ((evt: "widgetResizeFrame", event: DashboardWidgetResizeFrameEvent) => void) & ((evt: "widgetExternalDrop", event: DashboardWidgetExternalDropEvent) => void) & ((evt: "widgetDropRequest", request: DashboardWidgetDropRequest<TData>) => void) & ((evt: "beforeMove", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterMove", event: DashboardWidgetInteractionEvent) => void) & ((evt: "beforeResize", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterResize", event: DashboardWidgetInteractionEvent) => void) & ((evt: "maximizeWidget", id: string) => void) & ((evt: "minimizeWidget", id: string) => void) & ((evt: "restoreWidget", id: string) => void) & ((evt: "removeWidget", id: string) => void);
}>) => import("vue").VNode & {
    __ctx?: NonNullable<Awaited<typeof __VLS_setup>>;
};
```

## __VLS_export (internal)

```ts
declare const __VLS_export: <TData = unknown>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_exposed?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: import("vue").PublicProps & __VLS_PrettifyLocal<DashboardWidgetShellProps<TData> & {
        onRemove?: ((id: string) => any) | undefined;
        onMaximize?: ((id: string) => any) | undefined;
        onMinimize?: ((id: string) => any) | undefined;
        onRestore?: ((id: string) => any) | undefined;
        onBeforeTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: {}) => void;
    attrs: any;
    slots: {
        default?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
        actions?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
    };
    emit: ((evt: "remove", id: string) => void) & ((evt: "maximize", id: string) => void) & ((evt: "minimize", id: string) => void) & ((evt: "restore", id: string) => void) & ((evt: "beforeTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "titleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void);
}>) => import("vue").VNode & {
    __ctx?: NonNullable<Awaited<typeof __VLS_setup>>;
};
```

## __VLS_setup (internal)

```ts
__VLS_setup?: Promise<{
    props: import("vue").PublicProps & __VLS_PrettifyLocal<DashboardGridProps<TData> & {
        onMove?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onResize?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onBeforeTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onColumnsChange?: ((columns: DashboardColumnCount) => any) | undefined;
        onLayoutCommit?: ((snapshot: DashboardLayoutSnapshot) => any) | undefined;
        onWidgetLayoutChange?: ((id: string, layout: DashboardWidgetLayout) => any) | undefined;
        onWidgetResizeFrame?: ((event: DashboardWidgetResizeFrameEvent) => any) | undefined;
        onWidgetExternalDrop?: ((event: DashboardWidgetExternalDropEvent) => any) | undefined;
        onWidgetDropRequest?: ((request: DashboardWidgetDropRequest<TData>) => any) | undefined;
        onBeforeMove?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterMove?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onBeforeResize?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterResize?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onMaximizeWidget?: ((id: string) => any) | undefined;
        onMinimizeWidget?: ((id: string) => any) | undefined;
        onRestoreWidget?: ((id: string) => any) | undefined;
        onRemoveWidget?: ((id: string) => any) | undefined;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: import("vue").ShallowUnwrapRef<DashboardGridHandle>) => void;
    attrs: any;
    slots: {
        default?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
        actions?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
    };
    emit: ((evt: "move", event: DashboardWidgetInteractionEvent) => void) & ((evt: "resize", event: DashboardWidgetInteractionEvent) => void) & ((evt: "beforeTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "titleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "columnsChange", columns: DashboardColumnCount) => void) & ((evt: "layoutCommit", snapshot: DashboardLayoutSnapshot) => void) & ((evt: "widgetLayoutChange", id: string, layout: DashboardWidgetLayout) => void) & ((evt: "widgetResizeFrame", event: DashboardWidgetResizeFrameEvent) => void) & ((evt: "widgetExternalDrop", event: DashboardWidgetExternalDropEvent) => void) & ((evt: "widgetDropRequest", request: DashboardWidgetDropRequest<TData>) => void) & ((evt: "beforeMove", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterMove", event: DashboardWidgetInteractionEvent) => void) & ((evt: "beforeResize", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterResize", event: DashboardWidgetInteractionEvent) => void) & ((evt: "maximizeWidget", id: string) => void) & ((evt: "minimizeWidget", id: string) => void) & ((evt: "restoreWidget", id: string) => void) & ((evt: "removeWidget", id: string) => void);
}>
```

## __VLS_setup (internal)

```ts
__VLS_setup?: Promise<{
    props: import("vue").PublicProps & __VLS_PrettifyLocal<DashboardWidgetShellProps<TData> & {
        onRemove?: ((id: string) => any) | undefined;
        onMaximize?: ((id: string) => any) | undefined;
        onMinimize?: ((id: string) => any) | undefined;
        onRestore?: ((id: string) => any) | undefined;
        onBeforeTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
        onAfterTitleDoubleClick?: ((event: DashboardWidgetInteractionEvent) => any) | undefined;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: {}) => void;
    attrs: any;
    slots: {
        default?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
        actions?(props: {
            widget: DashboardWidget<TData>;
        }): unknown;
    };
    emit: ((evt: "remove", id: string) => void) & ((evt: "maximize", id: string) => void) & ((evt: "minimize", id: string) => void) & ((evt: "restore", id: string) => void) & ((evt: "beforeTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "titleDoubleClick", event: DashboardWidgetInteractionEvent) => void) & ((evt: "afterTitleDoubleClick", event: DashboardWidgetInteractionEvent) => void);
}>
```

## useDashboardDragIn (comins-grid-layout/vue)

```ts
export declare function useDashboardDragIn<TData>(options: MaybeRefOrGetter<UseDashboardDragInOptions<TData>>): ShallowRef<HTMLElement | null>;
```

## useDashboardGrid (comins-grid-layout/vue)

```ts
export declare function useDashboardGrid<TData = unknown>(options?: MaybeRefOrGetter<UseDashboardGridOptions<TData>>): UseDashboardGridResult<TData>;
```
