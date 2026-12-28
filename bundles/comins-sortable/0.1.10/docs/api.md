# comins-sortable 0.1.10 API 선언

괄호 안은 import할 수 있는 진입점이다. `type`은 `import type`으로 가져온다. `internal`로 표시한 타입은 공개 타입이 참조하지만 앱에서 import할 수 없다.

## AfterDragReason (type, comins-sortable/core)

```ts
export type AfterDragReason = 'drop' | 'outside' | 'pointer-cancel' | 'escape' | 'blur' | 'disabled' | 'not-accepted' | 'nested-cycle' | 'unmounted' | 'state-not-committed' | 'destroyed' | 'error';
```

## AfterDragResult (type, comins-sortable/core)

```ts
export interface AfterDragResult {
    status: 'dropped' | 'cancelled' | 'rejected';
    reason: AfterDragReason;
    change?: SortableChange;
}
```

## CopyItem (type, comins-sortable/core)

```ts
export type CopyItem<T> = (item: T, context: CopyItemContext) => T;
```

## CopyItemContext (type, comins-sortable/core)

```ts
export interface CopyItemContext extends DragContext {
    destination: SortableLocation;
}
```

## DragContext (type, comins-sortable/core)

```ts
export interface DragContext {
    itemId: SortableId;
    source: SortableLocation;
    destination: SortableLocation | null;
    pointer: PointerSnapshot;
}
```

## FrameworkSortableChange (type, comins-sortable/core)

```ts
export type FrameworkSortableChange<T> = SortableChange & {
    updates: readonly SortableAreaUpdate<T>[];
};
```

## InsertDragAreaEvent (type, comins-sortable/core)

```ts
export interface InsertDragAreaEvent extends DragContext {
    previousDestination: SortableLocation | null;
    destination: SortableLocation;
}
```

## ItemKey (type, comins-sortable/core)

```ts
export type ItemKey<T> = keyof T | ((item: T) => SortableId);
```

## PointerSnapshot (type, comins-sortable/core)

```ts
export interface PointerSnapshot {
    type: 'mouse' | 'touch' | 'pen';
    clientX: number;
    clientY: number;
    deltaX: number;
    deltaY: number;
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
}
```

## SortableAnimation (type, comins-sortable/core)

```ts
export type SortableAnimation = false | number | SortableAnimationOptions;
```

## SortableAnimationOptions (type, comins-sortable/core)

```ts
export interface SortableAnimationOptions {
    duration: number;
    easing?: string;
}
```

## SortableArea (comins-sortable/react)

```ts
export declare function SortableArea<T>(props: SortableAreaProps<T>): ReactElement;
```

## SortableAreaOptions (type, comins-sortable/core)

```ts
export interface SortableAreaOptions {
    areaId: string;
    group?: SortableGroup;
    item: string;
    getItemId?: (element: Element) => SortableId;
    direction?: SortableDirection;
    disabled?: boolean;
    handle?: string;
    ignore?: string;
    activationDistance?: number;
    emptyInsertThreshold?: number;
    /** Fraction of a hovered item that activates insertion, from 0 through 1. */
    swapThreshold?: number;
    /** Move threshold activation from the item center toward its edges. */
    invertSwap?: boolean;
    /** Exchange the dragged and hovered items instead of insertion sorting. */
    swap?: boolean;
    /** Enable modifier selection and moving selected items as one ordered group. */
    multiDrag?: boolean;
    /** Class applied to selected items. */
    selectedClass?: string;
    autoScroll?: boolean;
    animation?: SortableAnimation;
    placeholder?: SortablePlaceholderOptions;
    dragOverlay?: SortableDragOverlayOptions;
    parent?: SortableParentLocation;
    accept?: (context: DragContext) => boolean;
    prepareCopy?: (context: CopyItemContext) => SortableId;
}
```

## SortableAreaPatch (type, comins-sortable/core)

```ts
export type SortableAreaPatch = Partial<Omit<SortableAreaOptions, 'areaId'>>;
```

## SortableAreaProps (type, comins-sortable/react)

