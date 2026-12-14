# comins-table 0.2.3 API 선언

괄호 안은 import할 수 있는 진입점이다. `type`은 `import type`으로 가져온다. `internal`로 표시한 타입은 공개 타입이 참조하지만 앱에서 import할 수 없다.

## BrowserViewportDataEvent (internal)

```ts
export type BrowserViewportDataEvent<T> = WithSignal<CominsViewportDataEvent<T>>;
```

## CominsAfterDragRowPayload (type, comins-table)

```ts
export type CominsAfterDragRowPayload<TData> = Omit<CominsBeforeRowDragPayload<TData>, "event"> & {
    event: PointerEvent | null;
    reason: CominsRowDragReason;
    result: CominsRowDragResult;
    target?: CominsRowDragTarget;
};
```

## CominsAfterTreeRowDragPayload (type, comins-table)

```ts
export type CominsAfterTreeRowDragPayload<T> = {
    event: PointerEvent | KeyboardEvent | null;
    row: CominsEventRow<T>;
    target?: CominsRowDragTarget;
    reason: CominsRowDragReason;
    result: CominsRowDragResult;
};
```

## CominsBeforeRowDragPayload (type, comins-table)

```ts
export type CominsBeforeRowDragPayload<TData> = {
    event: React.PointerEvent<HTMLElement>;
    row: CominsEventRow<TData>;
    sourceGroupId?: CominsRowId;
    sourceTableId?: string;
};
```

## CominsBeforeTreeRowDragPayload (type, comins-table)

```ts
export type CominsBeforeTreeRowDragPayload<T> = {
    event: React.PointerEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>;
    row: CominsEventRow<T>;
};
```

## CominsButtonComponentConfig (type, comins-table)

```ts
export type CominsButtonComponentConfig<TPayload> = {
    onClick?: (payload: TPayload & {
        event: React.MouseEvent<HTMLButtonElement>;
    }) => void;
    props?: CominsTableComponentProps<TPayload, React.ButtonHTMLAttributes<HTMLButtonElement>>;
    type: "button";
};
```

## CominsCellAddress (type, comins-table, comins-table/core, comins-table/selection)

```ts
export type CominsCellAddress = {
    columnId: string;
    rowId: CominsRowId;
};
```

## CominsCellComponent (type, comins-table)

```ts
export type CominsCellComponent<TData, TValue = unknown> = CominsComponentPlacement & CominsCellComponentConfig<TData, TValue>;
```

## CominsCellComponentConfig (type, comins-table)

```ts
export type CominsCellComponentConfig<TData, TValue = unknown> = CominsButtonComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsInputComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsCheckboxComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsRadioComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsSelectComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsToggleComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsProgressComponentConfig<CominsCellComponentPayload<TData, TValue>> | CominsVirtualListComponentConfig<CominsCellComponentPayload<TData, TValue>>;
```

## CominsCellComponentPayload (type, comins-table)

```ts
export type CominsCellComponentPayload<TData, TValue = unknown> = {
    column: CominsComponentColumnPayload<TData, TValue>;
    row: CominsComponentRowPayload<TData>;
    selection: {
        selectedRowCount: number;
    };
    value: TValue;
};
```

## CominsCellComponentPayload (type, comins-table/core)

```ts
export type CominsCellComponentPayload<TData, TValue = unknown> = {
    column: CominsComponentColumnPayload<TData, TValue>;
    row: CominsComponentRowPayload<TData>;
    selection: {
        selectedRowCount: number;
    };
    value: TValue;
};
```

## CominsCellEventPayload (type, comins-table)

```ts
export type CominsCellEventPayload<TData, TValue = unknown, TEvent = React.MouseEvent<HTMLTableCellElement>> = {
    column: CominsEventColumn<TData, TValue>;
    event: TEvent;
    index: number;
    row: CominsEventRow<TData>;
    value: TValue;
};
```

## CominsCellFormatParams (type, comins-table)

```ts
export type CominsCellFormatParams<TData, TValue = unknown> = {
    column: CominsTableRuntimeColumn<TData, TValue>;
    row: TData;
    rowId: CominsRowId;
    value: TValue;
};
```

## CominsCellFormatParams (type, comins-table/core)

```ts
export type CominsCellFormatParams<TData, TValue = unknown> = {
    column: CominsTableRuntimeColumn<TData, TValue>;
    row: TData;
    rowId: CominsRowId;
    value: TValue;
};
```

## CominsCellKeyboardEventPayload (type, comins-table)

```ts
export type CominsCellKeyboardEventPayload<TData, TValue = unknown> = CominsCellEventPayload<TData, TValue, React.KeyboardEvent<HTMLTableCellElement>>;
```

## CominsCellRange (type, comins-table, comins-table/core, comins-table/selection)

```ts
export type CominsCellRange = {
    anchor: CominsCellAddress;
    focus: CominsCellAddress;
};
```

## CominsCellSelectionOptions (type, comins-table, comins-table/core, comins-table/selection)

```ts
export type CominsCellSelectionOptions = {
    multi?: boolean;
    toggle?: boolean;
};
```

## CominsCheckboxComponentConfig (type, comins-table)

```ts
export type CominsCheckboxComponentConfig<TPayload> = {
    onCheckedChange?: (payload: TPayload & {
        checked: boolean;
    }) => void;
    props?: CominsTableComponentProps<TPayload, React.InputHTMLAttributes<HTMLInputElement>>;
    type: "checkbox";
};
```

## CominsClassValue (internal)

```ts
type CominsClassValue = string | Record<string, boolean> | undefined;
```

## CominsClipboardGuard (type, comins-table, comins-table/clipboard)

```ts
export type CominsClipboardGuard<TData, TValue = unknown> = boolean | ((params: CominsCellComponentPayload<TData, TValue>) => boolean);
```

## CominsClipboardGuard (type, comins-table/core)

```ts
export type CominsClipboardGuard<TData, TValue = unknown> = boolean | ((params: CominsCellComponentPayload<TData, TValue>) => boolean);
```

## CominsColumnConditionFilterOperator (type, comins-table, comins-table/core)

```ts
export type CominsColumnConditionFilterOperator = "between" | "contains" | "endsWith" | "equals" | "greaterThan" | "greaterThanOrEqual" | "isEmpty" | "isNotEmpty" | "lessThan" | "lessThanOrEqual" | "notContains" | "notEquals" | "startsWith";
```

## CominsColumnConditionFilterRule (type, comins-table, comins-table/core)

```ts
export type CominsColumnConditionFilterRule = {
    columnId: string;
    operator: CominsColumnConditionFilterOperator;
    value?: CominsColumnFilterValue;
    valueTo?: null | number | string;
    values?: never;
};
```

## CominsColumnFilterConfig (type, comins-table)

```ts
export type CominsColumnFilterConfig<TData, TValue = unknown> = Omit<CoreFilterConfig<TData, TValue>, "getValue"> & {
    mode?: "condition" | "values";
    trigger?: CominsValueFilterPart<CominsValueFilterTriggerRenderParams<TData>>;
    option?: CominsValueFilterPart<CominsValueFilterOptionRenderParams<TData>>;
    panel?: CominsValueFilterPart<CominsValueFilterPanelRenderParams<TData>>;
    getValue?: (params: CominsCellFormatParams<TData, TValue>) => unknown;
};
```

## CominsColumnFilterConfig (type, comins-table/core)

```ts
export type CominsColumnFilterConfig<TData, TValue = unknown> = {
    caseSensitive?: boolean;
    getOptionLabel?: (value: CominsColumnFilterValue) => string;
    getValue?: (params: CominsCellFormatParams<TData, TValue>) => unknown;
    kind: CominsColumnFilterKind;
};
```

## CominsColumnFilterConfig (internal)

```ts
export type CominsColumnFilterConfig<TData, TValue = unknown> = Omit<CoreFilterConfig<TData, TValue>, "getValue"> & {
    getValue?: (params: CominsCellFormatParams<TData, TValue>) => unknown;
};
```

## CominsColumnFilterKind (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterKind = "boolean" | "date" | "number" | "text";
```

## CominsColumnFilterModel (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterModel = readonly CominsColumnFilterRule[];
```

## CominsColumnFilterOperator (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterOperator = CominsColumnConditionFilterOperator | "in";
```

## CominsColumnFilterOption (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterOption = {
    id: string;
    value: CominsColumnFilterValue;
    label: string;
    count: number;
    selected: boolean;
    present: boolean;
};
```

## CominsColumnFilterOptionsInput (type, comins-table)

```ts
export type CominsColumnFilterOptionsInput<TData> = Omit<CoreOptionsInput<TData>, "columns"> & {
    columns: readonly CominsTableRuntimeColumn<TData>[];
};
```

## CominsColumnFilterOptionsInput (type, comins-table/core)

```ts
export type CominsColumnFilterOptionsInput<TData> = {
    columns: readonly CominsTableRuntimeColumn<TData>[];
    columnId: string;
    rows: readonly CominsColumnFilteringSourceRow<TData>[];
    model: CominsColumnFilterModel;
    query?: string;
};
```

## CominsColumnFilterOptionsResult (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterOptionsResult = {
    options: readonly CominsColumnFilterOption[];
    visibleOptions: readonly CominsColumnFilterOption[];
    selectionMode: "all" | "include";
    totalOptionCount: number;
    selectedOptionCount: number;
    visibleOptionCount: number;
    selectedVisibleOptionCount: number;
    visibleSelection: boolean | "mixed";
};
```

## CominsColumnFilterRule (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterRule = CominsColumnConditionFilterRule | CominsColumnValueFilterRule;
```

## CominsColumnFilterValue (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterValue = boolean | null | number | string;
```

## CominsColumnFilterValuesAction (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilterValuesAction = {
    type: "setOption";
    id: string;
    checked: boolean;
} | {
    type: "setVisible";
    checked: boolean;
} | {
    type: "clear";
};
```

## CominsColumnFilteringConfig (type, comins-table, comins-table/core)

```ts
export type CominsColumnFilteringConfig = {
    model: CominsColumnFilterModel;
    onChangeModel?: (model: CominsColumnFilterRule[]) => void;
    onChangeOpenColumnId?: (columnId: string | null) => void;
    openColumnId?: string | null;
};
```

## CominsColumnFilteringSourceRow (type, comins-table/core)

```ts
export type CominsColumnFilteringSourceRow<TData> = {
    data: TData;
    dataIndex: number;
    id: CominsRowId;
};
```

## CominsColumnGroupRuntimeState (type, comins-table, comins-table/core)

```ts
export type CominsColumnGroupRuntimeState = {
    hidden?: boolean;
    pinned?: CominsColumnPinned;
};
```

## CominsColumnLayout (type, comins-table, comins-table/core)

```ts
export type CominsColumnLayout = {
    columns: Record<string, CominsColumnRuntimeState>;
    groups?: Record<string, CominsColumnGroupRuntimeState>;
    order: string[];
};
```

## CominsColumnPinned (type, comins-table, comins-table/core)

```ts
export type CominsColumnPinned = "left" | "right";
```

## CominsColumnProps (type, comins-table)

```ts
export type CominsColumnProps<TData, TValue = unknown> = {
    className?: string | ((params: CominsCellComponentPayload<TData, TValue>) => string | undefined);
    copyable?: CominsClipboardGuard<TData, TValue>;
    disabled?: CominsClipboardGuard<TData, TValue>;
    pasteable?: CominsClipboardGuard<TData, TValue>;
    style?: React.CSSProperties | ((params: CominsCellComponentPayload<TData, TValue>) => React.CSSProperties | undefined);
};
```

## CominsColumnRuntimeState (type, comins-table, comins-table/core)

```ts
export type CominsColumnRuntimeState = {
    hidden?: boolean;
    pinned?: CominsColumnPinned;
    width?: number;
};
```

## CominsColumnValueFilterRule (type, comins-table, comins-table/core)

```ts
export type CominsColumnValueFilterRule = {
    columnId: string;
    operator: "in";
    values: readonly CominsColumnFilterValue[];
    value?: never;
    valueTo?: never;
};
```

## CominsColumnValueResolver (type, comins-table)

```ts
export type CominsColumnValueResolver<TData, TValue> = TValue | ((params: CominsCellFormatParams<TData, TValue>) => TValue);
```

## CominsColumnValueResolver (type, comins-table/core)

```ts
export type CominsColumnValueResolver<TData, TValue> = TValue | ((params: CominsCellFormatParams<TData, TValue>) => TValue);
```

## CominsComponentAlign (type, comins-table, comins-table/core)

```ts
export type CominsComponentAlign = "center" | "end" | "start";
```

## CominsComponentColumnPayload (type, comins-table)

```ts
export type CominsComponentColumnPayload<TData, TValue = unknown> = {
    definition: CominsTableRuntimeColumn<TData, TValue>;
    field: string;
    id: string;
    index: number;
    label: React.ReactNode;
};
```

## CominsComponentColumnPayload (type, comins-table/core)

```ts
export type CominsComponentColumnPayload<TData, TValue = unknown> = {
    definition: CominsTableRuntimeColumn<TData, TValue>;
    field: string;
    id: string;
    index: number;
    label: string;
};
```

## CominsComponentDirection (type, comins-table, comins-table/core)

```ts
export type CominsComponentDirection = "left" | "right";
```

## CominsComponentPlacement (type, comins-table, comins-table/core)

```ts
export type CominsComponentPlacement = {
    align?: CominsComponentAlign;
    direction?: CominsComponentDirection;
    id?: string;
};
```

## CominsComponentPrimitiveValue (type, comins-table, comins-table/core)

```ts
export type CominsComponentPrimitiveValue = string | number | boolean;
```

## CominsComponentRowPayload (type, comins-table, comins-table/core)

```ts
export type CominsComponentRowPayload<TData> = {
    data: TData;
    dataIndex: number;
    disabled: boolean;
    id: CominsRowId;
    index: number;
    selected: boolean;
};
```

## CominsCopiedCell (type, comins-table, comins-table/clipboard, comins-table/core)

```ts
export type CominsCopiedCell = {
    kind: "cell";
    text: string;
    value: unknown;
};
```

## CominsCopiedCellRange (type, comins-table, comins-table/clipboard, comins-table/core)

```ts
export type CominsCopiedCellRange = {
    kind: "cell-range";
    rows: CominsCopiedCellRangeCell[][];
    text: string;
};
```

## CominsCopiedCellRangeCell (type, comins-table, comins-table/clipboard, comins-table/core)

```ts
export type CominsCopiedCellRangeCell = {
    columnId: string;
    text: string;
    value: unknown;
} | null;
```

