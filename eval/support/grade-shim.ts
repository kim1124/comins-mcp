// comins-table을 그대로 내보내되, CominsTable에 실제로 전달된 props를 기록한다.
// @ts-nocheck
import { createElement } from "react";
import { CominsTable as Original } from "comins-table-original";

export * from "comins-table-original";

const SKIP = new Set(["data", "children", "ref"]);

function findPivot(value, path, seen, found) {
  if (typeof value === "string") {
    if (/^pivot/i.test(value)) found.add(`${path}=${value}`);
    return;
  }
  if (value === null || typeof value !== "object" || seen.has(value) || "$$typeof" in value) return;
  seen.add(value);
  for (const [key, child] of Object.entries(value)) {
    if ((path === "" && SKIP.has(key)) || path === "rowGrouping.groups") continue;
    const next = path === "" ? key : `${path}.${key}`;
    if (!Array.isArray(value) && /pivot/i.test(key)) found.add(next);
    // 표시 문자열과 앱이 정한 이름은 API 사용이 아니다.
    if (["label", "field", "id", "className"].includes(key)) continue;
    findPivot(child, next, seen, found);
  }
}

export function CominsTable(props) {
  const usage = (window.__cominsUsage ??= { renders: 0, props: [], pivot: [] });
  const pivot = new Set(usage.pivot);
  findPivot(props, "", new Set(), pivot);
  usage.renders += 1;
  usage.props = [...new Set([...usage.props, ...Object.keys(props).filter((key) => props[key] !== undefined)])];
  usage.pivot = [...pivot];
  return createElement(Original, props);
}
