import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const sourceUrl = new URL('../src/components/StatusBadge.tsx', import.meta.url)

test('status badges use a glass surface and preserve semantic state colors', async () => {
  const source = await readFile(sourceUrl, 'utf8')
  const styles = source.match(/const STATUS_STYLE: Record<AreaStatus, string> = \{([\s\S]*?)\n\}/)?.[1]

  assert.ok(styles, 'status styles should be defined')
  assert.match(styles, /Tersedia: '[^']*--color-ok-bg[^']*--color-ok/)
  assert.match(styles, /'Hampir Penuh': '[^']*--color-warn-bg[^']*--color-warn/)
  assert.match(styles, /Penuh: '[^']*--color-full-bg[^']*--color-full/)
  assert.match(source, /backdrop-blur-\[3px\].*backdrop-saturate-150/)
})