## CominsCopiedRow (type, comins-table, comins-table/clipboard, comins-table/core)

```ts
export type CominsCopiedRow<TData> = {
    kind: "row";
    row: TData;
    text: string;
};
```

## CominsCopyTarget (type, comins-table)

```ts
export type CominsCopyTarget = "auto" | "cells" | "rows";
```

## CominsCsvImportOptions (type, comins-table, comins-table/core)

```ts
export type CominsCsvImportOptions<TData> = {
    text: string;
    mapRow: (row: CominsCsvImportRow) => TData;
    hasHeader?: boolean;
    maxCharacters?: number;
    maxCells?: number;
};
```

## CominsCsvImportRow (type, comins-table, comins-table/core)

```ts
export type CominsCsvImportRow = {
    cells: readonly string[];
    headers: readonly string[] | null;
    rowIndex: number;
};
```

## CominsEventColumn (type, comins-table)

```ts
export type CominsEventColumn<TData, TValue = unknown> = {
    definition: CominsTableRuntimeColumn<TData, TValue>;
    field: string;
    id: string;
    index: number;
    label: React.ReactNode;
};
```

## CominsEventColumn (type, comins-table/core)

```ts
export type CominsEventColumn<TData, TValue = unknown> = CominsComponentColumnPayload<TData, TValue>;
```

## CominsEventRow (type, comins-table)

```ts
export type CominsEventRow<TData> = {
    data: TData;
    dataIndex: number;
    id: CominsRowId;
    index: number;
};
```

## CominsExportColumn (type, comins-table, comins-table/core)

```ts
export type CominsExportColumn<TData> = {
    format?: (row: TData, rowIndex: number) => unknown;
    id?: string;
    label?: string;
    value: (row: TData, rowIndex: number) => unknown;
};
```

## CominsExportFormat (type, comins-table, comins-table/core)

```ts
export type CominsExportFormat = "csv" | "json";
```

## CominsExportGroupedOptions (type, comins-table, comins-table/core)

```ts
export type CominsExportGroupedOptions<TData, TGroup> = Omit<CominsExportRowsOptions<TData>, "metadata"> & {
    groups: readonly TGroup[];
    getGroupId: (group: TGroup) => CominsRowId;
    getRowGroupId: (row: TData, sourceIndex: number) => CominsRowId;
    getRowId: (row: TData, sourceIndex: number) => CominsRowId;
};
```

## CominsExportMetadata (type, comins-table, comins-table/core)

```ts
/** Export-only management columns. These values are never assigned to application rows. */
export type CominsExportMetadata<TData> = {
    __rowId?: (row: TData, rowIndex: number) => CominsRowId;
    __parentId?: (row: TData, rowIndex: number) => CominsRowId | null;
    __depth?: (row: TData, rowIndex: number) => number;
    __groupId?: (row: TData, rowIndex: number) => CominsRowId | null;
};
```

## CominsExportRowsOptions (type, comins-table, comins-table/core)

```ts
export type CominsExportRowsOptions<TData> = {
    columnOrder?: string[];
    columns: Array<CominsExportColumn<TData>>;
    headerOverrides?: Record<string, string>;
    rows: readonly TData[];
    metadata?: CominsExportMetadata<TData>;
    valueSource?: CominsExportValueSource;
};
```

## CominsExportTreeOptions (type, comins-table, comins-table/core)

```ts
export type CominsExportTreeOptions<TData> = Omit<CominsExportRowsOptions<TData>, "rows" | "metadata"> & {
    nodes: readonly import("./tree").CominsTreeNode<TData>[];
    getRowId: (row: TData, sourceIndex: number) => CominsRowId;
};
```

## CominsExportValueSource (type, comins-table, comins-table/core)

```ts
export type CominsExportValueSource = "formatted" | "raw";
```

## CominsFillCellRangeOptions (type, comins-table, comins-table/clipboard, comins-table/core)

```ts
export type CominsFillCellRangeOptions = {
    source: CominsCellAddress | CominsCellRange;
    target: CominsCellRange;
};
```

## CominsFilterBinding (type, comins-table)

```ts
export type CominsFilterBinding<TElement extends HTMLElement, TProps> = TProps & {
    ref: React.RefCallback<TElement>;
};
```

## CominsFilterButtonGetter (type, comins-table)

```ts
export type CominsFilterButtonGetter = {
    (options?: CominsFilterNativeOptions<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>): CominsFilterBinding<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>;
    <TElement extends HTMLElement = HTMLElement>(options: CominsFilterCustomOptions<TElement>): CominsFilterBinding<TElement, React.HTMLAttributes<TElement>>;
};
```

## CominsFilterCheckboxGetter (type, comins-table)

```ts
export type CominsFilterCheckboxGetter = {
    (options?: CominsFilterNativeOptions<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>): CominsFilterBinding<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>;
    <TElement extends HTMLElement = HTMLElement>(options: CominsFilterCustomOptions<TElement>): CominsFilterBinding<TElement, React.HTMLAttributes<TElement>>;
};
```

## CominsFilterCustomOptions (type, comins-table)

```ts
export type CominsFilterCustomOptions<TElement extends HTMLElement> = {
    element: "custom";
    props?: Omit<React.HTMLAttributes<TElement>, Protected>;
    ref?: React.Ref<TElement>;
};
```

## CominsFilterNativeOptions (type, comins-table)

```ts
export type CominsFilterNativeOptions<TElement extends HTMLElement, TProps> = {
    element?: "native";
    props?: Omit<TProps, Protected>;
    ref?: React.Ref<TElement>;
};
```

## CominsFilteredGroupedTableProps (internal)

```ts
type CominsFilteredGroupedTableProps<TData, TGroup> = Omit<CominsGroupedTableBaseProps<TData, TGroup>, "rowProps"> & {
    columnFiltering: CominsColumnFilteringConfig;
    rowProps?: CominsNonDraggableRowProps<TData>;
    tableTransfer?: never;
};
```

## CominsFilteredTableProps (internal)

```ts
type CominsFilteredTableProps<TData> = Omit<CominsFlatTableBaseProps<TData>, "hasMoreRows" | "infiniteScroll" | "infiniteScrollThreshold" | "lazyLoad" | "lazyLoadBatchSize" | "lazyLoadMode" | "lazyLoadThreshold" | "loadingMore" | "onLazyLoad" | "onLoadMore" | "rowProps"> & {
    columnFiltering: CominsColumnFilteringConfig;
    hasMoreRows?: never;
    infiniteScroll?: never;
    infiniteScrollThreshold?: never;
    lazyLoad?: never;
    lazyLoadBatchSize?: never;
    lazyLoadMode?: never;
    lazyLoadThreshold?: never;
    loadingMore?: never;
    onLazyLoad?: never;
    onLoadMore?: never;
    rowGrouping?: undefined;
    rowProps?: CominsNonDraggableRowProps<TData>;
    tableTransfer?: never;
};
```

## CominsFlatTableBaseProps (internal)

```ts
type CominsFlatTableBaseProps<TData> = {
    viewportDatasource?: never;
    "buffer-size"?: number;
    cellSelection?: boolean;
    rowSelectionOnClick?: boolean;
    clipboard?: boolean;
    clipboardPaste?: boolean;
    fillHandle?: boolean;
    onClipboardError?: (error: Error) => void;
    className?: string;
    columnGroups?: Array<CominsTableColumnGroup>;
    columns: Array<CominsTableColumn<TData>>;
    data: readonly TData[];
    "data-testid"?: string;
    emptyContent?: {
        render?: () => React.ReactNode;
    };
    /** @deprecated Use emptyContent.render. Retained throughout 0.x; removal target: 1.0.0. */
    emptyComponent?: React.ReactNode;
    getRowId?: (row: TData, index: number) => CominsRowId;
    hasMoreRows?: boolean;
    infiniteScroll?: boolean;
    infiniteScrollThreshold?: number;
    lazyLoad?: boolean;
    lazyLoadBatchSize?: number;
    lazyLoadMode?: "append";
    lazyLoadThreshold?: number;
    loading?: boolean;
    loadingContent?: {
        render?: () => React.ReactNode;
    };
    /** @deprecated Use loadingContent.render. Retained throughout 0.x; removal target: 1.0.0. */
    loadingComponent?: React.ReactNode;
    loadingMore?: boolean;
    multiSort?: boolean;
    onChangeColumnLayout?: (layout: CominsColumnLayout) => void;
    onChangeData?: (data: TData[]) => void;
    onChangeSelection?: (selection: CominsSelectionState) => void;
    onChangeSort?: (sort: CominsSortState | null) => void;
    onChangeSortModel?: (sortModel: CominsSortModel) => void;
    onClickCell?: (payload: CominsCellEventPayload<TData>) => void;
    onClickRow?: (payload: CominsRowEventPayload<TData>) => void;
    onContextMenuCell?: (payload: CominsCellEventPayload<TData>) => void;
    onContextMenuRow?: (payload: CominsRowEventPayload<TData>) => void;
    onDoubleClickCell?: (payload: CominsCellEventPayload<TData>) => void;
    onDoubleClickRow?: (payload: CominsRowEventPayload<TData>) => void;
    onKeyDownCell?: (payload: CominsCellKeyboardEventPayload<TData>) => void;
    onKeyDownRow?: (payload: CominsRowKeyboardEventPayload<TData>) => void;
    onLazyLoad?: (request: CominsLazyLoadRequest) => Promise<void> | void;
    onLoadMore?: () => void;
    onAfterDragRow?: (payload: CominsAfterDragRowPayload<TData>) => void;
    onBeforeRowDrag?: (payload: CominsBeforeRowDragPayload<TData>) => boolean | void;
    onRowDrag?: (payload: CominsRowDragPayload<TData>) => void;
    pagination?: Partial<CominsPaginationState>;
    persistHeaderWhenEmpty?: boolean;
    rowHeight?: number;
    getRowHeight?: (params: CominsRowHeightParams<TData>) => CominsRowHeight | undefined;
    estimatedRowHeight?: number;
    rowProps?: CominsTableRowProps<TData>;
    showColumnMoveHandle?: boolean;
    showHeader?: boolean;
    skeletonRowCount?: number;
    style?: React.CSSProperties;
    summary?: CominsTableSummaryConfig<TData>;
    theme?: CominsTableTheme;
    tree?: false;
    treeSlots?: never;
    virtualized?: boolean;
};
```

## CominsGroupBetweenTablesInput (type, comins-table)

```ts
export type CominsGroupBetweenTablesInput<TData, TGroup> = {
    position?: CominsTableTransferDropPosition;
    resolveConflict?: CominsTableTransferConflictResolver<TData, TGroup>;
    source: CominsTableTransferEndpoint<TData, TGroup>;
    sourceGroupId: CominsRowId;
    target: CominsTableTransferEndpoint<TData, TGroup>;
    targetGroupId?: CominsRowId;
};
```

## CominsGroupedTableBaseProps (internal)

```ts
type CominsGroupedTableBaseProps<TData, TGroup> = Omit<CominsFlatTableBaseProps<TData>, "hasMoreRows" | "infiniteScroll" | "infiniteScrollThreshold" | "lazyLoad" | "lazyLoadBatchSize" | "lazyLoadMode" | "lazyLoadThreshold" | "loadingMore" | "onLazyLoad" | "onLoadMore" | "pagination"> & {
    hasMoreRows?: never;
    infiniteScroll?: never;
    infiniteScrollThreshold?: never;
    lazyLoad?: never;
    lazyLoadBatchSize?: never;
    lazyLoadMode?: never;
    lazyLoadThreshold?: never;
    loadingMore?: never;
    onLazyLoad?: never;
    onLoadMore?: never;
    pagination?: never;
    rowGrouping: CominsRowGroupingConfig<TData, TGroup>;
    tableTransfer?: CominsTableTransferConfig<TData, TGroup>;
};
```

## CominsGroupedTableProps (internal)

```ts
type CominsGroupedTableProps<TData, TGroup> = CominsGroupedTableBaseProps<TData, TGroup> & {
    columnFiltering?: undefined;
};
```

## CominsHeaderCell (type, comins-table)

```ts
export type CominsHeaderCell<TData> = CominsHeaderColumnCell<TData> | CominsHeaderGroupCell;
```

## CominsHeaderCell (type, comins-table/core)

```ts
export type CominsHeaderCell<TData> = CominsHeaderColumnCell<TData> | CominsHeaderGroupCell;
```

## CominsHeaderColumnCell (type, comins-table)

```ts
export type CominsHeaderColumnCell<TData> = {
    colSpan: 1;
    column: CominsTableRuntimeColumn<TData>;
    columnId: string;
    groupId?: string;
    kind: "column";
    rowSpan: 1 | 2;
};
```

## CominsHeaderColumnCell (type, comins-table/core)

```ts
export type CominsHeaderColumnCell<TData> = {
    colSpan: 1;
    column: CominsTableRuntimeColumn<TData>;
    columnId: string;
    groupId?: string;
    kind: "column";
    rowSpan: 1 | 2;
};
```

## CominsHeaderComponent (type, comins-table)

```ts
export type CominsHeaderComponent<TData, TValue = unknown> = CominsComponentPlacement & CominsHeaderComponentConfig<TData, TValue>;
```

## CominsHeaderComponentConfig (type, comins-table)

```ts
export type CominsHeaderComponentConfig<TData, TValue = unknown> = CominsButtonComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsInputComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsCheckboxComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsRadioComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsSelectComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsToggleComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsProgressComponentConfig<CominsHeaderComponentPayload<TData, TValue>> | CominsMenuComponentConfig<CominsHeaderComponentPayload<TData, TValue>>;
```

## CominsHeaderComponentPayload (type, comins-table)

```ts
export type CominsHeaderComponentPayload<TData, TValue = unknown> = {
    column: CominsComponentColumnPayload<TData, TValue>;
    layout: {
        hidden: boolean;
        width?: number;
    };
    sort: {
        count: number;
        direction: CominsSortDirection | null;
        enabled: boolean;
        priority: number | null;
    };
};
```

## CominsHeaderComponentPayload (type, comins-table/core)

```ts
export type CominsHeaderComponentPayload<TData, TValue = unknown> = {
    column: CominsComponentColumnPayload<TData, TValue>;
    layout: {
        hidden: boolean;
        width?: number;
    };
    sort: {
        count: number;
        direction: CominsSortState["direction"] | null;
        enabled: boolean;
        priority: number | null;
    };
};
```

## CominsHeaderGroupCell (type, comins-table)

