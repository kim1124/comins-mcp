export type Source = {
  package: string;
  version: string;
  framework: "react";
  commit: string;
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
];
