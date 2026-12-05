/**
 * 개발용 미리보기: dist/ 를 빌드하고 http://localhost:8000 으로 연다.
 * src/ 를 고친 뒤에는 다시 실행하세요. 사용법: npm run dev
 */
import * as esbuild from 'esbuild';
import { build } from './build.js';

const { outDir } = await build();
const port = Number(process.env.PORT) || 8000;
const ctx = await esbuild.context({});
await ctx.serve({ servedir: outDir, port });
console.log(`미리보기: http://localhost:${port}  (종료: Ctrl+C)`);
