export type Framework = "react" | "vue" | "svelte" | "vanilla" | "core";

export type Source = {
  package: string;
  version: string;
  framework: Framework;
  commit: string;
  guideCommit?: string;
  tarball: string;
  integrity: string;
  /** 기능 목록에는 미지원으로 남아 있지만 같은 커밋의 가이드가 지원한다고 설명하는 기능. */
  supported?: string[];
};

/** 수록한 버전마다 배포 tarball과 배포 커밋(npm provenance로 확인)을 고정한다. */
export const SOURCES: Source[] = [
  {
    package: "comins-table",
    version: "0.2.3",
    framework: "react",
    commit: "065058b950662b4860fd809f8ad3696d71940aec",
    tarball: "https://registry.npmjs.org/comins-table/-/comins-table-0.2.3.tgz",
    integrity: "sha512-n9A+krA+K/+zZL1YIKjplZBJRtjHGIcT7Sy5gBKAlM6KSszTUUZQu4V44Hy9jTfjoBbysoABSvdeKuSd5r5laQ==",
  },
  {
    package: "comins-table",
    version: "0.2.5",
    framework: "react",
    commit: "cc54205e09decfde7e5958e5a0127faa5e1a8908",
    tarball: "https://registry.npmjs.org/comins-table/-/comins-table-0.2.5.tgz",
    integrity: "sha512-U5zNHvdTtpG60sCaUWHOuLOqssO7t7lJ3Ycr3vuA+3N/5juEbYoDJsx2AWt5k3rWpIa12tubvwMjIlDR7fZT1Q==",
    // 01-quick-start.md의 "서버 렌더링과 hydration"과 CHANGELOG 0.2.4가 지원 범위를 설명한다.
    supported: ["ssr"],
  },
  {
    package: "comins-table",
    version: "0.2.6",
    framework: "react",
    commit: "067c5a51f1c9bb15ff23ad3289265c5c3084e6c6",
    tarball: "https://registry.npmjs.org/comins-table/-/comins-table-0.2.6.tgz",
    integrity: "sha512-T2/+SBKT1W/ZcaZ9DbomkTSPgBMCFR/P93rfjEvuGTZ85gLWIKp09ip2I73t4O8XWG+vuN76bld4zM/l0tdXkA==",
    // 0.2.5와 같은 이유다. 기능 목록만 미지원으로 남아 있다.
    supported: ["ssr"],
  },
  {
    package: "comins-grid-layout",
    version: "0.3.1",
    framework: "react",
    commit: "1878d44ec7d4d7c208f0f8d67daa30f8e77cb389",
    // 0.3.1 구현과 다른 설명을 고친 문서 전용 커밋. 홈페이지도 이 커밋을 쓴다.
    guideCommit: "2c8aa95b676b6dcf817a6434acea77aedafe6523",
    tarball: "https://registry.npmjs.org/comins-grid-layout/-/comins-grid-layout-0.3.1.tgz",
    integrity: "sha512-No6VYzaymDNb0N+lnBhWHeZG6WTSV3ZY+mugFovQW0KoiN69RAb+8c6vrcrSAupbsRMkvjJqzSAH97cPUWIHnA==",
  },
  {
    package: "comins-sortable",
    version: "0.1.8",
    framework: "react",
    commit: "8614cf34a3404d52af542363e19d3ab4efb301b3",
    // 0.1.8 구현과 다른 설명을 고친 마지막 문서 전용 커밋. 다음 커밋부터는 배포 전 소스가 섞인다.
    guideCommit: "58481377f8e743652e3a0429531033ec3afe042c",
    tarball: "https://registry.npmjs.org/comins-sortable/-/comins-sortable-0.1.8.tgz",
    integrity: "sha512-2u6akDKtQR0vs/1mBs3Ep0CJKFo8XLzNjE+m5cFNAezLV+lWgEedKRfRd75pCLotKwjFBT3lNWc36blz4On5uA==",
  },
  {
    package: "comins-sortable",
    version: "0.1.9",
    framework: "react",
    commit: "7c1c5432ccea62bbf856b7fcbfb3521adb1386ac",
    tarball: "https://registry.npmjs.org/comins-sortable/-/comins-sortable-0.1.9.tgz",
    integrity: "sha512-bnQiDgfV3pWdjMWX7SmMWUS4etIB04Fpc/MOoutFuie/rTblUVVmk6c3+IXrA/Wy2BspwWfqp51c4OmcogH2jg==",
  },
  {
    package: "comins-capture",
    version: "0.0.2",
    framework: "react",
    // 배포 직후 설치 예제를 0.0.2로 바로잡은 문서 전용 후속 커밋.
    guideCommit: "8feb196357d6c49033c748c086e99fec12ea2e48",
    commit: "79a40ad8384aa6bacfef25ed231051b98a68946d",
    tarball: "https://registry.npmjs.org/comins-capture/-/comins-capture-0.0.2.tgz",
    integrity: "sha512-B53in/GfK3me6tJWC4JHQfe2tK7ephWF0VPuB6AHkVgL+IgRRg0/fJhaJgp4QGdoLZahUiNDvCgObld0AzccPA==",
  },
  {
    package: "comins-table",
    version: "0.2.7",
    framework: "react",
    commit: "aabcc4a51f4acf2f1d6a53239d92922fc6b3d29f",
    tarball: "https://registry.npmjs.org/comins-table/-/comins-table-0.2.7.tgz",
    integrity: "sha512-LZ58NSsKWUwaz/ExaTOMe9CY6eIWQnmXTSnJV5UFGUJ4kH+zN0TLWXqDw1U7otrGnGZbDFjmW3taFiMY0cxRzw==",
  },
  {
    package: "comins-grid-layout",
    version: "0.3.2",
    framework: "react",
    commit: "60d0beff3baa0f4f02578f9850dfaa7b42d7529a",
    tarball: "https://registry.npmjs.org/comins-grid-layout/-/comins-grid-layout-0.3.2.tgz",
    integrity: "sha512-XCM1j3p8h7VFE3Z22qLIfdaZL2T3KsQhaoiuzKOKFdKBvr7JWCcmKTOT26G3vaV8brgDy+X78MZtN2E8D+Q60g==",
  },
  {
    package: "comins-sortable",
    version: "0.1.10",
    framework: "react",
    commit: "5e92a1bc73c762c2594bc0423672788d36492e0a",
    tarball: "https://registry.npmjs.org/comins-sortable/-/comins-sortable-0.1.10.tgz",
    integrity: "sha512-x935HZk817oFyI4VXGesGZg0ykcR0fj0F+EJ7hvdcPYLtqbZcAmfQ+MvZ3YRUBeXRuf5P6x9ovVmmZbu5Xl6+Q==",
  },
  {
    package: "comins-capture",
    version: "0.0.3",
    framework: "react",
    commit: "5f1580e91ced9a4d9c2634a1b7bc35cd67f5249a",
    tarball: "https://registry.npmjs.org/comins-capture/-/comins-capture-0.0.3.tgz",
    integrity: "sha512-ixXkIo9/px1vKxGuQP6ssBTt4i2Cs4zXitZ5Nj1Oqqt/Pg7bcJTCDaUJp3E19xgmTKE5POTL/tOsVrLmECUCQg==",
  },
];