```ts
export interface SortableAreaProps<T> {
    areaId: string;
    group?: SortableGroup;
    items: readonly T[];
    itemKey: ItemKey<T>;
    onItemsChange(items: readonly T[]): void;
    children(item: T, index: number): ReactElement;
    direction?: SortableDirection;
    disabled?: boolean;
    handle?: string;
    ignore?: string;
    activationDistance?: number;
    emptyInsertThreshold?: number;
    swapThreshold?: number;
    invertSwap?: boolean;
    swap?: boolean;
    multiDrag?: boolean;
    selectedClass?: string;
    autoScroll?: boolean;
    accept?: (context: DragContext) => boolean;
    copyItem?: CopyItem<T>;
    animation?: SortableAnimation;
    placeholder?: SortablePlaceholderOptions;
    dragOverlay?: SortableDragOverlayOptions;
    parent?: SortableParentLocation;
    as?: ElementType;
    areaProps?: HTMLAttributes<HTMLElement>;
    header?: ReactNode;
    footer?: ReactNode;
}
```

## SortableAreaUpdate (type, comins-sortable/core)

```ts
export interface SortableAreaUpdate<T> {
    areaId: string;
    items: readonly T[];
}
```

## SortableChange (type, comins-sortable/core)

```ts
export type SortableChange = SortableMoveChange | SortableCopyChange | SortableSwapChange;
```

## SortableChangeBase (internal)

```ts
interface SortableChangeBase {
    itemId: SortableId;
    /** All items moved by a multi-drag, in their original visual order. */
    itemIds?: readonly SortableId[];
    source: SortableLocation;
    destination: SortableLocation;
    orders: readonly SortableOrder[];
}
```

## SortableCopyChange (type, comins-sortable/core)

```ts
export interface SortableCopyChange extends SortableChangeBase {
    operation: 'copy';
    sourceItemId: SortableId;
}
```

## SortableDirection (type, comins-sortable/core)

```ts
export type SortableDirection = 'vertical' | 'horizontal' | 'grid' | 'auto';
```

## SortableDragOverlayOptions (type, comins-sortable/core)

```ts
export interface SortableDragOverlayOptions {
    render: SortableFeedbackRenderer;
}
```

## SortableError (comins-sortable/core)

```ts
export declare class SortableError extends Error {
    readonly code: SortableErrorCode;
    constructor(code: SortableErrorCode);
}
```

## SortableErrorCode (type, comins-sortable/core)

```ts
export type SortableErrorCode = 'INVALID_ELEMENT' | 'DUPLICATE_AREA_ID' | 'DUPLICATE_ITEM_ID' | 'MISSING_ITEM_ID' | 'INVALID_OPTION';
```

## SortableFeedbackContext (type, comins-sortable/core)

```ts
/** Immutable drag metadata; render only inside the Core-owned container. */
export interface SortableFeedbackContext {
    readonly container: HTMLElement;
    readonly itemId: SortableId;
    readonly itemIds: readonly SortableId[];
    readonly source: Readonly<SortableLocation>;
    readonly mode: SortableTransferMode;
    readonly destination: Readonly<SortableLocation> | null;
    readonly rejection: SortableFeedbackRejection | null;
}
```

## SortableFeedbackHandle (type, comins-sortable/core)

```ts
export interface SortableFeedbackHandle {
    /** Called only when destination or rejection changes, never for pointer movement alone. */
    update?(context: SortableFeedbackContext): void;
    destroy(): void;
}
```

## SortableFeedbackRejection (type, comins-sortable/core)

```ts
export type SortableFeedbackRejection = 'disabled' | 'not-accepted' | 'nested-cycle';
```

## SortableFeedbackRenderer (type, comins-sortable/core)

```ts
/** Synchronous only. Core owns placement, dimensions, visibility and cleanup. */
export type SortableFeedbackRenderer = (context: SortableFeedbackContext) => SortableFeedbackHandle | void;
```

## SortableGroup (type, comins-sortable/core)

```ts
export type SortableGroup = string | SortableGroupOptions;
```