```ts
export type CominsHeaderGroupCell = {
    colSpan: number;
    group: CominsTableRuntimeColumnGroup;
    groupId: string;
    kind: "group";
    rowSpan: 1;
};
```

## CominsHeaderGroupCell (type, comins-table/core)

```ts
export type CominsHeaderGroupCell = {
    colSpan: number;
    group: CominsTableRuntimeColumnGroup;
    groupId: string;
    kind: "group";
    rowSpan: 1;
};
```

## CominsInputCommitEvent (type, comins-table)

```ts
export type CominsInputCommitEvent = React.ChangeEvent<HTMLInputElement> | React.FocusEvent<HTMLInputElement> | React.KeyboardEvent<HTMLInputElement>;
```

## CominsInputComponentConfig (type, comins-table)

```ts
export type CominsInputComponentConfig<TPayload> = {
    onChange?: (payload: TPayload & {
        event: CominsInputCommitEvent;
        value: string;
    }) => void;
    onValueChange?: (payload: TPayload & {
        value: string;
    }) => void;
    props?: CominsTableComponentProps<TPayload, React.InputHTMLAttributes<HTMLInputElement>>;
    type: "input";
};
```

## CominsLazyLoadReason (type, comins-table)

```ts
export type CominsLazyLoadReason = "initial" | "scroll" | "refresh";
```

## CominsLazyLoadRequest (type, comins-table)

```ts
export type CominsLazyLoadRequest = {
    limit: number;
    offset: number;
    reason: CominsLazyLoadReason;
    signal: AbortSignal;
};
```

## CominsMenuComponentConfig (type, comins-table)

```ts
export type CominsMenuComponentConfig<TPayload> = {
    items: CominsTableMenuItems<TPayload>;
    onBeforeChange?: (payload: TPayload & {
        event?: Event | React.SyntheticEvent;
        open: boolean;
    }) => boolean | void;
    onOpenChange?: (payload: TPayload & {
        event?: Event | React.SyntheticEvent;
        open: boolean;
    }) => void;
    onSelect?: (payload: TPayload & {
        event: React.MouseEvent<HTMLButtonElement>;
        item: Extract<CominsTableMenuItem, {
            value: CominsComponentPrimitiveValue;
        }>;
        value: CominsComponentPrimitiveValue;
    }) => void;
    props?: CominsTableComponentProps<TPayload, React.ButtonHTMLAttributes<HTMLButtonElement>>;
    type: "menu";
};
```

## CominsNonDraggableRowProps (internal)

```ts
type CominsNonDraggableRowProps<TData> = Omit<CominsTableRowProps<TData>, "draggable"> & {
    draggable?: never;
};
```

## CominsNormalizedColumnFilterRule (type, comins-table/core)

```ts
export type CominsNormalizedColumnFilterRule<TData> = {
    column: CominsTableRuntimeColumn<TData>;
    config: CominsColumnFilterConfig<TData>;
} & ({
    operator: CominsColumnConditionFilterOperator;
    value?: CominsNormalizedFilterValue;
    valueTo?: number;
    values?: never;
    keys?: never;
} | {
    operator: "in";
    values: readonly CominsColumnFilterValue[];
    keys: ReadonlySet<string>;
    value?: never;
    valueTo?: never;
});
```

## CominsNormalizedFilterValue (internal)

```ts
type CominsNormalizedFilterValue = boolean | number | string;
```

## CominsPaginationState (type, comins-table, comins-table/core)

```ts
export type CominsPaginationState = {
    pageIndex: number;
    pageSize: number;
};
```

## CominsPasteRowOptions (type, comins-table, comins-table/clipboard, comins-table/core)

```ts
export type CominsPasteRowOptions<TData> = {
    getNewRowId?: (row: TData) => CominsRowId;
    mode: "append";
} | {
    getPastedRowId?: (row: TData) => CominsRowId;
    mode: "insert-after";
    targetRowId: CominsRowId;
} | {
    mode: "overwrite" | "replace";
    targetRowId: CominsRowId;
};
```

## CominsProgressComponentConfig (type, comins-table)

```ts
export type CominsProgressComponentConfig<TPayload> = {
    props?: CominsTableComponentProps<TPayload, React.HTMLAttributes<HTMLDivElement> & {
        max?: number;
        value?: number;
    }>;
    type: "progress";
};
```

## CominsRadioComponentConfig (type, comins-table)

```ts
export type CominsRadioComponentConfig<TPayload> = {
    onValueChange?: (payload: TPayload & {
        value: string;
    }) => void;
    options: CominsTableOptions<TPayload>;
    props?: CominsTableComponentProps<TPayload, React.HTMLAttributes<HTMLDivElement> & {
        value?: CominsComponentPrimitiveValue;
    }>;
    type: "radio";
};
```

## CominsRowBetweenTablesInput (type, comins-table)

```ts
export type CominsRowBetweenTablesInput<TData, TGroup = never> = {
    resolveConflict?: CominsTableTransferConflictResolver<TData, TGroup>;
    source: CominsTableTransferEndpoint<TData, TGroup>;
    sourceRowId: CominsRowId;
    target: CominsTableTransferEndpoint<TData, TGroup>;
    targetGroupId?: CominsRowId;
    targetRowId?: CominsRowId;
};
```

## CominsRowDetailHeight (type, comins-table)

```ts
export type CominsRowDetailHeight = number | "auto";
```

## CominsRowDetailParams (type, comins-table)

```ts
export type CominsRowDetailParams<TData> = {
    row: CominsEventRow<TData>;
};
```

## CominsRowDetailProps (type, comins-table)

```ts
export type CominsRowDetailProps<TData> = {
    estimatedRowDetailHeight?: number;
    expandedRowIds?: readonly CominsRowId[];
    getRowDetailHeight?: (params: CominsRowDetailParams<TData>) => CominsRowDetailHeight;
    isRowExpandable?: (params: CominsRowDetailParams<TData>) => boolean;
    onChangeExpandedRowIds?: (rowIds: CominsRowId[]) => void;
    rowDetail?: {
        render?: (params: CominsRowDetailParams<TData>) => React.ReactNode;
    };
    /** @deprecated Use rowDetail.render. Retained throughout 0.x; removal target: 1.0.0. */
    renderRowDetail?: (params: CominsRowDetailParams<TData>) => React.ReactNode;
};
```

## CominsRowDragPayload (type, comins-table)

```ts
export type CominsRowDragPayload<TData> = Omit<CominsBeforeRowDragPayload<TData>, "event"> & {
    event: PointerEvent;
    target: CominsRowDragTarget;
};
```

## CominsRowDragReason (type, comins-table)

```ts
export type CominsRowDragReason = "blur" | "drop" | "duplicate-id" | "escape" | "invalid-target" | "pointer-cancel" | "stale-target" | "unchanged";
```

## CominsRowDragResult (type, comins-table)

```ts
export type CominsRowDragResult = "cancelled" | "moved" | "rejected";
```

## CominsRowDragTarget (type, comins-table)

```ts
export type CominsRowDragTarget = {
    tree?: CominsTreeMoveDestination & {
        position: CominsTreeDropPosition;
    };
    dataIndex?: number;
    groupId?: CominsRowId;
    rowId?: CominsRowId;
    tableId?: string;
    valid: boolean;
};
```

## CominsRowEventPayload (type, comins-table)

```ts
export type CominsRowEventPayload<TData, TEvent = React.MouseEvent<HTMLTableRowElement>> = {
    event: TEvent;
    index: number;
    row: CominsEventRow<TData>;
};
```

## CominsRowGroupAggregation (type, comins-table)

```ts
export type CominsRowGroupAggregation = "avg" | "count" | "max" | "min" | "sum";
```

## CominsRowGroupDropPosition (type, comins-table)

```ts
export type CominsRowGroupDropPosition = "after" | "before";
```

## CominsRowGroupDropPosition (internal)

```ts
export type CominsRowGroupDropPosition = "after" | "before";
```

## CominsRowGroupMoveDetails (type, comins-table)

```ts
export type CominsRowGroupMoveDetails = {
    fromIndex: number;
    groupId: CominsRowId;
    reason: "move";
    targetGroupId: CominsRowId;
    toIndex: number;
};
```

## CominsRowGroupMoveOptions (type, comins-table, comins-table/core)

```ts
export type CominsRowGroupMoveOptions<TData> = {
    getRowGroupId: (row: TData, dataIndex: number) => CominsRowId;
    setRowGroupId?: (params: {
        fromGroupId: CominsRowId;
        row: TData;
        rowId: CominsRowId;
        toGroupId: CominsRowId;
    }) => TData;
    sourceRowId: CominsRowId;
    targetGroupId: CominsRowId;
    targetRowId?: CominsRowId;
};
```

## CominsRowGroupProps (type, comins-table)

```ts
export type CominsRowGroupProps = {
    className?: string;
    style?: React.CSSProperties;
};
```

## CominsRowGroupRenderParams (type, comins-table)

```ts
export type CominsRowGroupRenderParams<TData, TGroup> = {
    aggregateValues: Readonly<Record<string, number | null>>;
    expanded: boolean;
    group: TGroup;
    groupId: CominsRowId;
    groupIndex: number;
    isEmpty: boolean;
    rowCount: number;
};
```

## CominsRowGroupingConfig (type, comins-table)

```ts
export type CominsRowGroupingConfig<TData, TGroup = unknown> = {
    aggregations?: Readonly<Partial<Record<string, CominsRowGroupAggregation>>>;
    expandedGroupIds?: readonly CominsRowId[];
    getGroupId: (group: TGroup) => CominsRowId;
    label?: {
        render?: (group: TGroup) => React.ReactNode;
    };
    /** @deprecated Use label.render. Retained throughout 0.x; removal target: 1.0.0. */
    getGroupLabel?: (group: TGroup) => React.ReactNode;
    getGroupRowProps?: (params: CominsRowGroupRenderParams<TData, TGroup>) => CominsRowGroupProps | undefined;
    getRowGroupId: (row: TData, dataIndex: number) => CominsRowId;
    groupDraggable?: boolean;
    groups: readonly TGroup[];
    onChangeExpandedGroupIds?: (groupIds: CominsRowId[]) => void;
    onChangeGroups?: (groups: TGroup[], details: CominsRowGroupMoveDetails) => void;
    content?: {
        render?: (params: CominsRowGroupRenderParams<TData, TGroup>) => React.ReactNode;
    };
    /** @deprecated Use content.render. Retained throughout 0.x; removal target: 1.0.0. */
    renderGroupContent?: (params: CominsRowGroupRenderParams<TData, TGroup>) => React.ReactNode;
    setRowGroupId?: (params: CominsSetRowGroupIdParams<TData>) => TData;
};
```

## CominsRowGroupingSourceRow (type, comins-table)

```ts
export type CominsRowGroupingSourceRow<TData> = {
    data: TData;
    dataIndex: number;
    id: CominsRowId;
};
```

## CominsRowHeight (type, comins-table)

```ts
export type CominsRowHeight = number | "auto";
```

## CominsRowHeightParams (type, comins-table)

```ts
export type CominsRowHeightParams<TData> = {
    row: CominsEventRow<TData>;
};
```

## CominsRowId (type, comins-table, comins-table/core)

```ts
export type CominsRowId = string | number;
```

## CominsRowKeyboardEventPayload (type, comins-table)

```ts
export type CominsRowKeyboardEventPayload<TData> = CominsRowEventPayload<TData, React.KeyboardEvent<HTMLTableRowElement>>;
```

## CominsRowPropValue (internal)

```ts
type CominsRowPropValue<TData, TValue> = TValue | ((row: TData, index: number) => TValue);
```

## CominsRowSelectionOptions (type, comins-table, comins-table/core, comins-table/selection)

```ts
export type CominsRowSelectionOptions = {
    multi?: boolean;
    toggle?: boolean;
};
```

## CominsRowUpdate (type, comins-table, comins-table/core)

```ts
export type CominsRowUpdate<TData> = {
    id: CominsRowId;
    patch: Partial<TData> | ((row: TData) => TData);
};
```

## CominsSelectComponentConfig (type, comins-table)

```ts
export type CominsSelectComponentConfig<TPayload> = {
    onValueChange?: (payload: TPayload & {
        value: string;
    }) => void;
    options: CominsTableOptions<TPayload>;
    props?: CominsTableComponentProps<TPayload, React.SelectHTMLAttributes<HTMLSelectElement>>;
    type: "select";
};
```

## CominsSelectedCell (type, comins-table)

```ts
export type CominsSelectedCell = CominsCellAddress & {
    value: unknown;
};
```

## CominsSelectionCopy (type, comins-table)

```ts
export type CominsSelectionCopy = {
    target: "cells" | "rows";
    text: string;
    data: CominsCopiedCellRange;
};
```

## CominsSelectionState (type, comins-table, comins-table/core, comins-table/selection)

```ts
export type CominsSelectionState = {
    cell: CominsCellAddress | null;
    cells?: CominsCellAddress[];
    range: CominsCellRange | null;
    rowIds: CominsRowId[];
};
```

## CominsSetRowGroupIdParams (type, comins-table)

```ts
export type CominsSetRowGroupIdParams<TData> = {
    fromGroupId: CominsRowId;
    row: TData;
    rowId: CominsRowId;
    toGroupId: CominsRowId;
};
```

## CominsSortDirection (type, comins-table, comins-table/core)

```ts
export type CominsSortDirection = "asc" | "desc";
```

## CominsSortModel (type, comins-table, comins-table/core)

```ts
export type CominsSortModel = readonly CominsSortState[];
```

## CominsSortState (type, comins-table, comins-table/core)

```ts
export type CominsSortState = {
    columnId: string;
    direction: CominsSortDirection;
};
```

## CominsSummaryAggregator (type, comins-table)

```ts
export type CominsSummaryAggregator<TData> = (input: {
    column: CominsTableRuntimeColumn<TData>;
    rows: readonly TData[];
    values: readonly unknown[];
}) => React.ReactNode;
```

## CominsSummaryBuiltin (type, comins-table)

```ts
export type CominsSummaryBuiltin = "avg" | "count" | "max" | "min" | "sum";
```

## CominsSummaryColumn (type, comins-table)

```ts
export type CominsSummaryColumn<TData> = CominsSummaryBuiltin | CominsSummaryAggregator<TData> | CominsSummaryColumnConfig<TData>;
```

## CominsSummaryColumnConfig (type, comins-table)

