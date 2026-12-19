// 문서 갱신 담당자가 명시적으로 실행하는 배포 전 점검이다. stdio 서버에서는 호출하지 않는다.
import { loadViews } from "../src/bundle";
import { PRODUCTS, SOURCES } from "../src/sources";

for (const name of Object.keys(PRODUCTS)) {
  const response = await fetch(`https://registry.npmjs.org/${name}/latest`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${name}: npm 응답 ${response.status}`);
  const metadata = await response.json() as { name: string; version: string; dist: { integrity: string } };
  const source = SOURCES.find(item => item.package === name && item.version === metadata.version);
  if (!source || metadata.name !== name || metadata.dist.integrity !== source.integrity) {
    process.exitCode = 1;
    console.error(`${name}@${metadata.version}: 원천 목록 또는 무결성 확인 필요`);
    continue;
  }
  const views = loadViews(`bundles/${name}/${source.version}`);
  console.log(`${name}@${source.version} ${views.map(view => view.framework).join(", ")}`);
}