## SortableGroupOptions (type, comins-sortable/core)

```ts
export interface SortableGroupOptions {
    name: string;
    pull?: false | SortableTransferMode | ((context: DragContext) => false | SortableTransferMode);
    put?: boolean | readonly string[] | ((context: DragContext) => boolean);
}
```

## SortableId (type, comins-sortable/core)

```ts
export type SortableId = string | number;
```

## SortableLocation (type, comins-sortable/core)

```ts
export interface SortableLocation {
    areaId: string;
    index: number;
}
```

## SortableMoveChange (type, comins-sortable/core)

```ts
export type SortableMoveChange = SortableReorderChange | SortableTransferChange;
```

## SortableOrder (type, comins-sortable/core)

```ts
export interface SortableOrder {
    areaId: string;
    itemIds: readonly SortableId[];
}
```

## SortableParentLocation (type, comins-sortable/core)

```ts
export interface SortableParentLocation {
    areaId: string;
    itemId: SortableId;
}
```

## SortablePlaceholderOptions (type, comins-sortable/core)

```ts
export interface SortablePlaceholderOptions {
    /** Consumer classes added alongside the stable Comins placeholder class. */
    className?: string;
    /** Optional visual preset. Skeleton is drag feedback, not a loading state. */
    preset?: SortablePlaceholderPreset;
    render?: SortableFeedbackRenderer;
}
```

## SortablePlaceholderPreset (type, comins-sortable/core)

```ts
export type SortablePlaceholderPreset = 'default' | 'skeleton';
```

## SortableReorderChange (type, comins-sortable/core)

```ts
export interface SortableReorderChange extends SortableChangeBase {
    operation: 'reorder';
}
```

## SortableRoot (comins-sortable/react)

```ts
export declare function SortableRoot<T>(props: SortableRootProps<T>): ReactElement;
```

## SortableRootProps (type, comins-sortable/react)

```ts
export interface SortableRootProps<T> extends Omit<SortableScopeOptions, 'onChange'> {
    children?: ReactNode;
    onChange?: (change: FrameworkSortableChange<T>) => void;
}
```

## SortableScope (type, comins-sortable/core)

```ts
export interface SortableScope {
    registerArea(element: Element, options: SortableAreaOptions): () => void;
    updateArea(areaId: string, patch: SortableAreaPatch): void;
    refreshArea?(areaId: string): void;
    cancel(): void;
    destroy(): void;
}
```

## SortableScopeOptions (type, comins-sortable/core)

```ts
export interface SortableScopeOptions {
    onBeforeDragStart?: (context: DragContext) => boolean | void;
    onDragStart?: (context: DragContext) => void;
    onDrag?: (context: DragContext) => void;
    onInsertDragArea?: (event: InsertDragAreaEvent) => void;
    onChange?: (change: SortableChange) => void;
    onAfterDrag?: (result: AfterDragResult) => void;
    onError?: (error: unknown) => void;
}
```

## SortableSwapChange (type, comins-sortable/core)

```ts
export interface SortableSwapChange extends SortableChangeBase {
    operation: 'swap';
    swapItemId: SortableId;
}
```

## SortableTransferChange (type, comins-sortable/core)

```ts
export interface SortableTransferChange extends SortableChangeBase {
    operation: 'transfer';
}
```

## SortableTransferMode (type, comins-sortable/core)

```ts
export type SortableTransferMode = 'move' | 'copy';
```

## SortableTree (type, comins-sortable/core)

```ts
export interface SortableTree<T> {
    getAreas(nodes: readonly T[]): readonly SortableTreeArea<T>[];
    updateArea(nodes: readonly T[], areaId: string, items: readonly T[]): readonly T[];
    applyChange(nodes: readonly T[], change: FrameworkSortableChange<T>): readonly T[];
}
```

## SortableTreeArea (type, comins-sortable/core)

```ts
export interface SortableTreeArea<T> {
    areaId: string;
    items: readonly T[];
    parent?: SortableParentLocation;
}
```

## SortableTreeOptions (type, comins-sortable/core)