```ts
export type CominsSummaryColumnConfig<TData> = {
    aggregate: CominsSummaryBuiltin | CominsSummaryAggregator<TData>;
    className?: string;
    colSpan?: number;
    format?: (payload: CominsSummaryFormatPayload<TData>) => React.ReactNode;
    /** Render after aggregate/format; undefined keeps formattedValue, null hides content. */
    render?: (payload: CominsSummaryRenderPayload<TData>) => React.ReactNode;
    style?: React.CSSProperties;
};
```

## CominsSummaryFormatPayload (type, comins-table)

```ts
export type CominsSummaryFormatPayload<TData> = {
    column: CominsTableRuntimeColumn<TData>;
    rows: readonly TData[];
    value: React.ReactNode;
    values: readonly unknown[];
};
```

## CominsSummaryRenderPayload (type, comins-table)

```ts
export type CominsSummaryRenderPayload<TData> = CominsSummaryFormatPayload<TData> & {
    formattedValue: React.ReactNode;
};
```

## CominsTable (comins-table)

```ts
export declare const CominsTable: <TData, TGroup = unknown>(props: (CominsTableProps<TData, TGroup> | CominsTreeTableProps<TData> | CominsViewportTableProps<TData>) & React.RefAttributes<CominsTableRef<TData>>) => React.ReactElement | null;
```

## CominsTableCellConfig (type, comins-table)

```ts
export type CominsTableCellConfig<TData, TValue = unknown> = {
    parseClipboard?: (params: CominsCellComponentPayload<TData, TValue> & {
        text: string;
    }) => TValue;
    /** Validate a typed Fill candidate; false or a thrown error cancels the whole Fill. */
    validateFill?: (params: Omit<CominsCellComponentPayload<TData, TValue>, "value"> & {
        value: unknown;
    }) => boolean | void;
    components?: Array<CominsCellComponent<TData, TValue>>;
    format?: (params: CominsCellComponentPayload<TData, TValue>) => React.ReactNode;
    props?: CominsColumnProps<TData, TValue> | ((params: CominsCellComponentPayload<TData, TValue>) => CominsColumnProps<TData, TValue>);
    /** Return undefined for built-in content, or null to hide content. */
    render?: (params: CominsCellComponentPayload<TData, TValue>) => React.ReactNode;
    /** @deprecated Use cell.render. Retained throughout 0.x; removal target: 1.0.0. */
    renderer?: (params: CominsCellComponentPayload<TData, TValue>) => React.ReactNode;
    tooltip?: string | ((params: CominsCellComponentPayload<TData, TValue>) => React.ReactNode) | {
        /** Informational content shown on hover/focus. Interactive popovers are not supported. */
        render?: (params: CominsCellComponentPayload<TData, TValue>) => React.ReactNode;
    };
};
```

## CominsTableColumn (type, comins-table)

```ts
export type CominsTableColumn<TData, TValue = unknown> = {
    cell?: CominsTableCellConfig<TData, TValue>;
    field: string;
    filter?: CominsColumnFilterConfig<TData, TValue>;
    header?: CominsTableHeaderConfig<TData, TValue>;
    hidden?: boolean;
    id?: string;
    label: React.ReactNode;
    lockPosition?: boolean;
    maxWidth?: number;
    minWidth?: number;
    pinned?: CominsColumnPinned;
    sort?: boolean | ((left: TValue, right: TValue, leftRow: TData, rightRow: TData) => number);
    width?: number;
};
```

## CominsTableColumn (type, comins-table/core)

```ts
export type CominsTableColumn<TData, TValue = unknown> = {
    cell?: CoreCellDataConfig<TData, TValue>;
    field: string;
    filter?: CominsColumnFilterConfig<TData, TValue>;
    hidden?: boolean;
    id?: string;
    label: string;
    lockPosition?: boolean;
    maxWidth?: number;
    minWidth?: number;
    pinned?: CominsColumnPinned;
    sort?: boolean | ((left: TValue, right: TValue, leftRow: TData, rightRow: TData) => number);
    width?: number;
};
```

## CominsTableColumnGroup (type, comins-table)

```ts
export type CominsTableColumnGroup = {
    children: string[];
    hidden?: boolean;
    id: string;
    label: React.ReactNode;
    lockPosition?: boolean;
    pinned?: CominsColumnPinned;
};
```

## CominsTableColumnGroup (type, comins-table/core)

```ts
export type CominsTableColumnGroup = {
    children: string[];
    hidden?: boolean;
    id: string;
    label: string;
    lockPosition?: boolean;
    pinned?: CominsColumnPinned;
};
```

## CominsTableComponentOption (type, comins-table)

```ts
export type CominsTableComponentOption = {
    disabled?: boolean;
    label: React.ReactNode;
    value: CominsComponentPrimitiveValue;
};
```

## CominsTableComponentProps (type, comins-table)

```ts
export type CominsTableComponentProps<TPayload, TProps> = TProps | ((payload: TPayload) => TProps);
```

## CominsTableDensity (type, comins-table, comins-table/core)

```ts
export type CominsTableDensity = "comfortable" | "compact" | "spacious";
```

## CominsTableGroupTransferDetails (type, comins-table)

```ts
export type CominsTableGroupTransferDetails<TData, TGroup> = {
    conflicts: readonly CominsTableTransferResolvedConflict<TData, TGroup>[];
    kind: "group";
    position: CominsTableTransferDropPosition;
    sourceGroupId: CominsRowId;
    targetGroupId?: CominsRowId;
};
```

## CominsTableHeaderConfig (type, comins-table)

```ts
export type CominsTableHeaderConfig<TData, TValue = unknown> = {
    components?: Array<CominsHeaderComponent<TData, TValue>>;
    props?: React.ThHTMLAttributes<HTMLTableCellElement>;
    /** Return undefined for built-in content, or null to hide content. */
    render?: (params: CominsHeaderComponentPayload<TData, TValue>) => React.ReactNode;
    /** @deprecated Use header.render. Retained throughout 0.x; removal target: 1.0.0. */
    renderer?: (params: CominsHeaderComponentPayload<TData, TValue>) => React.ReactNode;
};
```

## CominsTableMenuItem (type, comins-table)

```ts
export type CominsTableMenuItem = {
    disabled?: boolean;
    label: React.ReactNode;
    type?: "item";
    value: CominsComponentPrimitiveValue;
} | {
    label: React.ReactNode;
    type: "label";
} | {
    type: "divider";
};
```

## CominsTableMenuItems (type, comins-table)

```ts
export type CominsTableMenuItems<TPayload> = CominsTableMenuItem[] | ((payload: TPayload) => CominsTableMenuItem[]);
```

## CominsTableOptions (type, comins-table)

```ts
export type CominsTableOptions<TPayload> = CominsTableComponentOption[] | ((payload: TPayload) => CominsTableComponentOption[]);
```

## CominsTableProps (type, comins-table)

```ts
export type CominsTableProps<TData, TGroup = unknown> = (CominsFilteredGroupedTableProps<TData, TGroup> | CominsFilteredTableProps<TData> | CominsGroupedTableProps<TData, TGroup> | CominsUngroupedTableProps<TData>) & CominsRowDetailProps<TData>;
```

## CominsTableRef (type, comins-table)

```ts
export type CominsTableRef<TData = unknown> = {
    copySelection: (target?: CominsCopyTarget) => Promise<string | null>;
    fillSelection: (direction: "down" | "right") => boolean;
    getSelectedRows: () => TData[];
    getSelectedCells: () => CominsSelectedCell[];
    getSelection: () => CominsSelectionState;
    clearSort: () => void;
    expand: (nodeIds?: readonly CominsRowId[]) => void;
    expandGroups: (groupIds?: readonly CominsRowId[]) => void;
    fold: (nodeIds?: readonly CominsRowId[]) => void;
    foldGroups: (groupIds?: readonly CominsRowId[]) => void;
    getColumnLayout: () => CominsColumnLayout;
    getSortModel: () => CominsSortModel;
    getSortState: () => CominsSortState | null;
    setColumnLayout: (layout: CominsColumnLayout) => void;
    setMoveTargetRow: (targetIdx: number, sourceIdx: number) => void;
    setSelectedRow: (index: number) => void;
    setSelectedRows: (indexes: number[]) => void;
    setSortModel: (sortModel: CominsSortModel) => void;
    setSortState: (sort: CominsSortState | null) => void;
};
```

## CominsTableRowProps (type, comins-table)

```ts
export type CominsTableRowProps<TData> = {
    className?: CominsRowPropValue<TData, CominsClassValue>;
    disabled?: CominsRowPropValue<TData, boolean | undefined>;
    /** Row dragging is opt-in. False or undefined hides the drag handle. */
    draggable?: CominsRowPropValue<TData, boolean | undefined>;
    style?: CominsRowPropValue<TData, React.CSSProperties | undefined>;
};
```

## CominsTableRowTransferDetails (type, comins-table)

```ts
export type CominsTableRowTransferDetails<TData, TGroup> = {
    conflicts: readonly CominsTableTransferResolvedConflict<TData, TGroup>[];
    kind: "row";
    sourceRowId: CominsRowId;
    targetGroupId?: CominsRowId;
    targetRowId?: CominsRowId;
};
```

## CominsTableRuntimeColumn (type, comins-table)

```ts
export type CominsTableRuntimeColumn<TData, TValue = unknown> = Omit<CominsTableColumn<TData, TValue>, "id"> & {
    id: string;
};
```

## CominsTableRuntimeColumn (type, comins-table/core)

```ts
export type CominsTableRuntimeColumn<TData, TValue = unknown> = Omit<CominsTableColumn<TData, TValue>, "id"> & {
    id: string;
};
```

## CominsTableRuntimeColumnGroup (type, comins-table)

```ts
export type CominsTableRuntimeColumnGroup = Omit<CominsTableColumnGroup, "children"> & {
    children: string[];
};
```

## CominsTableRuntimeColumnGroup (type, comins-table/core)

```ts
export type CominsTableRuntimeColumnGroup = CominsTableColumnGroup;
```

## CominsTableState (type, comins-table)

```ts
export type CominsTableState<TData> = {
    columnOrder: string[];
    columnGroups: CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, CominsColumnGroupRuntimeState>;
    columns: Array<CominsTableRuntimeColumn<TData>>;
    columnState: Record<string, CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    selection: CominsSelectionState;
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    theme: CominsTableTheme;
};
```

## CominsTableState (type, comins-table/core)

```ts
export type CominsTableState<TData> = {
    columnOrder: string[];
    columnGroups: CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData>[];
    columnState: Record<string, CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    selection: CominsSelectionState;
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
};
```

## CominsTableStateInput (type, comins-table)

```ts
export type CominsTableStateInput<TData> = {
    columnLayout?: Partial<CominsColumnLayout>;
    columnGroups?: ReadonlyArray<CominsTableColumnGroup>;
    columns: ReadonlyArray<CominsTableColumn<TData>>;
    getRowId?: (row: TData, index: number) => CominsRowId;
    pagination?: Partial<CominsPaginationState>;
    rows: readonly TData[];
    showHeader?: boolean;
    sort?: CominsSortState | null;
    sortModel?: CominsSortModel;
    theme?: CominsTableTheme;
};
```

## CominsTableStateInput (type, comins-table/core)

```ts
export type CominsTableStateInput<TData> = {
    columnLayout?: Partial<CominsColumnLayout>;
    columnGroups?: readonly CominsTableColumnGroup[];
    columns: readonly CominsTableColumn<TData>[];
    getRowId?: (row: TData, index: number) => CominsRowId;
    pagination?: Partial<CominsPaginationState>;
    rows: readonly TData[];
    showHeader?: boolean;
    sort?: CominsSortState | null;
    sortModel?: CominsSortModel;
};
```

## CominsTableSummaryConfig (type, comins-table)

```ts
export type CominsTableSummaryConfig<TData> = {
    className?: string;
    columns: Partial<Record<string, CominsSummaryColumn<TData>>>;
    label?: React.ReactNode;
    style?: React.CSSProperties;
};
```

## CominsTableTheme (type, comins-table)

```ts
export type CominsTableTheme = {
    className?: string;
    density?: CominsTableDensity;
    style?: React.CSSProperties;
};
```

## CominsTableTransferConfig (type, comins-table)

```ts
export type CominsTableTransferConfig<TData, TGroup = never> = {
    canTransfer?: (intent: CominsTableTransferIntent<TData, TGroup>) => boolean;
    coordinator: CominsTableTransferCoordinator<TData, TGroup>;
    rejectionFeedback?: false | CominsTableTransferRejectionFeedback<TData, TGroup>;
    resolveConflict?: CominsTableTransferConflictResolver<TData, TGroup>;
    scope: string;
    tableId: string;
};
```

## CominsTableTransferConflict (type, comins-table)

```ts
export type CominsTableTransferConflict<TData, TGroup> = {
    kind: "row";
    rowId: CominsRowId;
    source: CominsTableTransferRowEndpoint<TData>;
    target: CominsTableTransferRowEndpoint<TData>;
} | {
    groupId: CominsRowId;
    kind: "group";
    source: CominsTableTransferGroupEndpoint<TData, TGroup>;
    target: CominsTableTransferGroupEndpoint<TData, TGroup>;
};
```

## CominsTableTransferConflictPolicy (type, comins-table)

```ts
export type CominsTableTransferConflictPolicy = "overwrite" | "reject";
```

## CominsTableTransferConflictResolver (type, comins-table)

```ts
export type CominsTableTransferConflictResolver<TData, TGroup> = (conflict: CominsTableTransferConflict<TData, TGroup>) => CominsTableTransferConflictPolicy | undefined;
```

## CominsTableTransferCoordinator (type, comins-table)

```ts
export type CominsTableTransferCoordinator<TData, TGroup = never> = {
    readonly [cominsTableTransferCoordinatorBrand]: (data: TData, group: TGroup) => [TData, TGroup];
};
```

## CominsTableTransferCoordinatorOptions (type, comins-table)

```ts
export type CominsTableTransferCoordinatorOptions<TData, TGroup = never> = {
    onTransfer: (result: CominsTableTransferResult<TData, TGroup>) => void;
    onTransferRejected?: (rejection: CominsTableTransferRejection<TData, TGroup>) => void;
};
```

## CominsTableTransferDetails (type, comins-table)

```ts
export type CominsTableTransferDetails<TData, TGroup> = CominsTableGroupTransferDetails<TData, TGroup> | CominsTableRowTransferDetails<TData, TGroup>;
```

## CominsTableTransferDropPosition (type, comins-table)

```ts
export type CominsTableTransferDropPosition = "after" | "append" | "before";
```

## CominsTableTransferEndpoint (type, comins-table)

