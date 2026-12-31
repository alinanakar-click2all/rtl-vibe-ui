import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const files = new Map()
function read(path) {
  assert.match(path, /^(skills\/rtl-vibe-ui|docs|browser-check)\/[a-zA-Z0-9_./-]+$/)
  assert(!path.includes('..'))
  if (!files.has(path)) files.set(path, readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
  return files.get(path)
}

// Single-line, always-quoted CSV. A located anchor is not evidence of a passing run.
function csv(name, width) {
  return read('docs/verification-1.3.1/' + name + '.csv').trimEnd().split(/\r?\n/).map((line, i) => {
    const fields = [...line.matchAll(/"((?:[^"]|"")*)"/g)]
    assert.equal(fields.map(m => m[0]).join(','), line, name + ' line ' + (i + 1))
    assert.equal(fields.length, width)
    assert(fields.every(m => m[1].trim()))
    return fields.map(m => m[1].replaceAll('""', '"'))
  }).slice(1)
}

test('275 original capability titles have distinct criteria and traceable evidence or manual checks', () => {
  const rows = csv('ledger', 11)
  const counts = {graphics:5, motion:10, responsive:10, dashboard:15, forms:20, navigation:20,
    report:20, identity:25, communication:30, archive:35, calendar:40, office:45}
  const ids = Object.entries(counts).flatMap(([key,n]) =>
    Array.from({length:n}, (_,i) => key + '-' + String(i+1).padStart(2,'0')))
  assert.deepEqual(rows.map(row => row[0]), ids)
  // Original audit order and titles, stripping the decorative star.
  const titles = rows.map(([id,title]) => id + ' ' + title).join('\n')
  assert.equal(createHash('sha256').update(titles).digest('hex'),
    '1ac3a1c2e96ddc0fb25116928bd8229ccb7ef928eeb0e2a9b7f5df3b1c4248ea')
  assert.equal(new Set(rows.map(row => row[9])).size, 275)
  for (const [id,,level,scope,guide,source,anchor,suite,marker,criterion,review] of rows) {
    assert(['نمونهٔ محلی','شبیه‌سازی','شاهد ارزیابی','راهنمای تصمیم'].includes(level), id)
    assert.match(scope, /\p{Script=Arabic}/u, id)
    assert.match(criterion, /\p{Script=Arabic}/u, id)
    assert.match(guide, /^skills\/rtl-vibe-ui\/references\//)
    assert(read(guide).trim() && read(review).trim(), id)
    assert(read(source).includes(anchor), id + ' ' + source + ' ' + anchor)
    if (suite === 'دستی') assert.equal(marker, '-', id)
    else {
      assert.match(suite, /^browser-check\//)
      assert.notEqual(marker, '-', id)
      assert(read(suite).includes(marker), id + ' ' + suite + ' ' + marker)
    }
  }
})

test('25 legacy topics retain a guide route and a provenance limitation', () => {
  const rows = csv('legacy', 5)
  assert.equal(rows.length, 25)
  assert.equal(new Set(rows.map(row => row[0])).size, 25)
  for (const [name,,guide,anchor,limit] of rows) {
    assert(read(guide).includes(anchor), name)
    assert.match(limit, /بدون اثبات منشأ/)
  }
})
