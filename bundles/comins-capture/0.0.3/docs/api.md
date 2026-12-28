# comins-capture 0.0.3 API 선언

괄호 안은 import할 수 있는 진입점이다. `type`은 `import type`으로 가져온다. `internal`로 표시한 타입은 공개 타입이 참조하지만 앱에서 import할 수 없다.

## BlobOptions (type, comins-capture)

```ts
export type BlobOptions = (SvgOptions & {
    format: 'svg';
    quality?: never;
}) | (RasterOptions & ({
    format?: 'png';
    quality?: never;
} | {
    format: 'jpeg' | 'webp';
    quality?: number;
}));
```

## CaptureError (comins-capture)

```ts
/** Public typed failure. Never retains a cause or source content. */
export declare class CaptureError extends Error {
    readonly code: CaptureErrorCode;
    readonly stage: CaptureStage;
    readonly diagnostics: readonly Diagnostic[];
    constructor(code: CaptureErrorCode, stage: CaptureStage);
}
```

## CaptureErrorCode (type, comins-capture)

```ts
export type CaptureErrorCode = 'INVALID_TARGET' | 'INVALID_OPTIONS' | 'UNSUPPORTED_ENVIRONMENT' | 'UNSUPPORTED_CONTENT' | 'NETWORK_DISABLED' | 'RESOURCE_FAILED' | 'RESOURCE_UNVERIFIABLE' | 'OUTPUT_LIMIT' | 'FORMAT_UNSUPPORTED' | 'OUTPUT_MISMATCH' | 'SOURCE_CHANGED' | 'ABORTED' | 'TIMEOUT' | 'DISPOSED' | 'BUSY' | 'ENGINE_FAILED';
```

## CaptureOptions (type, comins-capture)

```ts
export type CaptureOptions = PipelineOptions;
```

## CaptureOptions (internal)

```ts
export interface CaptureOptions extends OperationOptions {
    exclude?: readonly string[];
    ready?: (context: {
        signal: AbortSignal;
    }) => Promise<void>;
    resources?: ResourceOptions;
}
```

## CaptureOutput (type, comins-capture)

```ts
export interface CaptureOutput<T> {
    readonly value: T;
    readonly meta: OutputMeta;
}
```

## CaptureSnapshot (type, comins-capture)

```ts
export type CaptureSnapshot = InternalSnapshot;
```

## CaptureStage (type, comins-capture)

```ts
export type CaptureStage = Diagnostic['stage'];
```

## CaptureTarget (type, comins-capture)

```ts
/** Initial public surface: a connected static HTML subtree, with fail-closed preparation. */
export type CaptureTarget = HTMLElement;
```

## CropOptions (type, comins-capture)

```ts
export type CropOptions = Readonly<Rect>;
```

## Diagnostic (type, comins-capture)

```ts
export interface Diagnostic {
    code: string;
    stage: 'prepare' | 'capture' | 'output';
    message: string;
}
```

## InternalSnapshot (internal)

```ts
export interface InternalSnapshot {
    readonly meta: SnapshotMeta;
    toSvg(options?: SvgOptions): Promise<CaptureOutput<string>>;
    toCanvas(options?: RasterOptions): Promise<CaptureOutput<HTMLCanvasElement>>;
    toBlob(options?: BlobOptions): Promise<CaptureOutput<Blob>>;
    dispose(): void;
}
```

## LayoutOptions (internal)

```ts
export interface LayoutOptions<S = RasterSize | SvgSize> {
    crop?: CropOptions;
    size?: S;
    fit?: 'contain' | 'cover' | 'stretch';
    align?: {
        x: number;
        y: number;
    };
    background?: string | null;
}
```

## Margins (type, comins-capture)

```ts
export interface Margins {
    top: number;
    right: number;
    bottom: number;
    left: number;
}
```

## NetworkPolicy (type, comins-capture)

```ts
export type NetworkPolicy = 'deny' | 'same-origin' | {
    origins: readonly string[];
};
```

## OperationOptions (internal)

```ts
export interface OperationOptions {
    signal?: AbortSignal;
    timeoutMs?: number;
}
```