```ts
export type CominsTableTransferEndpoint<TData, TGroup = never> = {
    data: readonly TData[];
    getGroupId?: (group: TGroup) => CominsRowId;
    getRowGroupId?: (row: TData, dataIndex: number) => CominsRowId;
    getRowId: (row: TData, dataIndex: number) => CominsRowId;
    groups?: readonly TGroup[];
    setRowGroupId?: (params: {
        fromGroupId: CominsRowId;
        row: TData;
        rowId: CominsRowId;
        toGroupId: CominsRowId;
    }) => TData;
    tableId: string;
};
```

## CominsTableTransferGroupEndpoint (type, comins-table)

```ts
export type CominsTableTransferGroupEndpoint<TData, TGroup> = {
    group: TGroup;
    groupId: CominsRowId;
    groupIndex: number;
    rows: readonly CominsTableTransferRowEndpoint<TData>[];
    tableId: string;
};
```

## CominsTableTransferIntent (type, comins-table)

```ts
export type CominsTableTransferIntent<TData, TGroup> = {
    kind: "row";
    row: TData;
    sourceRowId: CominsRowId;
    sourceTableId: string;
    targetGroupId?: CominsRowId;
    targetRowId?: CominsRowId;
    targetTableId: string;
} | {
    group: TGroup;
    kind: "group";
    rows: readonly TData[];
    sourceGroupId: CominsRowId;
    sourceTableId: string;
    targetGroupId?: CominsRowId;
    targetTableId: string;
};
```

## CominsTableTransferNextEndpoint (internal)

```ts
type CominsTableTransferNextEndpoint<TData, TGroup> = {
    data: TData[];
    groups?: TGroup[];
    tableId: string;
};
```

## CominsTableTransferRejection (type, comins-table)

```ts
export type CominsTableTransferRejection<TData, TGroup = never> = {
    conflict: CominsTableTransferConflict<TData, TGroup>;
    kind: "group" | "row";
    reason: "duplicate-id";
    sourceTableId: string;
    targetTableId: string;
};
```

## CominsTableTransferRejectionFeedback (type, comins-table)

```ts
export type CominsTableTransferRejectionFeedback<TData, TGroup = never> = {
    duration?: number;
    tooltip?: {
        render?: (rejection: CominsTableTransferRejection<TData, TGroup>) => React.ReactNode;
    };
    /** @deprecated Use tooltip.render. Retained throughout 0.x; removal target: 1.0.0. */
    renderTooltip?: (rejection: CominsTableTransferRejection<TData, TGroup>) => React.ReactNode;
};
```

## CominsTableTransferResolvedConflict (type, comins-table)

```ts
export type CominsTableTransferResolvedConflict<TData, TGroup> = {
    conflict: CominsTableTransferConflict<TData, TGroup>;
    policy: CominsTableTransferConflictPolicy;
};
```

## CominsTableTransferResult (type, comins-table)

```ts
export type CominsTableTransferResult<TData, TGroup = never> = {
    details: CominsTableTransferDetails<TData, TGroup>;
    kind: "group" | "row";
    source: CominsTableTransferNextEndpoint<TData, TGroup>;
    target: CominsTableTransferNextEndpoint<TData, TGroup>;
};
```

## CominsTableTransferRowEndpoint (type, comins-table)

```ts
export type CominsTableTransferRowEndpoint<TData> = {
    dataIndex: number;
    row: TData;
    rowId: CominsRowId;
    tableId: string;
};
```

## CominsToggleComponentConfig (type, comins-table)

```ts
export type CominsToggleComponentConfig<TPayload> = {
    onCheckedChange?: (payload: TPayload & {
        checked: boolean;
    }) => void;
    props?: CominsTableComponentProps<TPayload, React.ButtonHTMLAttributes<HTMLButtonElement> & {
        checked?: boolean;
    }>;
    type: "toggle";
};
```

## CominsTransferableUngroupedTableProps (internal)

```ts
type CominsTransferableUngroupedTableProps<TData> = Omit<CominsFlatTableBaseProps<TData>, "hasMoreRows" | "infiniteScroll" | "infiniteScrollThreshold" | "lazyLoad" | "lazyLoadBatchSize" | "lazyLoadMode" | "lazyLoadThreshold" | "loadingMore" | "onLazyLoad" | "onLoadMore"> & {
    columnFiltering?: undefined;
    hasMoreRows?: never;
    infiniteScroll?: never;
    infiniteScrollThreshold?: never;
    lazyLoad?: never;
    lazyLoadBatchSize?: never;
    lazyLoadMode?: never;
    lazyLoadThreshold?: never;
    loadingMore?: never;
    onLazyLoad?: never;
    onLoadMore?: never;
    rowGrouping?: undefined;
    tableTransfer: CominsTableTransferConfig<TData>;
};
```

## CominsTreeDropContext (type, comins-table)

```ts
export type CominsTreeDropContext<TItem> = {
    source: CominsVisibleTreeRow<TItem>;
    target: CominsVisibleTreeRow<TItem>;
    destination: CominsTreeMoveDestination;
    position: CominsTreeDropPosition;
};
```

## CominsTreeDropPosition (type, comins-table)

```ts
export type CominsTreeDropPosition = "before" | "after" | "inside";
```

## CominsTreeExpansionOptions (type, comins-table)

```ts
export type CominsTreeExpansionOptions = {
    defaultExpandAll?: boolean;
};
```

## CominsTreeMoveDestination (type, comins-table)

```ts
export type CominsTreeMoveDestination = {
    parentId: CominsRowId | null;
    beforeRowId: CominsRowId | null;
};
```

## CominsTreeNode (type, comins-table)

```ts
export type CominsTreeNode<TItem> = {
    children?: readonly CominsTreeNode<TItem>[];
    expand?: boolean;
    item: TItem;
};
```

## CominsTreeRowDragConfig (type, comins-table)

```ts
export type CominsTreeRowDragConfig<TItem> = {
    allowReparent?: boolean;
    canDrop?: (context: CominsTreeDropContext<TItem>) => boolean;
};
```

## CominsTreeRowDragPayload (type, comins-table)

```ts
export type CominsTreeRowDragPayload<T> = {
    event: PointerEvent | KeyboardEvent;
    row: CominsEventRow<T>;
    target: CominsRowDragTarget;
};
```

## CominsTreeSlotParams (type, comins-table)

```ts
export type CominsTreeSlotParams<TData> = CominsVisibleTreeRow<TData> & {
    defaultContent: React.ReactNode;
};
```

## CominsTreeSlots (type, comins-table)

```ts
export type CominsTreeSlots<TData> = {
    /** Prefer { render }. Direct callbacks remain in 0.x; removal target: 1.0.0. */
    leading?: ((params: CominsTreeSlotParams<TData>) => React.ReactNode) | {
        render?: (params: CominsTreeSlotParams<TData>) => React.ReactNode;
    };
    /** Prefer { render }. Direct callbacks remain in 0.x; removal target: 1.0.0. */
    content?: ((params: CominsTreeSlotParams<TData>) => React.ReactNode) | {
        render?: (params: CominsTreeSlotParams<TData>) => React.ReactNode;
    };
    /** Prefer { render }. Direct callbacks remain in 0.x; removal target: 1.0.0. */
    trailing?: ((params: CominsTreeSlotParams<TData>) => React.ReactNode) | {
        render?: (params: CominsTreeSlotParams<TData>) => React.ReactNode;
    };
};
```

## CominsTreeTableProps (type, comins-table)

```ts
export type CominsTreeTableProps<TData> = Omit<CominsFlatTableBaseProps<TData>, "data" | "columnFiltering" | "getRowId" | "hasMoreRows" | "infiniteScroll" | "infiniteScrollThreshold" | "lazyLoad" | "lazyLoadBatchSize" | "lazyLoadMode" | "lazyLoadThreshold" | "loadingMore" | "onChangeData" | "onLazyLoad" | "onLoadMore" | "onAfterDragRow" | "onBeforeRowDrag" | "onRowDrag" | "pagination" | "rowProps" | "rowGrouping" | "tableTransfer" | "estimatedRowDetailHeight" | "expandedRowIds" | "getRowDetailHeight" | "isRowExpandable" | "onChangeExpandedRowIds" | "renderRowDetail" | "rowDetail" | "tree" | "treeSlots"> & {
    data: readonly CominsTreeNode<TData>[];
    columnFiltering?: never;
    defaultExpandAll?: boolean;
    getRowId: (item: TData, index: number) => CominsRowId;
    hasMoreRows?: never;
    infiniteScroll?: never;
    infiniteScrollThreshold?: never;
    lazyLoad?: never;
    lazyLoadBatchSize?: never;
    lazyLoadMode?: never;
    lazyLoadThreshold?: never;
    loadingMore?: never;
    onChangeData?: (data: CominsTreeNode<TData>[]) => void;
    onLazyLoad?: never;
    onLoadMore?: never;
    onAfterDragRow?: (payload: CominsAfterTreeRowDragPayload<TData>) => void;
    onBeforeRowDrag?: (payload: CominsBeforeTreeRowDragPayload<TData>) => boolean | void;
    onRowDrag?: (payload: CominsTreeRowDragPayload<TData>) => void;
    pagination?: never;
    rowProps?: CominsTableRowProps<TData>;
    treeRowDrag?: CominsTreeRowDragConfig<TData>;
    treeSlots?: CominsTreeSlots<TData>;
    estimatedRowDetailHeight?: never;
    expandedRowIds?: never;
    getRowDetailHeight?: never;
    isRowExpandable?: never;
    onChangeExpandedRowIds?: never;
    renderRowDetail?: never;
    rowDetail?: never;
    rowGrouping?: never;
    tableTransfer?: never;
    tree: true;
};
```

## CominsUngroupedTableProps (internal)

```ts
type CominsUngroupedTableProps<TData> = CominsTransferableUngroupedTableProps<TData> | CominsUngroupedTableWithoutTransferProps<TData>;
```

## CominsUngroupedTableWithoutTransferProps (internal)

```ts
type CominsUngroupedTableWithoutTransferProps<TData> = CominsFlatTableBaseProps<TData> & {
    columnFiltering?: undefined;
    rowGrouping?: undefined;
    tableTransfer?: undefined;
};
```

## CominsValueFilterActions (type, comins-table)

```ts
export type CominsValueFilterActions = {
    setQuery: (query: string) => void;
    setOptionSelected: (id: string, checked: boolean) => void;
    setVisibleSelected: (checked: boolean) => void;
    clear: () => void;
    close: () => void;
};
```

## CominsValueFilterOptionRenderParams (type, comins-table)

```ts
export type CominsValueFilterOptionRenderParams<TData> = {
    column: CominsTableRuntimeColumn<TData>;
    option: CominsColumnFilterOption;
    query: string;
    readOnly: boolean;
};
```

## CominsValueFilterPanelRenderParams (type, comins-table)

```ts
export type CominsValueFilterPanelRenderParams<TData> = CominsColumnFilterOptionsResult & {
    column: CominsTableRuntimeColumn<TData>;
    query: string;
    readOnly: boolean;
    actions: CominsValueFilterActions;
    getSearchInputProps: (options?: CominsFilterNativeOptions<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>) => CominsFilterBinding<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>;
    getOptionProps: {
        (option: CominsColumnFilterOption, options?: CominsFilterNativeOptions<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>): CominsFilterBinding<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>;
        <TElement extends HTMLElement = HTMLElement>(option: CominsColumnFilterOption, options: CominsFilterCustomOptions<TElement>): CominsFilterBinding<TElement, React.HTMLAttributes<TElement>>;
    };
    getOptionContainerProps: (option: CominsColumnFilterOption, options?: {
        props?: React.HTMLAttributes<HTMLElement>;
    }) => React.HTMLAttributes<HTMLElement>;
    getSelectAllProps: CominsFilterCheckboxGetter;
    getClearProps: (options?: CominsFilterNativeOptions<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>) => CominsFilterBinding<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>;
    getCloseProps: CominsValueFilterPanelRenderParams<TData>["getClearProps"];
    renderOption: (option: CominsColumnFilterOption) => React.ReactNode;
};
```

## CominsValueFilterPart (type, comins-table)

```ts
export type CominsValueFilterPart<TParams> = {
    /** undefined selects built-in content; null/false/empty string clears this render region. */
    render?: (params: TParams) => React.ReactNode;
    props?: {
        className?: string;
        style?: React.CSSProperties;
    } | ((params: TParams) => {
        className?: string;
        style?: React.CSSProperties;
    });
};
```

## CominsValueFilterTriggerRenderParams (type, comins-table)

```ts
export type CominsValueFilterTriggerRenderParams<TData> = {
    column: CominsTableRuntimeColumn<TData>;
    columnLabel: string;
    open: boolean;
    active: boolean;
    readOnly: boolean;
    canOpen: boolean;
    selection?: CominsColumnFilterOptionsResult;
    getTriggerProps: CominsFilterButtonGetter;
};
```

## CominsViewportBlock (type, comins-table)

```ts
export type CominsViewportBlock<T> = {
    startIndex: number;
    rows: readonly T[];
    version: number;
    touched: number;
};
```

## CominsViewportData (type, comins-table)

```ts
export type CominsViewportData<T> = {
    revision: CominsViewportRevision;
    rowCount: number;
    blockSize: number;
    cacheSize: number;
    blocks: readonly CominsViewportBlock<T>[];
    requests: readonly CominsViewportRequestState[];
    retainRange: CominsViewportRange;
    version: number;
    clock: number;
    changes: readonly CominsViewportPatch<T>[];
};
```

## CominsViewportDataEvent (type, comins-table)

```ts
export type CominsViewportDataEvent<T> = BrowserViewportDataEvent<T>;
```

## CominsViewportDataEvent (internal)

```ts
export type CominsViewportDataEvent<T> = {
    type: "request";
    request: CoreViewportRequest;
} | {
    type: "cancel";
    request: CoreViewportRequest;
} | {
    type: "error";
    request: CoreViewportRequest;
} | {
    type: "success";
    request: CoreViewportRequest;
    rows: readonly T[];
} | {
    type: "retain";
    range: CominsViewportRange;
} | {
    type: "patch";
    changes: readonly CominsViewportPatch<T>[];
} | {
    type: "reset";
    options: CominsViewportDataOptions;
};
```

## CominsViewportDataOptions (type, comins-table)

```ts
export type CominsViewportDataOptions = {
    revision: CominsViewportRevision;
    rowCount: number;
    blockSize?: number;
    cacheSize?: number;
};
```

## CominsViewportDatasource (type, comins-table)

