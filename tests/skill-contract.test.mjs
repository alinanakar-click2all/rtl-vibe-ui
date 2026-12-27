import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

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
  const guide = read(design);
  const links = [...guide.matchAll(/\]\(([^)#]+)\)/g)];
  assert.ok(links.length);
  for (const [, path] of links) {
    const target = new URL(path, new URL(design, root));
    assert.ok(target.href.startsWith(root.href));
    assert.ok(readFileSync(target, "utf8").trim());
  }
});

test("offline preview ships the declared WOFF2, face and redistribution notice", () => {
  const font = manifest.previewFont;
  const bytes = readFileSync(new URL(font.file, root));
  assert.equal(bytes.toString("ascii", 0, 4), "wOF2");
  assert.equal(bytes.readUInt32BE(8), bytes.length);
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
  const ids = new Set(cases.map(c => c.id));
  for (const id of ["FA", "AR", "MAP", "EMPTY", "DATA", "TOOL", "QUEUE", "TABS", "STALE", "MIXED"]) {
    assert.ok(ids.has(id), "Missing regression case " + id);
  }
  assert.equal(ids.size, cases.length);
  assert.ok(cases.some(c => !c.input.target.trim()));
  for (const key of Object.keys(manifest.prompts)) {
    assert.ok(cases.some(c => c.prompt === key && c.input.target.trim()), key);
  }
  for (const { id, prompt, input, expect, reject } of cases) {
    assert.ok(id.trim() && expect.trim() && reject.trim());
    assert.equal(input.target.trim() === "", id === "EMPTY", id);
    assert.ok(Object.hasOwn(manifest.prompts, prompt), id);
    assert.ok(manifest.inputs.required.mode.includes(input.mode), id);
    assert.equal(input.mode === "review", prompt === "review", id);
  }
});