```ts
export interface SortableTreeOptions<T> {
    rootAreaId: string;
    getNodeId(node: T): SortableId;
    getChildren(node: T): readonly T[];
    withChildren(node: T, children: readonly T[]): T;
    getChildrenAreaId(node: T): string;
}
```

## buildCopyChange (comins-sortable/core)

```ts
export declare function buildCopyChange(sourceItemIds: readonly SortableId[], destinationItemIds: readonly SortableId[], source: SortableLocation, destination: SortableLocation, itemId: SortableId): SortableChange;
```

## createSortableScope (comins-sortable/core)

```ts
export declare function createSortableScope(options?: SortableScopeOptions): SortableScope;
```

## createSortableTree (comins-sortable/core)

```ts
/**
 * Creates a framework-neutral immutable model that maps nested data to sortable
 * areas and folds controlled adapter updates back into one tree value.
 */
export declare function createSortableTree<T>(options: SortableTreeOptions<T>): SortableTree<T>;
```

## reorder (comins-sortable/core)

```ts
export declare function reorder<T>(items: readonly T[], fromIndex: number, toIndex: number): readonly T[];
```

## transfer (comins-sortable/core)

```ts
export declare function transfer<T>(sourceItems: readonly T[], destinationItems: readonly T[], sourceIndex: number, destinationIndex: number): {
    sourceItems: readonly T[];
    destinationItems: readonly T[];
};
```

## SortableArea (comins-sortable/vue)

```ts
export declare const SortableArea: VueSortableAreaComponent;
```

## SortableAreaComponent (internal)

```ts
declare const SortableAreaComponent: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: PropType<readonly unknown[]>;
        required: true;
    };
    areaId: {
        type: StringConstructor;
        required: true;
    };
    group: PropType<SortableGroup>;
    itemKey: {
        type: PropType<ItemKey<unknown>>;
        required: true;
    };
    direction: PropType<SortableDirection>;
    disabled: BooleanConstructor;
    handle: StringConstructor;
    ignore: StringConstructor;
    activationDistance: NumberConstructor;
    emptyInsertThreshold: NumberConstructor;
    swapThreshold: NumberConstructor;
    invertSwap: {
        type: BooleanConstructor;
        default: undefined;
    };
    swap: {
        type: BooleanConstructor;
        default: undefined;
    };
    multiDrag: {
        type: BooleanConstructor;
        default: undefined;
    };
    selectedClass: StringConstructor;
    autoScroll: {
        type: BooleanConstructor;
        default: undefined;
    };
    accept: PropType<(context: DragContext) => boolean>;
    copyItem: PropType<(item: unknown, context: CopyItemContext) => unknown>;
    animation: PropType<SortableAnimation>;
    placeholder: PropType<SortablePlaceholderOptions>;
    dragOverlay: PropType<SortableDragOverlayOptions>;
    parent: PropType<SortableParentLocation>;
    tag: {
        type: PropType<string | Component>;
        default: string;
    };
    componentProps: PropType<Readonly<Record<string, unknown>>>;
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, "update:modelValue"[], "update:modelValue", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: PropType<readonly unknown[]>;
        required: true;
    };
    areaId: {
        type: StringConstructor;
        required: true;
    };
    group: PropType<SortableGroup>;
    itemKey: {
        type: PropType<ItemKey<unknown>>;
        required: true;
    };
    direction: PropType<SortableDirection>;
    disabled: BooleanConstructor;
    handle: StringConstructor;
    ignore: StringConstructor;
    activationDistance: NumberConstructor;
    emptyInsertThreshold: NumberConstructor;
    swapThreshold: NumberConstructor;
    invertSwap: {
        type: BooleanConstructor;
        default: undefined;
    };
    swap: {
        type: BooleanConstructor;
        default: undefined;
    };
    multiDrag: {
        type: BooleanConstructor;
        default: undefined;
    };
    selectedClass: StringConstructor;
    autoScroll: {
        type: BooleanConstructor;
        default: undefined;
    };
    accept: PropType<(context: DragContext) => boolean>;
    copyItem: PropType<(item: unknown, context: CopyItemContext) => unknown>;
    animation: PropType<SortableAnimation>;
    placeholder: PropType<SortablePlaceholderOptions>;
    dragOverlay: PropType<SortableDragOverlayOptions>;
    parent: PropType<SortableParentLocation>;
    tag: {
        type: PropType<string | Component>;
        default: string;
    };
    componentProps: PropType<Readonly<Record<string, unknown>>>;
}>> & Readonly<{
    "onUpdate:modelValue"?: ((...args: any[]) => any) | undefined;
}>, {
    disabled: boolean;
    invertSwap: boolean;
    swap: boolean;
    multiDrag: boolean;
    autoScroll: boolean;
    tag: string | Component;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
```