```ts
export type CominsViewportDatasource = {
    revision: CominsViewportRevision;
    maxConcurrentRequests?: number;
    heightCacheSize?: number;
};
```

## CominsViewportOptions (type, comins-table)

```ts
export type CominsViewportOptions<T> = {
    rowCount: number;
    queryKey: CominsViewportRevision;
    getRows: (request: CominsViewportRequest) => readonly T[] | Promise<readonly T[]>;
    blockSize?: number;
    cacheSize?: number;
    maxConcurrentRequests?: number;
    heightCacheSize?: number;
    onEdit?: (changes: readonly CominsViewportPatch<T>[]) => void;
};
```

## CominsViewportPatch (type, comins-table)

```ts
export type CominsViewportPatch<T> = {
    index: number;
    row: T;
};
```

## CominsViewportRange (type, comins-table)

```ts
export type CominsViewportRange = {
    startIndex: number;
    endIndex: number;
};
```

## CominsViewportRequest (type, comins-table)

```ts
export type CominsViewportRequest = CoreViewportRequest & {
    signal: AbortSignal;
};
```

## CominsViewportRequestState (type, comins-table)

```ts
export type CominsViewportRequestState = CominsViewportRange & {
    requestId: string;
    status: "loading" | "error";
    version: number;
};
```

## CominsViewportRevision (type, comins-table)

```ts
export type CominsViewportRevision = string | number;
```

## CominsViewportTableProps (type, comins-table)

```ts
export type CominsViewportTableProps<TData> = Omit<CominsFlatTableBaseProps<TData>, "data" | "getRowId" | "onChangeData" | "viewportDatasource" | "virtualized" | "pagination" | "lazyLoad" | "infiniteScroll" | "hasMoreRows" | "loadingMore" | "onLazyLoad" | "onLoadMore" | "summary" | "onBeforeRowDrag" | "onRowDrag" | "onAfterDragRow"> & {
    data: CominsViewportData<TData>;
    viewportDatasource: CominsViewportDatasource;
    getRowId: (row: TData, index: number) => CominsRowId;
    onViewportRequest: (request: CominsViewportRequest) => void | Promise<void>;
    onChangeData?: (data: CominsViewportData<TData>) => void;
    virtualized?: true;
    pagination?: never;
    lazyLoad?: never;
    infiniteScroll?: never;
    hasMoreRows?: never;
    loadingMore?: never;
    onLazyLoad?: never;
    onLoadMore?: never;
    summary?: never;
    rowGrouping?: never;
    columnFiltering?: never;
    tableTransfer?: never;
    renderRowDetail?: never;
    rowDetail?: never;
};
```

## CominsVirtualListComponentConfig (type, comins-table)

```ts
export type CominsVirtualListComponentConfig<TPayload> = {
    items: CominsVirtualListItems<TPayload>;
    onClickItem?: (payload: TPayload & {
        event: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLButtonElement>;
        item: CominsVirtualListItem;
        itemIndex: number;
        value: CominsComponentPrimitiveValue;
    }) => void;
    onContextMenuItem?: (payload: TPayload & {
        event: React.MouseEvent<HTMLButtonElement>;
        item: CominsVirtualListItem;
        itemIndex: number;
        value: CominsComponentPrimitiveValue;
    }) => void;
    props?: CominsTableComponentProps<TPayload, React.HTMLAttributes<HTMLDivElement> & {
        height?: number | string;
        itemHeight?: number;
        limit?: number;
        more?: boolean;
        searchable?: boolean;
    }>;
    searchFilter?: (payload: CominsVirtualListSearchFilterPayload) => boolean;
    type: "virtual-list";
};
```

## CominsVirtualListItem (type, comins-table)

```ts
export type CominsVirtualListItem<TItem = unknown> = {
    data?: TItem;
    disabled?: boolean;
    label: React.ReactNode;
    searchText?: string;
    value: CominsComponentPrimitiveValue;
};
```

## CominsVirtualListItems (type, comins-table)

```ts
export type CominsVirtualListItems<TPayload> = Array<CominsVirtualListItem> | ((payload: TPayload) => Array<CominsVirtualListItem>);
```

## CominsVirtualListSearchFilterPayload (type, comins-table)

```ts
export type CominsVirtualListSearchFilterPayload = {
    item: CominsVirtualListItem;
    itemIndex: number;
    value: string;
};
```

## CominsVirtualRows (type, comins-table, comins-table/core)

```ts
export type CominsVirtualRows<TData> = {
    bottomSpacerHeight: number;
    endIndex: number;
    rows: TData[];
    startIndex: number;
    topSpacerHeight: number;
    totalHeight: number;
};
```

## CominsVirtualRowsOptions (type, comins-table, comins-table/core)

```ts
export type CominsVirtualRowsOptions = {
    overscan?: number;
    rowHeight: number;
    scrollTop: number;
    viewportHeight: number;
};
```

## CominsVisibleTreeRow (type, comins-table)

```ts
export type CominsVisibleTreeRow<TItem> = {
    depth: number;
    expanded: boolean;
    hasChildren: boolean;
    item: TItem;
    path: readonly number[];
    rowId: CominsRowId;
};
```

## CominsXlsxCellStyle (type, comins-table/xlsx)

```ts
/** Framework-neutral XLSX styles; no CSS, HTML, formula or vendor objects. */
export type CominsXlsxCellStyle = {
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: "bold";
    fontStyle?: "italic";
    textColor?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderStyle?: "thin" | "medium" | "thick";
    align?: "left" | "center" | "right";
    alignVertical?: "top" | "center" | "bottom";
    wrap?: boolean;
    format?: string;
};
```

## CominsXlsxCellValue (type, comins-table/xlsx)

```ts
export type CominsXlsxCellValue = string | number | boolean | null;
```

## CominsXlsxError (comins-table/xlsx)

```ts
/** File/format failures contain location information, never engine diagnostics or cell data. */
export declare class CominsXlsxError extends Error {
    readonly code: CominsXlsxErrorCode;
    readonly sheetName?: string;
    readonly cellAddress?: string;
    readonly rowNumber?: number;
    readonly sheetNames?: readonly string[];
    constructor(code: CominsXlsxErrorCode, location?: XlsxErrorLocation);
}
```

## CominsXlsxErrorCode (type, comins-table/xlsx)

```ts
export type CominsXlsxErrorCode = "INVALID_OPTIONS" | "UNSUPPORTED_FILE" | "INVALID_WORKBOOK" | "LIMIT_EXCEEDED" | "SHEET_SELECTION_REQUIRED" | "SHEET_NOT_FOUND" | "MERGED_CELLS" | "MISSING_FORMULA_RESULT" | "CELL_ERROR" | "UNSUPPORTED_VALUE";
```

## CominsXlsxExportOptions (type, comins-table/xlsx)

```ts
export type CominsXlsxExportOptions<TData> = Omit<CominsExportRowsOptions<TData>, "metadata"> & {
    metadata?: never;
    sheetName?: string;
    maxCells?: number;
    styles?: CominsXlsxExportStyles;
};
```

## CominsXlsxExportStyles (type, comins-table/xlsx)

```ts
export type CominsXlsxExportStyles = {
    theme?: "comins" | "plain";
    header?: CominsXlsxCellStyle;
    body?: CominsXlsxCellStyle;
    headerHeight?: number;
    rowHeight?: number;
    /** Keys are column ids, independent of exported column order. Width is in characters. */
    columns?: Readonly<Record<string, {
        width?: number;
        header?: CominsXlsxCellStyle;
        body?: CominsXlsxCellStyle;
    }>>;
};
```

## CominsXlsxImportLimits (type, comins-table/xlsx)

```ts
export type CominsXlsxImportLimits = {
    maxBytes?: number;
    maxUncompressedBytes?: number;
    maxCells?: number;
};
```

## CominsXlsxImportOptions (type, comins-table/xlsx)

```ts
export type CominsXlsxImportOptions<TData> = {
    bytes: Uint8Array | ArrayBuffer;
    sheetName?: string;
    hasHeader?: boolean;
    limits?: CominsXlsxImportLimits;
    mapRow: (row: CominsXlsxImportRow) => TData;
};
```

## CominsXlsxImportRow (type, comins-table/xlsx)

```ts
export type CominsXlsxImportRow = {
    cells: readonly CominsXlsxCellValue[];
    headers: readonly string[] | null;
    rowIndex: number;
    sheetRowNumber: number;
};
```

## CominsXlsxInspectOptions (type, comins-table/xlsx)

```ts
export type CominsXlsxInspectOptions = Pick<CominsXlsxImportOptions<unknown>, "bytes" | "limits">;
```

## CominsXlsxSheetInfo (type, comins-table/xlsx)

```ts
export type CominsXlsxSheetInfo = {
    name: string;
    visibility: "visible" | "hidden" | "veryHidden";
};
```

## CominsXlsxWorkbookInfo (type, comins-table/xlsx)

```ts
export type CominsXlsxWorkbookInfo = {
    sheets: readonly CominsXlsxSheetInfo[];
};
```

## CoreCellDataConfig (internal)

```ts
export type CoreCellDataConfig<TData, TValue = unknown> = {
    disabled?: CominsClipboardGuard<TData, TValue>;
    copyable?: CominsClipboardGuard<TData, TValue>;
    pasteable?: CominsClipboardGuard<TData, TValue>;
    parseClipboard?: (params: CominsCellComponentPayload<TData, TValue> & {
        text: string;
    }) => TValue;
    validateFill?: (params: Omit<CominsCellComponentPayload<TData, TValue>, "value"> & {
        value: unknown;
    }) => boolean | void;
};
```

## CoreViewportRequest (internal)

```ts
export type CoreViewportRequest = CominsViewportRange & {
    revision: CominsViewportRevision;
    requestId: string;
    retainRange: CominsViewportRange;
};
```

## Protected (internal)

```ts
type Protected = "checked" | "value" | "disabled" | "type" | "role" | "tabIndex" | "aria-checked" | "aria-disabled" | "aria-expanded" | "aria-controls" | "aria-label";
```

## WithSignal (internal)

```ts
type WithSignal<TEvent> = TEvent extends {
    request: CoreViewportRequest;
} ? Omit<TEvent, "request"> & {
    request: CominsViewportRequest;
} : TEvent;
```

## XlsxErrorLocation (internal)

```ts
export type XlsxErrorLocation = {
    sheetName?: string;
    cellAddress?: string;
    rowNumber?: number;
    sheetNames?: readonly string[];
};
```

## addCominsRows (comins-table)

```ts
export declare function addCominsRows<TData>(state: CominsTableState<TData>, rows: readonly TData[]): CominsTableState<TData>;
```

## addCominsRows (comins-table/core)

```ts
export declare function addCominsRows<TData>(state: CominsTableState<TData>, rows: readonly TData[]): CominsTableState<TData>;
```

## applyCominsColumnLayout (comins-table)

```ts
export declare function applyCominsColumnLayout<TData>(state: CominsTableState<TData>, layout: CominsColumnLayout): CominsTableState<TData>;
```

## applyCominsColumnLayout (comins-table/core)

```ts
export declare function applyCominsColumnLayout<TData>(state: CominsTableState<TData>, layout: CominsColumnLayout): {
    columnGroups: CominsTableRuntimeColumnGroup[];
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    getRowId: (row: TData, index: number) => import("../model").CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: import("../model").CominsRowId[];
    rows: TData[];
    selection: import("../model").CominsSelectionState;
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    columnOrder: string[];
    columnGroupState: Record<string, CominsColumnGroupRuntimeState>;
    columnState: Record<string, CominsColumnRuntimeState>;
};
```

## clearCominsCellRange (comins-table, comins-table/selection)

```ts
export declare function clearCominsCellRange<TData>(state: CominsTableState<TData>): {
    columnOrder: string[];
    columnGroups: import("./core-compat").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("./core-compat").CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("./core-compat").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    theme: CominsTableTheme;
    selection: {
        cell: CominsCellAddress | null;
        cells?: CominsCellAddress[];
        rowIds: CominsRowId[];
        range: null;
    };
};
```

## clearCominsCellRange (comins-table/core)

```ts
export declare function clearCominsCellRange<TData>(state: CominsTableState<TData>): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: import("../model").CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    selection: {
        cell: CominsCellAddress | null;
        cells?: CominsCellAddress[];
        rowIds: CominsRowId[];
        range: null;
    };
};
```

## clearCominsSelection (comins-table, comins-table/selection)

```ts
export declare function clearCominsSelection<TData>(state: CominsTableState<TData>): CominsTableState<TData>;
```

## clearCominsSelection (comins-table/core)

```ts
export declare function clearCominsSelection<TData>(state: CominsTableState<TData>): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: import("../model").CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    selection: CominsSelectionState;
};
```

## clearCominsSortState (comins-table)

```ts
export declare function clearCominsSortState<TData>(state: CominsTableState<TData>): CominsTableState<TData>;
```

## clearCominsSortState (comins-table/core)

```ts
export declare function clearCominsSortState<TData>(state: CominsTableState<TData>): CominsTableState<TData>;
```

## cominsTablePackage (comins-table)

```ts
export declare const cominsTablePackage = "comins-table";
```

## copyCominsCell (comins-table, comins-table/clipboard)

```ts
export declare function copyCominsCell<TData>(state: CominsTableState<TData>, { columnId, rowId }: CominsCellAddress): CominsCopiedCell | null;
```

## copyCominsCell (comins-table/core)

```ts
export declare function copyCominsCell<TData>(state: CominsTableState<TData>, { columnId, rowId }: CominsCellAddress): CominsCopiedCell | null;
```

## copyCominsCellRange (comins-table, comins-table/clipboard)

```ts
export declare function copyCominsCellRange<TData>(state: CominsTableState<TData>, range?: CominsCellRange | null, rowIds?: readonly CominsRowId[]): CominsCopiedCellRange | null;
```

## copyCominsCellRange (comins-table/core)

```ts
export declare function copyCominsCellRange<TData>(state: CominsTableState<TData>, range?: CominsCellRange | null, rowIds?: readonly CominsRowId[]): CominsCopiedCellRange | null;
```

## copyCominsRow (comins-table, comins-table/clipboard)

```ts
export declare function copyCominsRow<TData>(state: CominsTableState<TData>, rowId: CominsRowId): CominsCopiedRow<TData>;
```

## copyCominsRow (comins-table/core)

```ts
export declare function copyCominsRow<TData>(state: CominsTableState<TData>, rowId: CominsRowId): CominsCopiedRow<TData>;
```

## createCominsGroupedExportOptions (comins-table, comins-table/core)

