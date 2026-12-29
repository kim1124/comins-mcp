import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { loadViews, sha256, type Manifest } from "../src/bundle.ts";
import { SOURCES } from "../src/sources.ts";

const ROUTINE_LICENSES = new Set(["MIT", "MIT-0", "ISC", "0BSD", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0"]);
// Canonical MIT text used by MCP and the reviewed bundles pinned in SOURCES.
const COMINS_MIT = "24f09373e9bf47913dd52969e3b96fb91bc631d3444dfa07e06b38c99ca12b3d";
const CAPTURE_MIT = "c2bc49154882be5c4bfdb7b1a132acfbace09a17a5654d36f65cfebae2b56161";
const BUNDLE_FILES = /^(?:sections\.json|api(?:-[a-z]+)?\.json|docs\/(?:LICENSE|[0-9a-z-]+(?:\.[0-9]+)*\.md))$/;
const PUBLIC_BUNDLES = new Map(SOURCES.map(source => [`bundles/${source.package}/${source.version}`, source]));

export type PackageManifest = {
  name: string;
  version: string;
  license: string;
  files: string[];
  bin: { "comins-mcp": string };
  dependencies: Record<string, string>;
};

export const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, "utf8")) as T;

export function fileList(root: string): string[] {
  return readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    if (entry.isFile()) return [entry.name];
    if (!entry.isDirectory()) throw new Error("package entry is not a regular file");
    return fileList(path.join(root, entry.name)).map(file => `${entry.name}/${file}`);
  }).sort();
}

export function verifyPackageEntries(packFiles: string[], archiveEntries: string[], manifest: PackageManifest): void {
  const roots = ["dist", "bundles", "CHANGELOG.md", "docs/ko/README.md"];
  const implicit = ["package.json", "LICENSE", "README.md"];
  if (manifest.files.length !== roots.length || !roots.every(root => manifest.files.includes(root)) ||
      manifest.bin["comins-mcp"] !== "dist/server.js" ||
      packFiles.length !== new Set(packFiles).size ||
      JSON.stringify([...archiveEntries].sort()) !== JSON.stringify(packFiles.map(file => `package/${file}`).sort()) ||
      !packFiles.every(file => implicit.includes(file) || file === "CHANGELOG.md" || file === "docs/ko/README.md" ||
        /^dist\/[a-z0-9-]+\.js$/.test(file) ||
        [...PUBLIC_BUNDLES.keys()].some(dir => file.startsWith(`${dir}/`) &&
          (file === `${dir}/manifest.json` || BUNDLE_FILES.test(file.slice(dir.length + 1))))) ||
      ![...implicit, manifest.bin["comins-mcp"], ...roots].every(root =>
        packFiles.some(file => file === root || file.startsWith(`${root}/`)))) {
    throw new Error("package boundary check failed");
  }
}

export function verifyArtifactLicenses(root: string, manifest: PackageManifest): void {
  if (manifest.license !== "MIT" || sha256(readFileSync(path.join(root, "LICENSE"))) !== COMINS_MIT) {
    throw new Error("package license check failed");
  }
  for (const [dir, source] of PUBLIC_BUNDLES) {
    const bundle = path.join(root, dir);
    const record = readJson<Manifest>(path.join(bundle, "manifest.json"));
    const licensed = source.package === "comins-capture" ? CAPTURE_MIT : COMINS_MIT;
    if (record.files["docs/LICENSE"] !== licensed ||
        JSON.stringify(fileList(bundle)) !== JSON.stringify(["manifest.json", ...Object.keys(record.files)].sort())) {
      throw new Error("bundle license or file inventory check failed");
    }
    loadViews(bundle);
  }
}

export function verifyConsumerLicenses(root: string, sourceRoot: string): void {
  const locked = runtimeDependencies(path.join(sourceRoot, "package-lock.json"), false);
  const installed = runtimeDependencies(path.join(root, "package-lock.json"), true);
  if (JSON.stringify(locked) !== JSON.stringify(installed)) throw new Error("runtime license inventory differs");
  for (const [entry, version, , license] of installed) {
    const actual = readJson<{ version: string; license: string }>(path.join(root, entry, "package.json"));
    if (actual.version !== version || actual.license !== license) throw new Error("installed license metadata differs");
  }
}

function runtimeDependencies(lockFile: string, consumer: boolean): [string, string, string, string][] {
  const lock = readJson<{ packages: Record<string, { dev?: boolean; version?: string; integrity?: string; license?: string }> }>(lockFile);
  return Object.entries(lock.packages).filter(([key, value]) => key && !value.dev && !(consumer && key === "node_modules/comins-mcp"))
    .sort(([a], [b]) => a.localeCompare(b)).map(([key, { version, integrity, license }]) => {
      if (!/^node_modules\/(?:@?[a-z0-9._-]+\/)*[a-z0-9._-]+$/.test(key) || key.split("/").includes("..") ||
          !version || !integrity || !license || !ROUTINE_LICENSES.has(license)) {
        throw new Error("runtime license review required");
      }
      return [key, version, integrity, license];
    });
}

type Finding = {
  RuleID: string; File: string; StartLine: number; EndLine: number; Match: string; Secret: string; SymlinkFile: string;
};

// The pinned detector labels these exact package-manifest checksum fields as generic API keys.
// Only independently rehashed bundle bytes can explain a redacted finding.
export function isBundleChecksumFinding(root: string, finding: Finding): boolean {
  const dir = path.posix.dirname(finding.File);
  if (!PUBLIC_BUNDLES.has(dir) || path.posix.basename(finding.File) !== "manifest.json" ||
      finding.RuleID !== "generic-api-key" || finding.SymlinkFile !== "" || finding.Secret !== "REDACTED" ||
      !Number.isSafeInteger(finding.StartLine) || finding.StartLine < 1 || finding.StartLine !== finding.EndLine) return false;
  const file = path.join(root, finding.File);
  const raw = readFileSync(file, "utf8");
  const field = /^ +"([a-zA-Z0-9/.-]+)": "([a-f0-9]{64})",?$/.exec(raw.split(/\r?\n/)[finding.StartLine - 1] ?? "");
  if (!field) return false;
  const [, name, digest] = field;
  const manifest = JSON.parse(raw) as Manifest;
  return BUNDLE_FILES.test(name) && Object.hasOwn(manifest.files, name) && manifest.files[name] === digest &&
    finding.Match === `${path.posix.basename(name)}": "REDACTED"` &&
    sha256(readFileSync(path.join(root, dir, name))) === digest;
}

export function scanPackage(root: string, report: string): void {
  const env = { PATH: process.env.PATH };
  const version = spawnSync("gitleaks", ["version"], { encoding: "utf8", env });
  if (version.status !== 0 || version.stdout.trim() !== "8.30.1") throw new Error("package scanner unavailable");
  const scan = spawnSync("gitleaks", [
    "dir", ".", "--redact=100", "--ignore-gitleaks-allow", "--no-banner",
    "--exit-code", "21", "--report-format", "json", "--report-path", report,
  ], { cwd: root, stdio: "ignore", env });
  if (scan.status === 0) return;
  if (scan.status === 21) {
    const findings = readJson<Finding[]>(report);
    if (findings.length > 0 && findings.every(finding => isBundleChecksumFinding(root, finding))) return;
  }
  throw new Error("package sensitive-data check failed");
}