## OutputMeta (type, comins-capture)

```ts
export interface OutputMeta extends SnapshotMeta {
    readonly width: number;
    readonly height: number;
    readonly unit: 'px' | 'css-px' | 'mm';
    readonly cropRect?: Readonly<Rect>;
    readonly watermarkRect?: Readonly<Rect>;
    readonly mime: string | null;
    readonly contentRect: Readonly<Rect>;
}
```

## PaperName (type, comins-capture)

```ts
export type PaperName = 'A3' | 'A4' | 'A5' | 'B3' | 'B4' | 'B5';
```

## PaperOptions (type, comins-capture)

```ts
export interface PaperOptions {
    standard?: 'ISO' | 'JIS';
    orientation?: 'portrait' | 'landscape';
    ppi?: number;
}
```

## PaperSize (internal)

```ts
interface PaperSize {
    kind: 'paper';
    name: PaperName;
    system?: 'iso' | 'jis';
    orientation?: 'portrait' | 'landscape';
    marginMm?: Margins;
}
```

## RasterOptions (type, comins-capture)

```ts
export type RasterOptions = OperationOptions & LayoutOptions<RasterSize> & {
    watermark?: WatermarkOptions | null;
};
```

## RasterSize (type, comins-capture)

```ts
export type RasterSize = {
    kind: 'scale';
    value: number | 'device';
} | {
    kind: 'pixels';
    width: number;
    height: number;
} | (PaperSize & {
    ppi?: number;
});
```

## Rect (type, comins-capture)

```ts
export interface Rect extends Size {
    x: number;
    y: number;
}
```

## ResourceKind (type, comins-capture)

```ts
export type ResourceKind = 'image' | 'font';
```

## ResourceOptions (type, comins-capture)

```ts
export interface ResourceOptions {
    network?: NetworkPolicy;
    credentials?: 'omit' | 'same-origin';
    resolve?: (request: {
        resourceRef: string;
        kind: ResourceKind;
        url: string;
        signal: AbortSignal;
    }) => Promise<Blob | undefined>;
}
```

## Size (type, comins-capture)

```ts
/** Engine-independent public geometry and resource policy types. */
export interface Size {
    width: number;
    height: number;
}
```

## SnapshotMeta (type, comins-capture)

```ts
export interface SnapshotMeta extends Verification {
    readonly snapshotId: string;
    readonly capturedDpr: number;
    readonly sourceRect: Readonly<Rect>;
    readonly startedAt: number;
    readonly completedAt: number;
}
```

## SvgOptions (type, comins-capture)

```ts
export type SvgOptions = OperationOptions & Omit<LayoutOptions<SvgSize>, 'crop'> & {
    crop?: never;
    watermark?: WatermarkOptions | null;
};
```

## SvgSize (type, comins-capture)

```ts
export type SvgSize = {
    kind: 'css';
    width: number;
    height: number;
} | PaperSize;
```

## Verification (internal)

```ts
export interface Verification {
    status: 'complete';
    diagnostics: readonly Diagnostic[];
}
```

## WatermarkBase (internal)

```ts
interface WatermarkBase {
    readonly position?: WatermarkPosition;
    readonly insetRatio?: number;
    readonly opacity?: number;
}
```

## WatermarkOptions (type, comins-capture)

```ts
export type WatermarkOptions = WatermarkBase & ({
    readonly kind: 'text';
    readonly text: string;
    readonly fontSizeRatio?: number;
    readonly color?: string;
} | {
    readonly kind: 'image';
    readonly source: Blob;
    readonly widthRatio?: number;
});
```

## WatermarkPosition (type, comins-capture)

```ts
export interface WatermarkPosition {
    readonly x: number;
    readonly y: number;
}
```

## capture (comins-capture)

```ts
/** Import-safe in SSR; DOM inspection and the engine load only when called. */
export declare function capture(target: CaptureTarget, options?: CaptureOptions): Promise<CaptureSnapshot>;
```

## paperSize (comins-capture)

```ts
export declare function paperSize(name: PaperName, options?: PaperOptions): Size;
```
