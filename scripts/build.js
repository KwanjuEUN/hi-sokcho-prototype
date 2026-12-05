/**
 * 배포용 빌드: src → dist/
 *
 *  - src/main.js 와 그 모듈을 esbuild 로 하나의 스크립트로 묶고,
 *  - src/styles/index.css 를 하나의 스타일시트로 묶어,
 *  - src/index.html 의 <!-- build:css --> / <!-- build:js --> 자리에 끼워 넣는다.
 *  - public/ (사진, 아이콘, manifest)은 그대로 복사하고,
 *  - 서비스 워커(src/sw.js)에는 빌드 버전과 미리 저장할 파일 목록을 채운다.
 *
 * 결과물 dist/ 는 정적 파일만으로 이루어져 GitHub Pages 등 어떤 정적 호스팅에도 그대로 올릴 수 있다.
 * 사용법: npm run build
 */
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const out = join(root, 'dist');

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? listFiles(join(dir, e.name)) : [join(dir, e.name)])),
  );
  return files.flat();
}

export async function build({ outDir = out, quiet = false } = {}) {
  const started = performance.now();
  const common = { bundle: true, write: false, minify: true, legalComments: 'none', logLevel: 'silent' };

  const [js, css] = await Promise.all([
    esbuild.build({ ...common, entryPoints: [join(src, 'main.js')], format: 'iife', target: 'es2020' }),
    esbuild.build({ ...common, entryPoints: [join(src, 'styles', 'index.css')], loader: { '.css': 'css' } }),
  ]);

  const template = await readFile(join(src, 'index.html'), 'utf8');
  // $ 가 replace 패턴으로 해석되지 않도록 함수로 넘긴다.
  const html = template
    .replace('<!-- build:css -->', () => `<style>${css.outputFiles[0].text.trim()}</style>`)
    .replace('<!-- build:js -->', () => `<script>${js.outputFiles[0].text.trim()}</script>`);
  if (html.includes('<!-- build:')) throw new Error('index.html 에 채워지지 않은 build 자리가 남아 있습니다.');

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  await cp(join(root, 'public'), outDir, { recursive: true });
  await writeFile(join(outDir, 'index.html'), html);

  // 서비스 워커: 내용이 바뀌면 버전도 바뀌어 이전 저장본이 교체된다.
  const assets = (await listFiles(outDir)).map((f) => relative(outDir, f).split('\\').join('/')).sort();
  const version = createHash('sha256').update(html).digest('hex').slice(0, 10);
  const precache = ['./', ...assets.filter((f) => f !== 'index.html')];
  const sw = (await readFile(join(src, 'sw.js'), 'utf8'))
    .replaceAll('__VERSION__', version)
    .replaceAll('__PRECACHE__', JSON.stringify(precache));
  await writeFile(join(outDir, 'sw.js'), sw);

  const result = { outDir, version, files: assets.length + 1, htmlBytes: Buffer.byteLength(html) };
  if (!quiet) {
    const ms = Math.round(performance.now() - started);
    console.log(
      `dist/ 생성 완료 · 파일 ${result.files}개 · index.html ${(result.htmlBytes / 1024).toFixed(0)}KB · 버전 ${version} · ${ms}ms`,
    );
  }
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