## SortableRoot (comins-sortable/vue)

```ts
export declare const SortableRoot: VueSortableRootComponent;
```

## SortableRootComponent (internal)

```ts
declare const SortableRootComponent: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    onBeforeDragStart: PropType<(context: DragContext) => boolean | void>;
    onDragStart: PropType<(context: DragContext) => void>;
    onDrag: PropType<(context: DragContext) => void>;
    onInsertDragArea: PropType<(event: InsertDragAreaEvent) => void>;
    onAfterDrag: PropType<SortableScopeOptions['onAfterDrag']>;
    onError: PropType<(error: unknown) => void>;
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>[] | undefined, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, "change"[], "change", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    onBeforeDragStart: PropType<(context: DragContext) => boolean | void>;
    onDragStart: PropType<(context: DragContext) => void>;
    onDrag: PropType<(context: DragContext) => void>;
    onInsertDragArea: PropType<(event: InsertDragAreaEvent) => void>;
    onAfterDrag: PropType<SortableScopeOptions['onAfterDrag']>;
    onError: PropType<(error: unknown) => void>;
}>> & Readonly<{
    onChange?: ((...args: any[]) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
```

## VueSortableAreaComponent (type, comins-sortable/vue)

```ts
export type VueSortableAreaComponent = Omit<typeof SortableAreaComponent, never> & {
    new <T>(props: VueSortableAreaProps<T> & VNodeProps & AllowedComponentProps & ComponentCustomProps): Omit<InstanceType<typeof SortableAreaComponent>, '$props' | '$slots' | '$emit'> & {
        $props: VueSortableAreaProps<T> & VNodeProps & AllowedComponentProps & ComponentCustomProps & {
            'onUpdate:modelValue'?: (items: T[]) => void;
        };
        $slots: VueSortableAreaSlots<T>;
        $emit(event: 'update:modelValue', items: T[]): void;
    };
};
```

## VueSortableAreaProps (type, comins-sortable/vue)

```ts
export interface VueSortableAreaProps<T> {
    modelValue: readonly T[];
    areaId: string;
    group?: SortableGroup;
    itemKey: ItemKey<T>;
    direction?: SortableDirection;
    disabled?: boolean;
    handle?: string;
    ignore?: string;
    activationDistance?: number;
    emptyInsertThreshold?: number;
    swapThreshold?: number;
    invertSwap?: boolean;
    swap?: boolean;
    multiDrag?: boolean;
    selectedClass?: string;
    autoScroll?: boolean;
    accept?: (context: DragContext) => boolean;
    copyItem?: CopyItem<T>;
    animation?: SortableAnimation;
    placeholder?: SortablePlaceholderOptions;
    dragOverlay?: SortableDragOverlayOptions;
    parent?: SortableParentLocation;
    tag?: string | Component;
    componentProps?: Readonly<Record<string, unknown>>;
}
```

## VueSortableAreaSlots (type, comins-sortable/vue)

```ts
export interface VueSortableAreaSlots<T> {
    item(props: {
        item: T;
        index: number;
    }): VNodeChild;
    header?(): VNodeChild;
    footer?(): VNodeChild;
}
```

## VueSortableRootComponent (type, comins-sortable/vue)

```ts
export type VueSortableRootComponent = typeof SortableRootComponent & {
    new <T>(): {
        $props: VueSortableRootProps<T>;
        $slots: VueSortableRootSlots;
        $emit(event: 'change', change: FrameworkSortableChange<T>): void;
    };
};
```