```ts
/** Group order follows groups; member order follows the supplied rows. Empty groups add no data row. */
export declare function createCominsGroupedExportOptions<TData, TGroup>({ rows, groups, getGroupId, getRowGroupId, getRowId, ...options }: CominsExportGroupedOptions<TData, TGroup>): CominsExportRowsOptions<TData>;
```

## createCominsTableState (comins-table)

```ts
export declare function createCominsTableState<TData>(input: CominsTableStateInput<TData>): CominsTableState<TData>;
```

## createCominsTableState (comins-table/core)

```ts
export declare function createCominsTableState<TData>({ columnLayout, columnGroups, columns, getRowId, pagination, rows, showHeader, sort, sortModel, }: CominsTableStateInput<TData>): CominsTableState<TData>;
```

## createCominsTableTransferCoordinator (comins-table)

```ts
export declare function createCominsTableTransferCoordinator<TData, TGroup = never>(options: CominsTableTransferCoordinatorOptions<TData, TGroup>): CominsTableTransferCoordinator<TData, TGroup>;
```

## createCominsTreeExportOptions (comins-table, comins-table/core)

```ts
/** Export every supplied node in preorder, independently of disclosure state. */
export declare function createCominsTreeExportOptions<TData>({ nodes, getRowId, ...options }: CominsExportTreeOptions<TData>): CominsExportRowsOptions<TData>;
```

## createCominsViewportData (comins-table)

```ts
export declare function createCominsViewportData<T>(options: CominsViewportDataOptions): CominsViewportData<T>;
```

## deleteCominsRows (comins-table)

```ts
export declare function deleteCominsRows<TData>(state: CominsTableState<TData>, rowIds: readonly CominsRowId[]): CominsTableState<TData>;
```

## deleteCominsRows (comins-table/core)

```ts
export declare function deleteCominsRows<TData>(state: CominsTableState<TData>, rowIds: readonly CominsRowId[]): CominsTableState<TData>;
```

## exportCominsRowsToCsv (comins-table, comins-table/core)

```ts
export declare function exportCominsRowsToCsv<TData>({ columnOrder, columns, headerOverrides, rows, metadata, valueSource, }: CominsExportRowsOptions<TData>): string;
```

## exportCominsRowsToJson (comins-table, comins-table/core)

```ts
export declare function exportCominsRowsToJson<TData>({ columnOrder, columns, headerOverrides, rows, metadata, valueSource, }: CominsExportRowsOptions<TData>): string;
```

## exportCominsRowsToXlsx (comins-table/xlsx)

```ts
export declare function exportCominsRowsToXlsx<TData>(options: CominsXlsxExportOptions<TData>): Promise<Uint8Array>;
```

## fillCominsCellRange (comins-table, comins-table/clipboard)

```ts
export declare function fillCominsCellRange<TData>(state: CominsTableState<TData>, { source, target }: CominsFillCellRangeOptions, rowIds?: readonly CominsRowId[]): CominsTableState<TData>;
```

## fillCominsCellRange (comins-table/core)

```ts
export declare function fillCominsCellRange<TData>(state: CominsTableState<TData>, { source, target }: CominsFillCellRangeOptions, rowIds?: readonly CominsRowId[]): CominsTableState<TData>;
```

## flattenCominsTree (comins-table)

```ts
export declare function flattenCominsTree<TItem>(nodes: readonly CominsTreeNode<TItem>[], getRowId: (item: TItem, index: number) => CominsRowId, options?: CominsTreeExpansionOptions): CominsVisibleTreeRow<TItem>[];
```

## formatCominsCellValue (comins-table)

```ts
export declare function formatCominsCellValue<TData>(state: CominsTableState<TData>, row: TData, rowId: CominsRowId, column: CominsTableRuntimeColumn<TData>): import("react").ReactNode;
```

## getCominsCellClassName (comins-table)

```ts
export declare function getCominsCellClassName<TData>(state: CominsTableState<TData>, row: TData, rowId: CominsRowId, column: CominsTableRuntimeColumn<TData>): string | undefined;
```

## getCominsCellStyle (comins-table)

```ts
export declare function getCominsCellStyle<TData>(state: CominsTableState<TData>, row: TData, rowId: CominsRowId, column: CominsTableRuntimeColumn<TData>): import("react").CSSProperties | undefined;
```

## getCominsCellValue (comins-table)

```ts
export declare function getCominsCellValue<TData>(state: CominsTableState<TData>, row: TData, columnId: string): unknown;
```

## getCominsCellValue (comins-table/core)

```ts
export declare function getCominsCellValue<TData>(state: {
    columns: readonly {
        id: string;
        field: string;
    }[];
}, row: TData, columnId: string): unknown;
```

## getCominsColumnFilterOperators (comins-table/core)

```ts
export declare function getCominsColumnFilterOperators(kind: CominsColumnFilterKind): CominsColumnConditionFilterOperator[];
```

## getCominsColumnFilterOptions (comins-table)

```ts
export declare function getCominsColumnFilterOptions<TData>(input: CominsColumnFilterOptionsInput<TData>): valuesCore.CominsColumnFilterOptionsResult | null;
```

## getCominsColumnFilterOptions (comins-table/core)

```ts
/** Collect all supplied leaf values; count matches of other columns, ignoring this column's rule. */
export declare function getCominsColumnFilterOptions<TData>(input: CominsColumnFilterOptionsInput<TData>): CominsColumnFilterOptionsResult | null;
```

## getCominsFilteredRowIndexes (comins-table/core)

```ts
export declare function getCominsFilteredRowIndexes<TData>({ columns, model, rows, }: {
    columns: readonly CominsTableRuntimeColumn<TData>[];
    model: unknown;
    rows: readonly CominsColumnFilteringSourceRow<TData>[];
}): number[];
```

## getCominsHeaderRows (comins-table)

```ts
export declare function getCominsHeaderRows<TData>(state: CominsTableState<TData>): Array<Array<CominsHeaderCell<TData>>>;
```

## getCominsHeaderRows (comins-table/core)

```ts
export declare function getCominsHeaderRows<TData>(state: CominsTableState<TData>): Array<Array<CominsHeaderCell<TData>>>;
```

## getCominsPageRows (comins-table)

```ts
export declare function getCominsPageRows<TData>(state: CominsTableState<TData>, pagination?: Partial<CominsPaginationState>): NonNullable<TData>[];
```

## getCominsPageRows (comins-table/core)

```ts
export declare function getCominsPageRows<TData>(state: CominsTableState<TData>, pagination?: Partial<CominsPaginationState>): NonNullable<TData>[];
```

## getCominsSelectedCellRange (comins-table, comins-table/selection)

```ts
export declare function getCominsSelectedCellRange<TData>(state: CominsTableState<TData>, range?: CominsCellRange | null, rowIds?: readonly CominsRowId[]): CominsCellAddress[];
```

## getCominsSelectedCellRange (comins-table/core)

```ts
export declare function getCominsSelectedCellRange<TData>(state: CominsTableState<TData>, range?: CominsCellRange | null, rowIds?: readonly CominsRowId[]): CominsCellAddress[];
```

## getCominsSortedRowIndexes (comins-table)

```ts
export declare function getCominsSortedRowIndexes<TData>(state: CominsTableState<TData>, sourceIndexes?: readonly number[]): number[];
```

## getCominsSortedRowIndexes (comins-table/core)

```ts
export declare function getCominsSortedRowIndexes<TData>(state: CominsTableState<TData>, sourceIndexes?: readonly number[]): number[];
```

## getCominsSummaryValues (comins-table)

```ts
export declare function getCominsSummaryValues<TData>(rows: readonly TData[], columns: readonly CominsTableRuntimeColumn<TData>[], summary: CominsTableSummaryConfig<TData>): Record<string, React.ReactNode>;
```

## getCominsTreeLeafItems (comins-table)

```ts
export declare function getCominsTreeLeafItems<TItem>(nodes: readonly CominsTreeNode<TItem>[]): TItem[];
```

## getCominsVirtualRows (comins-table)

```ts
export declare function getCominsVirtualRows<TData>(state: CominsTableState<TData>, { overscan, rowHeight, scrollTop, viewportHeight }: CominsVirtualRowsOptions): CominsVirtualRows<TData>;
```

## getCominsVirtualRows (comins-table/core)

```ts
export declare function getCominsVirtualRows<TData>(state: CominsTableState<TData>, { overscan, rowHeight, scrollTop, viewportHeight }: CominsVirtualRowsOptions): CominsVirtualRows<TData>;
```

## getCominsVisibleColumns (comins-table)

```ts
export declare function getCominsVisibleColumns<TData>(state: CominsTableState<TData>): CominsTableRuntimeColumn<TData, unknown>[];
```

## getCominsVisibleColumns (comins-table/core)

```ts
export declare function getCominsVisibleColumns<TData>(state: CominsTableState<TData>): CominsTableRuntimeColumn<TData>[];
```

## importCominsRowsFromCsv (comins-table, comins-table/core)

```ts
/** Parse and validate the complete CSV before mapping any application-owned rows. */
export declare function importCominsRowsFromCsv<TData>({ text, mapRow, hasHeader, maxCharacters, maxCells, }: CominsCsvImportOptions<TData>): TData[];
```

## importCominsRowsFromXlsx (comins-table/xlsx)

```ts
export declare function importCominsRowsFromXlsx<TData>(options: CominsXlsxImportOptions<TData>): Promise<TData[]>;
```

## inspectCominsXlsx (comins-table/xlsx)

```ts
export declare function inspectCominsXlsx(options: CominsXlsxInspectOptions): Promise<CominsXlsxWorkbookInfo>;
```

## isCominsCellDisabled (comins-table)

```ts
export declare function isCominsCellDisabled<TData>(state: CominsTableState<TData>, row: TData, rowId: CominsRowId, column: CominsTableRuntimeColumn<TData>): boolean;
```

## isCominsCellDisabled (comins-table/core)

```ts
export declare function isCominsCellDisabled<TData>(state: CominsTableState<TData>, row: TData, rowId: CominsRowId, column: CominsTableRuntimeColumn<TData>): boolean;
```

## isCominsCellInSelectedRange (comins-table, comins-table/selection)

```ts
export declare function isCominsCellInSelectedRange<TData>(state: CominsTableState<TData>, cell: CominsCellAddress, rowIds?: readonly CominsRowId[]): boolean;
```

## isCominsCellInSelectedRange (comins-table/core)

```ts
export declare function isCominsCellInSelectedRange<TData>(state: CominsTableState<TData>, cell: CominsCellAddress, rowIds?: readonly CominsRowId[]): boolean;
```

## isCominsCellSelected (comins-table, comins-table/selection)

```ts
export declare function isCominsCellSelected<TData>(state: CominsTableState<TData>, cell: CominsCellAddress): boolean;
```

## isCominsCellSelected (comins-table/core)

```ts
export declare function isCominsCellSelected<TData>(state: Pick<CominsTableState<TData>, "selection">, cell: CominsCellAddress): boolean;
```

## isCominsRowSelected (comins-table, comins-table/selection)

```ts
export declare function isCominsRowSelected<TData>(state: CominsTableState<TData>, rowId: CominsRowId): boolean;
```

## isCominsRowSelected (comins-table/core)

```ts
export declare function isCominsRowSelected<TData>(state: Pick<CominsTableState<TData>, "selection">, rowId: CominsRowId): boolean;
```

## moveCominsColumn (comins-table)

```ts
export declare function moveCominsColumn<TData>(state: CominsTableState<TData>, columnId: string, targetIndex: number): CominsTableState<TData>;
```

## moveCominsColumn (comins-table/core)

```ts
export declare function moveCominsColumn<TData>(state: CominsTableState<TData>, columnId: string, targetIndex: number): CominsTableState<TData>;
```

## moveCominsColumnGroup (comins-table)

```ts
export declare function moveCominsColumnGroup<TData>(state: CominsTableState<TData>, groupId: string, targetIndex: number): CominsTableState<TData>;
```

## moveCominsColumnGroup (comins-table/core)

```ts
export declare function moveCominsColumnGroup<TData>(state: CominsTableState<TData>, groupId: string, targetIndex: number): CominsTableState<TData>;
```

## moveCominsRow (comins-table)

```ts
export declare function moveCominsRow<TData>(state: CominsTableState<TData>, rowId: CominsRowId, targetIndex: number): CominsTableState<TData>;
```

## moveCominsRow (comins-table/core)

```ts
export declare function moveCominsRow<TData>(state: CominsTableState<TData>, rowId: CominsRowId, targetIndex: number): CominsTableState<TData>;
```

## moveCominsRowGroup (comins-table)

```ts
export declare function moveCominsRowGroup<TGroup>(input: {
    getGroupId: (group: TGroup) => CominsRowId;
    groups: readonly TGroup[];
    position: CominsRowGroupDropPosition;
    sourceGroupId: CominsRowId;
    targetGroupId: CominsRowId;
}): TGroup[];
```

## moveCominsRowToGroup (comins-table)

```ts
export declare function moveCominsRowToGroup<TData>(state: CominsTableState<TData>, options: CominsRowGroupMoveOptions<TData>): CominsTableState<TData>;
```

## moveCominsRowToGroup (comins-table/core)

```ts
export declare function moveCominsRowToGroup<TData>(state: CominsTableState<TData>, options: CominsRowGroupMoveOptions<TData>): CominsTableState<TData>;
```

## moveCominsTreeNode (comins-table)

```ts
/** Move a complete subtree. Invalid and unchanged moves retain the input reference. */
export declare function moveCominsTreeNode<TItem>(nodes: readonly CominsTreeNode<TItem>[], rowId: CominsRowId, destination: CominsTreeMoveDestination, getRowId: (item: TItem, index: number) => CominsRowId, options?: {
    allowReparent?: boolean;
}): readonly CominsTreeNode<TItem>[];
```

## normalizeCominsColumnFilterModel (comins-table/core)

```ts
export declare function normalizeCominsColumnFilterModel<TData>({ columns, model, }: {
    columns: readonly CominsTableRuntimeColumn<TData>[];
    model: unknown;
}): CominsNormalizedColumnFilterRule<TData>[];
```

## parseCominsClipboardText (comins-table, comins-table/clipboard, comins-table/core)

```ts
/** Parse plain-text TSV, including spreadsheet quoted tabs, newlines and quotes. */
export declare function parseCominsClipboardText(text: string): string[][];
```

## pasteCominsCell (comins-table, comins-table/clipboard)

