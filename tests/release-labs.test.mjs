import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const skill = 'skills/rtl-vibe-ui/';

test('release metadata and packaged guides stay discoverable', () => {
  const {version} = JSON.parse(read(skill + 'manifest.json'));
  assert.ok(read('CHANGELOG.md').includes('## [' + version + ']'));
  assert.ok(read('README.md').includes('rtl-vibe-ui-' + version + '.zip'));
  for (const file of readdirSync(new URL(skill + 'references/', root))) {
    assert.ok(read(skill + 'SKILL.md').includes(file), file);
  }
});

test('both landing pages list every interactive lab and the purchasing exercise', () => {
  const entries = readdirSync(new URL(skill + 'examples/', root))
    .filter(name => name.endsWith('-lab.html') || name === 'organization.html');
  assert.ok(entries.length >= 14);
  for (const name of entries) {
    for (const page of ['site/index.html', 'site/en.html', 'README.md']) {
      assert.ok(read(page).includes('examples/' + name), page + ' ' + name);
    }
    const file = skill + 'examples/' + name;
    for (const [, path] of read(file).matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) {
      const url = new URL(path, new URL(file, root));
      assert.ok(url.href.startsWith(new URL(skill, root).href) && existsSync(url), file + ' ' + path);
    }
  }
});