## VueSortableRootOptions (type, comins-sortable/vue)

```ts
export interface VueSortableRootOptions<T> extends Omit<SortableScopeOptions, 'onChange'> {
    onChange?: (change: FrameworkSortableChange<T>) => void;
}
```

## VueSortableRootProps (type, comins-sortable/vue)

```ts
export interface VueSortableRootProps<T> extends Omit<SortableScopeOptions, 'onChange'> {
    onChange?: (change: FrameworkSortableChange<T>) => void;
}
```

## VueSortableRootSlots (type, comins-sortable/vue)

```ts
export interface VueSortableRootSlots {
    default?(): VNodeChild;
}
```

## SvelteActionReturn (type, comins-sortable/svelte)

```ts
export interface SvelteActionReturn<T> {
    update(options: SvelteSortableOptions<T>): void;
    destroy(): void;
}
```

## SvelteSortableOptions (type, comins-sortable/svelte)

```ts
export interface SvelteSortableOptions<T> {
    scope?: SvelteSortableScope<T>;
    areaId: string;
    group?: SortableGroup;
    items: readonly T[];
    itemKey: ItemKey<T>;
    onItemsChange(items: readonly T[]): void;
    direction?: SortableDirection;
    disabled?: boolean;
    handle?: string;
    ignore?: string;
    activationDistance?: number;
    emptyInsertThreshold?: number;
    swapThreshold?: number;
    invertSwap?: boolean;
    swap?: boolean;
    multiDrag?: boolean;
    selectedClass?: string;
    autoScroll?: boolean;
    accept?: (context: DragContext) => boolean;
    copyItem?: CopyItem<T>;
    animation?: SortableAnimation;
    placeholder?: SortablePlaceholderOptions;
    dragOverlay?: SortableDragOverlayOptions;
    parent?: SortableParentLocation;
    item?: string;
}
```

## SvelteSortableScope (type, comins-sortable/svelte)

```ts
export interface SvelteSortableScope<T> {
    readonly [svelteScopeBrand]: (item: T) => T;
    cancel(): void;
    destroy(): void;
}
```

## SvelteSortableScopeOptions (type, comins-sortable/svelte)

```ts
export interface SvelteSortableScopeOptions<T> extends Omit<SortableScopeOptions, 'onChange'> {
    onChange?: (change: FrameworkSortableChange<T>) => void;
}
```

## createSortableScope (comins-sortable/svelte)

```ts
export declare function createSortableScope<T>(options?: SvelteSortableScopeOptions<T>): SvelteSortableScope<T>;
```

## sortable (comins-sortable/svelte)

```ts
export declare function sortable<T>(node: HTMLElement, initialOptions: SvelteSortableOptions<T>): SvelteActionReturn<T>;
```

## Sortable (type, comins-sortable)

```ts
export interface Sortable {
    registerArea(element: Element | string, options: VanillaSortableAreaOptions): () => void;
    updateArea(areaId: string, patch: VanillaSortableAreaPatch): void;
    refreshArea(areaId: string): void;
    cancel(): void;
    destroy(): void;
}
```

## VanillaSortableAreaOptions (type, comins-sortable)

```ts
export interface VanillaSortableAreaOptions extends Omit<SortableAreaOptions, 'getItemId' | 'prepareCopy'> {
    getItemId?: (element: Element) => SortableId;
    copyElement?: (source: Element, context: CopyItemContext) => Element;
}
```

## VanillaSortableAreaPatch (type, comins-sortable)

```ts
export type VanillaSortableAreaPatch = Partial<Omit<VanillaSortableAreaOptions, 'areaId'>>;
```

## VanillaSortableOptions (type, comins-sortable)

```ts
export interface VanillaSortableOptions extends VanillaSortableAreaOptions, SortableScopeOptions {
}
```

## createSortable (comins-sortable)

```ts
export declare function createSortable(element: Element | string, options: VanillaSortableOptions): Sortable;
```