// 루트가 가리키는 어댑터는 제품마다 다르다. 목록에 없는 진입점은 해당 문맥에 노출하지 않는다.
type Profile = {
  directory: string;
  entries: Partial<Record<Framework, string[]>>;
};
export const PRODUCTS: Record<string, Profile> = {
  "comins-table": { directory: "data-table", entries: { react: [".", "./core", "./xlsx", "./clipboard", "./selection"] } },
  "comins-sortable": {
    directory: "sortable",
    entries: {
      react: ["./react", "./core"], vue: ["./vue", "./core"], svelte: ["./svelte", "./core"],
      vanilla: [".", "./core"], core: ["./core"],
    },
  },
  "comins-grid-layout": {
    directory: "grid-layout",
    entries: { react: [".", "./react", "./core"], vue: ["./vue", "./core"], core: ["./core"] },
  },
  "comins-capture": {
    directory: "capture",
    entries: { react: ["."], vue: ["."], vanilla: ["."], svelte: ["."] },
  },
};

export function frameworks(name: string): Framework[] {
  return Object.keys(PRODUCTS[name]!.entries) as Framework[];
}

export function apiFile(name: string, framework: Framework): string {
  return framework === "react" || name === "comins-capture" ? "api.json" : `api-${framework}.json`;
}
