import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const root = new URL("../skills/rtl-vibe-ui/", import.meta.url);
function read(path) {
  const url = new URL(path, root);
  assert.ok(url.href.startsWith(root.href), path);
  return readFileSync(url, "utf8").trim();
}
const manifest = JSON.parse(read("manifest.json"));

test("the design guide and its dependencies resolve inside an installed skill", () => {
  const design = "references/10-design-intelligence.md";
  assert.ok(read(manifest.entrypoint).includes("](" + design + ")"));
  const visual = "references/11-visual-direction.md";
  assert.ok(read(design).includes("](" + visual.slice("references/".length) + ")"));
  for (const guide of [design, visual]) {
    for (const [, path] of read(guide).matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
      const target = new URL(path, new URL(guide, root));
      assert.ok(target.href.startsWith(root.href));
      assert.ok(readFileSync(target, "utf8").trim());
    }
  }
});

test("offline preview ships the declared WOFF2, face and redistribution notice", () => {
  const font = manifest.previewFont;
  const bytes = readFileSync(new URL(font.file, root));
  assert.equal(bytes.toString("ascii", 0, 4), "wOF2");
  assert.equal(bytes.readUInt32BE(8), bytes.length);
  const decision = readFileSync(new URL("../docs/decisions/0002-preview-font.md", import.meta.url), "utf8");
  const digest = decision.match(/^[A-Fa-f0-9]{64}$/m)?.[0];
  assert.ok(digest, "ADR 0002 must identify the approved preview font");
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest.toLowerCase(),
    "Review the bundled font and ADR 0002 together when upgrading");
  const css = read(font.stylesheet);
  assert.ok(css.includes(font.family));
  const src = css.match(/url\("([^"]+)"\)/)[1];
  assert.equal(new URL(src, new URL(font.stylesheet, root)).href, new URL(font.file, root).href);
  assert.ok(read(font.license).includes("SIL Open Font License, Version 1.1"));
});

test("installed templates and example match skill metadata and input contract", () => {
  const header = read(manifest.entrypoint).split(/^---\s*$/m)[1];
  assert.equal(header.match(/^name: (\S+)/m)[1], manifest.name);
  assert.equal(header.match(/^  version: "([^"]+)"/m)[1], manifest.version);
  for (const path of Object.values(manifest.prompts)) {
    assert.ok(read(path).split("\n")[0].includes(manifest.promptVersion), path);
  }
  const example = read(manifest.example);
  const input = JSON.parse(example.split("```json")[1].split("```")[0]);
  assert.ok(manifest.inputs.required.mode.includes(input.mode));
  assert.ok(input.target.trim());
  for (const field of manifest.outputs) assert.ok(example.includes("**" + field + "**"), field);
});

test("evals route to packaged prompts and include negative inputs", () => {
  const cases = JSON.parse(read(manifest.evals));
  const ids = new Set();
  for (const [index, item] of cases.entries()) {
    const id = item.id;
    assert.ok(typeof id === "string" && id.trim(), `evals[${index}].id must be nonempty`);
    assert.ok(!ids.has(id), `Duplicate eval ID ${id} at index ${index}`);
    ids.add(id);
    for (const field of ["expect", "reject"]) {
      assert.ok(typeof item[field] === "string" && item[field].trim(), `${id}.${field} must be nonempty`);
    }
  }
  for (const id of ["FA", "AR", "MAP", "EMPTY", "DATA", "TOOL", "QUEUE", "TABS", "STALE", "MIXED",
    "RATE", "DRAFT", "DIALS", "INHERIT", "PLOT", "BRIEF", "CUES", "COPY",
    "BASELINE", "LIVEFORM", "PUBLIC", "LCP", "INP", "CLS", "WINDOW", "JUMP",
    "BOUNDARY", "FIXTURE", "PARTS", "SWITCH", "HIDDENERR", "DISABLED",
    "PIXELS", "ROUNDTRIP", "REVERSE", "CANCEL", "STAGGER", "TAP", "KEYBOARD",
    "TARGET", "OUTPUT", "GAP", "PROBE", "DISCOVERY", "ASYNC",
    "WRONGERROR", "ORACLE", "CONDITIONAL", "DIAGNOSTIC", "DEPTH", "BOOLEAN",
    "FLAKY", "RETRIES", "MUTANTS", "FLAGS", "PROPERTY", "SHRINK",
    "FUZZ", "REPLAY", "GROUPSIZE", "PAGEEDGE", "PARTITION", "DECISION",
    "BRANCHES", "SHORTCIRCUIT", "EVIDENCE", "SPEECH", "RECOVER", "GOVERN", "EXPERIMENT",
    "COMPOSEINPUT", "TOKENMOVE", "PREFILL", "DRAFTSTATUS", "HANDOFF", "TREELOCALE",
    "ARTCHOICE", "CONCEPTS", "CLICHES", "CRITIQUE", "VISUALDELTA", "CROPS",
    "MOTIONPROFILE", "PERSIANREVEAL", "SPRINGCANCEL", "SALESBARS", "MOTIONCOST", "SPATIAL",
    "CONTAINERFIT", "MOBILELOOP", "REACHMAP", "DENSECOMPARE",
    "METRICSCOPE", "DASHGRID", "PERSIANKPI", "PLOTCHECK",
    "BRANCHFORM", "LINEKEY", "BULKENTRY", "APPROVALVERSION",
    "NAVTREE", "NAVSCOPE", "NAVRETURN", "NAVCOMMAND"]) {
    assert.ok(ids.has(id), "Missing regression case " + id);
  }
  for (const { id, prompt, input } of cases) {
    assert.equal(typeof input?.target, "string", `${id}.input.target must be text`);
    assert.equal(input.target.trim() === "", id === "EMPTY", `${id}.input.target emptiness`);
    assert.ok(Object.hasOwn(manifest.prompts, prompt), `${id}.prompt must exist in the manifest`);
    assert.ok(manifest.inputs.required.mode.includes(input.mode), `${id}.input.mode is unsupported`);
    assert.equal(input.mode === "review", prompt === "review", `${id}.prompt and input.mode disagree`);
  }
  for (const key of Object.keys(manifest.prompts)) {
    assert.ok(cases.some(c => c.prompt === key && c.input.target.trim()), `Missing populated case for ${key}`);
  }
});