```ts
export declare function pasteCominsCell<TData>(state: CominsTableState<TData>, { columnId, rowId }: CominsCellAddress, copied: CominsCopiedCell | null): CominsTableState<TData>;
```

## pasteCominsCell (comins-table/core)

```ts
export declare function pasteCominsCell<TData>(state: CominsTableState<TData>, { columnId, rowId }: CominsCellAddress, copied: CominsCopiedCell | null): CominsTableState<TData>;
```

## pasteCominsCellRange (comins-table, comins-table/clipboard)

```ts
export declare function pasteCominsCellRange<TData>(state: CominsTableState<TData>, target: CominsCellAddress, copied: CominsCopiedCellRange | null, rowIds?: readonly CominsRowId[]): CominsTableState<TData>;
```

## pasteCominsCellRange (comins-table/core)

```ts
export declare function pasteCominsCellRange<TData>(state: CominsTableState<TData>, target: CominsCellAddress, copied: CominsCopiedCellRange | null, rowIds?: readonly CominsRowId[]): CominsTableState<TData>;
```

## pasteCominsRow (comins-table, comins-table/clipboard)

```ts
export declare function pasteCominsRow<TData>(state: CominsTableState<TData>, copied: CominsCopiedRow<TData>, options: CominsPasteRowOptions<TData>): CominsTableState<TData>;
```

## pasteCominsRow (comins-table/core)

```ts
export declare function pasteCominsRow<TData>(state: CominsTableState<TData>, copied: CominsCopiedRow<TData>, options: CominsPasteRowOptions<TData>): CominsTableState<TData>;
```

## pasteCominsText (comins-table, comins-table/clipboard)

```ts
export declare function pasteCominsText<TData>(state: CominsTableState<TData>, target: CominsCellAddress, text: string, rowIds?: readonly CominsRowId[]): CominsTableState<TData>;
```

## pasteCominsText (comins-table/core)

```ts
export declare function pasteCominsText<TData>(state: CominsTableState<TData>, target: CominsCellAddress, text: string, rowIds?: readonly CominsRowId[]): CominsTableState<TData>;
```

## queryCominsRows (comins-table)

```ts
export declare function queryCominsRows<TData>(state: CominsTableState<TData>, predicate?: (row: TData, index: number) => boolean): TData[];
```

## queryCominsRows (comins-table/core)

```ts
export declare function queryCominsRows<TData>(state: Pick<CominsTableState<TData>, "rows">, predicate?: (row: TData, index: number) => boolean): TData[];
```

## reduceCominsViewportData (comins-table)

```ts
/** Preserve the legacy signal checks before passing data-only events into Core. */
export declare function reduceCominsViewportData<T>(data: CominsViewportData<T>, event: CominsViewportDataEvent<T>): CominsViewportData<T>;
```

## replaceCominsRows (comins-table)

```ts
export declare function replaceCominsRows<TData>(state: CominsTableState<TData>, rows: readonly TData[]): CominsTableState<TData>;
```

## replaceCominsRows (comins-table/core)

```ts
export declare function replaceCominsRows<TData>(state: CominsTableState<TData>, rows: readonly TData[]): CominsTableState<TData>;
```

## selectCell (comins-table, comins-table/selection)

```ts
export declare function selectCell<TData>(state: CominsTableState<TData>, cell: CominsCellAddress, options?: CominsCellSelectionOptions): {
    columnOrder: string[];
    columnGroups: import("./core-compat").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("./core-compat").CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("./core-compat").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    theme: CominsTableTheme;
    selection: {
        rowIds: CominsRowId[];
        cell: CominsCellAddress | null;
        cells: CominsCellAddress[];
        range: null;
    };
};
```

## selectCell (comins-table/core)

```ts
export declare function selectCell<TData>(state: CominsTableState<TData>, cell: CominsCellAddress, options?: CominsCellSelectionOptions): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: import("../model").CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    selection: {
        rowIds: CominsRowId[];
        cell: CominsCellAddress | null;
        cells: CominsCellAddress[];
        range: null;
    };
};
```

## selectCellRange (comins-table, comins-table/selection)

```ts
export declare function selectCellRange<TData>(state: CominsTableState<TData>, range: CominsCellRange): {
    columnOrder: string[];
    columnGroups: import("./core-compat").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("./core-compat").CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("./core-compat").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    theme: CominsTableTheme;
    selection: {
        rowIds: CominsRowId[];
        cell: CominsCellAddress;
        cells: never[];
        range: CominsCellRange;
    };
};
```

## selectCellRange (comins-table/core)

```ts
export declare function selectCellRange<TData>(state: CominsTableState<TData>, range: CominsCellRange): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: import("../model").CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    selection: {
        rowIds: CominsRowId[];
        cell: CominsCellAddress;
        cells: never[];
        range: CominsCellRange;
    };
};
```

## selectRow (comins-table, comins-table/selection)

```ts
export declare function selectRow<TData>(state: CominsTableState<TData>, rowId: CominsRowId, options?: CominsRowSelectionOptions): CominsTableState<TData>;
```

## selectRow (comins-table/core)

```ts
export declare function selectRow<TData>(state: CominsTableState<TData>, rowId: CominsRowId, options?: CominsRowSelectionOptions): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: import("../model").CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    selection: {
        cell: CominsCellAddress | null;
        cells?: CominsCellAddress[];
        range: CominsCellRange | null;
        rowIds: CominsRowId[];
    };
};
```

## selectRows (comins-table)

```ts
export declare function selectRows<TData>(state: CominsTableState<TData>, rowIds: readonly CominsRowId[]): CominsTableState<TData>;
```

## selectRows (comins-table/core)

```ts
export declare function selectRows<TData>(state: CominsTableState<TData>, rowIds: readonly CominsRowId[]): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: import("../model").CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    selection: {
        cell: CominsCellAddress | null;
        cells?: CominsCellAddress[];
        range: CominsCellRange | null;
        rowIds: CominsRowId[];
    };
};
```

## serializeCominsColumnLayout (comins-table)

```ts
export declare function serializeCominsColumnLayout<TData>(state: CominsTableState<TData>): CominsColumnLayout;
```

## serializeCominsColumnLayout (comins-table/core)

```ts
export declare function serializeCominsColumnLayout<TData>(state: CominsTableState<TData>): CominsColumnLayout;
```

## setCominsColumnFilterValues (comins-table)

```ts
export declare function setCominsColumnFilterValues<TData>(input: CominsColumnFilterOptionsInput<TData> & {
    action: CominsColumnFilterValuesAction;
}): core.CominsColumnFilterModel;
```

## setCominsColumnFilterValues (comins-table/core)

```ts
/** Immutable proposal: the application owns and acknowledges the returned model. */
export declare function setCominsColumnFilterValues<TData>(input: CominsColumnFilterOptionsInput<TData> & {
    action: CominsColumnFilterValuesAction;
}): CominsColumnFilterModel;
```

## setCominsColumnGroupHidden (comins-table)

```ts
export declare function setCominsColumnGroupHidden<TData>(state: CominsTableState<TData>, groupId: string, hidden: boolean): CominsTableState<TData>;
```

## setCominsColumnGroupHidden (comins-table/core)

```ts
export declare function setCominsColumnGroupHidden<TData>(state: CominsTableState<TData>, groupId: string, hidden: boolean): CominsTableState<TData>;
```

## setCominsColumnGroupWidth (comins-table)

```ts
export declare function setCominsColumnGroupWidth<TData>(state: CominsTableState<TData>, groupId: string, width: number): CominsTableState<TData>;
```

## setCominsColumnGroupWidth (comins-table/core)

```ts
export declare function setCominsColumnGroupWidth<TData>(state: CominsTableState<TData>, groupId: string, width: number): CominsTableState<TData>;
```

## setCominsColumnHidden (comins-table)

```ts
export declare function setCominsColumnHidden<TData>(state: CominsTableState<TData>, columnId: string, hidden: boolean): CominsTableState<TData>;
```

## setCominsColumnHidden (comins-table/core)

```ts
export declare function setCominsColumnHidden<TData>(state: CominsTableState<TData>, columnId: string, hidden: boolean): {
    columnOrder: string[];
    columnGroups: CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    getRowId: (row: TData, index: number) => import("../model").CominsRowId;
    pagination: import("../model").CominsPaginationState;
    rowIds: import("../model").CominsRowId[];
    rows: TData[];
    selection: import("../model").CominsSelectionState;
    showHeader: boolean;
    sort: import("../model").CominsSortState | null;
    sortModel: import("../model").CominsSortModel;
    columnState: {
        [x: string]: CominsColumnRuntimeState | {
            pinned?: CominsColumnPinned;
            width?: number;
            hidden: boolean;
        };
    };
};
```

## setCominsColumnWidth (comins-table)

```ts
export declare function setCominsColumnWidth<TData>(state: CominsTableState<TData>, columnId: string, width: number): CominsTableState<TData>;
```

## setCominsColumnWidth (comins-table/core)

```ts
export declare function setCominsColumnWidth<TData>(state: CominsTableState<TData>, columnId: string, width: number): CominsTableState<TData>;
```

## setCominsHeaderVisible (comins-table)

```ts
export declare function setCominsHeaderVisible<TData>(state: CominsTableState<TData>, showHeader: boolean): CominsTableState<TData>;
```

## setCominsHeaderVisible (comins-table/core)

```ts
export declare function setCominsHeaderVisible<TData>(state: CominsTableState<TData>, showHeader: boolean): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    selection: import("../model").CominsSelectionState;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    showHeader: boolean;
};
```

## setCominsPagination (comins-table)

```ts
export declare function setCominsPagination<TData>(state: CominsTableState<TData>, pagination: Partial<CominsPaginationState>): CominsTableState<TData>;
```

## setCominsPagination (comins-table/core)

```ts
export declare function setCominsPagination<TData>(state: CominsTableState<TData>, pagination: Partial<CominsPaginationState>): {
    columnOrder: string[];
    columnGroups: import("../model").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("../model").CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("../model").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    rowIds: CominsRowId[];
    rows: TData[];
    selection: import("../model").CominsSelectionState;
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    pagination: {
        pageIndex: number;
        pageSize: number;
    };
};
```

## setCominsSortModel (comins-table)

```ts
export declare function setCominsSortModel<TData>(state: CominsTableState<TData>, sortModel: CominsSortModel): CominsTableState<TData>;
```

## setCominsSortModel (comins-table/core)

```ts
export declare function setCominsSortModel<TData>(state: CominsTableState<TData>, sortModel: CominsSortModel): CominsTableState<TData>;
```

## setCominsSortState (comins-table)

```ts
export declare function setCominsSortState<TData>(state: CominsTableState<TData>, sort: CominsSortState | null): CominsTableState<TData>;
```

## setCominsSortState (comins-table/core)

```ts
export declare function setCominsSortState<TData>(state: CominsTableState<TData>, sort: CominsSortState | null): CominsTableState<TData>;
```

## setCominsTableTheme (comins-table)

```ts
export declare function setCominsTableTheme<TData>(state: CominsTableState<TData>, theme: CominsTableTheme): {
    columnOrder: string[];
    columnGroups: import("./core-compat").CominsTableRuntimeColumnGroup[];
    columnGroupState: Record<string, import("./core-compat").CominsColumnGroupRuntimeState>;
    columns: CominsTableRuntimeColumn<TData, unknown>[];
    columnState: Record<string, import("./core-compat").CominsColumnRuntimeState>;
    getRowId: (row: TData, index: number) => CominsRowId;
    pagination: CominsPaginationState;
    rowIds: CominsRowId[];
    rows: TData[];
    selection: import("./core-compat").CominsSelectionState;
    showHeader: boolean;
    sort: CominsSortState | null;
    sortModel: CominsSortModel;
    theme: {
        className?: string;
        density?: import("./core-compat").CominsTableDensity;
        style?: React.CSSProperties;
    };
};
```

## sortCominsRows (comins-table)

```ts
export declare function sortCominsRows<TData>(state: CominsTableState<TData>, sort: CominsSortState | null): CominsTableState<TData>;
```

## sortCominsRows (comins-table/core)

```ts
export declare function sortCominsRows<TData>(state: CominsTableState<TData>, sort: CominsSortState | null): CominsTableState<TData>;
```

## sortCominsTreeSiblings (comins-table)

```ts
export declare function sortCominsTreeSiblings<TItem>(nodes: readonly CominsTreeNode<TItem>[], compare: (left: TItem, right: TItem) => number): CominsTreeNode<TItem>[];
```

## toggleCominsTreeNode (comins-table)

```ts
export declare function toggleCominsTreeNode<TItem>(nodes: readonly CominsTreeNode<TItem>[], rowId: CominsRowId, getRowId: (item: TItem, index: number) => CominsRowId, options?: CominsTreeExpansionOptions): CominsTreeNode<TItem>[];
```

## transferCominsGroupBetweenTables (comins-table)

```ts
export declare function transferCominsGroupBetweenTables<TData, TGroup>(input: CominsGroupBetweenTablesInput<TData, TGroup>): CominsTableTransferResult<TData, TGroup> | null;
```

## transferCominsRowBetweenTables (comins-table)

```ts
export declare function transferCominsRowBetweenTables<TData, TGroup = never>(input: CominsRowBetweenTablesInput<TData, TGroup>): CominsTableTransferResult<TData, TGroup> | null;
```

## updateCominsRows (comins-table)

```ts
export declare function updateCominsRows<TData>(state: CominsTableState<TData>, updates: ReadonlyArray<CominsRowUpdate<TData>>): CominsTableState<TData>;
```

## updateCominsRows (comins-table/core)

```ts
export declare function updateCominsRows<TData>(state: CominsTableState<TData>, updates: ReadonlyArray<CominsRowUpdate<TData>>): CominsTableState<TData>;
```

## updateCominsTreeItem (comins-table)

```ts
export declare function updateCominsTreeItem<TItem>(nodes: readonly CominsTreeNode<TItem>[], rowId: CominsRowId, getRowId: (item: TItem, index: number) => CominsRowId, update: (item: TItem) => TItem): CominsTreeNode<TItem>[];
```

## useCominsViewport (comins-table)

```ts
/** State lives with the consumer. The Table receives a controlled snapshot and callbacks. */
export declare function useCominsViewport<T>(options: CominsViewportOptions<T>): {
    data: CominsViewportData<T>;
    tableProps: {
        data: CominsViewportData<T>;
        onChangeData: (next: CominsViewportData<T>) => void;
        onViewportRequest: (request: CominsViewportRequest) => Promise<void>;
        viewportDatasource: CominsViewportDatasource;
        virtualized: true;
    };
};
```
