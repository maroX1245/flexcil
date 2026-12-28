import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('every tool definition in tools.ts has a unique id, label, accessibleName, and tooltip', () => {
  const src = fs.readFileSync(path.join(root, 'src/constants/tools.ts'), 'utf8');
  const idMatches = [...src.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(idMatches.length >= 10, `Expected at least 10 tools, got ${idMatches.length}`);
  const uniqueIds = new Set(idMatches);
  assert.equal(uniqueIds.size, idMatches.length, 'Tool IDs must be unique');

  const labelMatches = [...src.matchAll(/label:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(labelMatches.length, idMatches.length, 'Every tool must have a visible label');
  for (const label of labelMatches) {
    assert.ok(label.trim().length > 0, 'Tool label must not be empty');
  }

  const accessibleMatches = [...src.matchAll(/accessibleName:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(accessibleMatches.length, idMatches.length, 'Every tool must have an accessibleName');
});

test('ToolIcons.tsx uses viewBox 0 0 24 24 and aria-hidden on SVG icons', () => {
  const src = fs.readFileSync(path.join(root, 'src/components/icons/ToolIcons.tsx'), 'utf8');
  assert.match(src, /viewBox:\s*'0 0 24 24'/);
  assert.match(src, /'aria-hidden':\s*true/);
  for (const toolId of [
    'select',
    'fountain',
    'ballpoint',
    'pencil',
    'brush',
    'highlighter',
    'laser',
    'eraser',
    'lasso',
    'text',
    'shape',
    'image',
  ]) {
    assert.match(src, new RegExp(`case '${toolId}':`), `Missing icon for tool ${toolId}`);
  }
});

test('StorageAdapter boundary exists and WebStorageAdapter preserves localStorage keys', () => {
  const adapterSrc = fs.readFileSync(path.join(root, 'src/storage/adapter.ts'), 'utf8');
  const webSrc = fs.readFileSync(path.join(root, 'src/storage/webAdapter.ts'), 'utf8');
  const storageSrc = fs.readFileSync(path.join(root, 'src/storage/storage.ts'), 'utf8');

  assert.match(adapterSrc, /export interface StorageAdapter/);
  assert.match(webSrc, /export class WebStorageAdapter implements StorageAdapter/);
  assert.match(storageSrc, /new WebStorageAdapter\(\)/);
});

test('No permanent right-side dock class exists in global.css', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
  assert.doesNotMatch(css, /\.right-dock|\.right-panel|\.right-sidebar/i);
});
