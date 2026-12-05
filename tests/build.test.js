import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { build } from '../scripts/build.js';

describe('배포 빌드', () => {
  let dir;
  let html;
  before(async () => {
    dir = await mkdtemp(join(tmpdir(), 'hi-sokcho-'));
    await build({ outDir: dir, quiet: true });
    html = await readFile(join(dir, 'index.html'), 'utf8');
  });
  after(() => rm(dir, { recursive: true, force: true }));

  it('스크립트와 스타일이 index.html 하나에 들어간다', () => {
    assert.ok(!html.includes('<!-- build:'));
    assert.match(html, /<style>.+<\/style>/s);
    assert.match(html, /<script>.+<\/script>/s);
    assert.ok(!/\bimport\s*\{/.test(html), '번들에 import 문이 남아 있으면 안 된다');
  });

  it('화면이 참조하는 사진이 모두 있다', async () => {
    const credits = JSON.parse(await readFile(new URL('../src/ui/photo-credits.json', import.meta.url), 'utf8'));
    for (const [id, list] of Object.entries(credits))
      for (let n = 1; n <= list.length; n++)
        assert.ok(existsSync(join(dir, 'img', `${id}-${n}.jpg`)), `${id}-${n}.jpg`);
  });

  it('홈 화면 설치에 필요한 manifest 와 아이콘이 있다', async () => {
    const manifest = JSON.parse(await readFile(join(dir, 'manifest.webmanifest'), 'utf8'));
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));
    for (const icon of manifest.icons) assert.ok(existsSync(join(dir, icon.src)), icon.src);
    assert.match(html, /<link rel="manifest" href="manifest.webmanifest"/);
  });

  it('서비스 워커에 빌드 버전과 저장할 파일 목록이 채워진다', async () => {
    const sw = await readFile(join(dir, 'sw.js'), 'utf8');
    assert.ok(!sw.includes('__VERSION__') && !sw.includes('__PRECACHE__'));
    const list = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/)[1]);
    assert.ok(list.includes('./') && list.includes('manifest.webmanifest'));
    for (const f of list.filter((x) => x !== './')) assert.ok(existsSync(join(dir, f)), f);
  });
});
