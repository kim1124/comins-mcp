import { existsSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

const PUBLIC_METADATA = "https://registry.npmjs.org/comins-mcp";

export function matchesPublicMaintainer(metadata, name, email) {
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(name ?? "") ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email ?? "") ||
      metadata?.name !== "comins-mcp") return false;

  const latest = metadata["dist-tags"]?.latest;
  const published = latest && metadata.versions?.[latest];
  const matches = (maintainers) => Array.isArray(maintainers) && maintainers.length === 1 &&
    maintainers[0]?.name === name && typeof maintainers[0].email === "string" &&
    maintainers[0].email.toLowerCase() === email.toLowerCase();
  return published?.name === metadata.name && published.version === latest &&
    matches(metadata.maintainers) && matches(published.maintainers);
}

async function check() {
  const name = process.env.COMINS_NPM_PUBLIC_NAME;
  const email = process.env.COMINS_NPM_PUBLIC_EMAIL;
  if (!name || !email) throw new Error("approved identity unavailable");
  const response = await fetch(PUBLIC_METADATA, {
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok || !matchesPublicMaintainer(await response.json(), name, email)) {
    throw new Error("current public identity mismatch");
  }
}

if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    await check();
    console.log("npm-public-identity-check: passed");
  } catch {
    console.error("npm-public-identity-check: failed");
    process.exitCode = 1;
  }
}
