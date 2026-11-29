/**
 * Fails when tracked code holds an inline comment or any text holds an em dash. Docblocks
 * and tool directives (eslint, ts, prettier) stay allowed.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const CODE_FILE = /\.(ts|tsx|js|mjs|cjs)$/;
const TEXT_FILE = /\.(ts|tsx|js|mjs|cjs|md|mdx|json|ya?ml|astro|php)$/;
const SKIPPED =
  /(^|\/)(generated|dist|node_modules|etc)\/|\.d\.ts$|CHANGELOG\.md$|pnpm-lock\.yaml$/;
const LINE_COMMENT = /^\s*\/\/(?!\s*(eslint-|@ts-|prettier-ignore|GENERATED:))/;
const EM_DASH_CODE_POINT = 0x2014;
const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => TEXT_FILE.test(file) && !SKIPPED.test(file));

const problems = files.flatMap((file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line, index) => {
      const where = `${file}:${String(index + 1)}`;
      const found: string[] = [];
      if (line.includes(EM_DASH)) found.push(`${where}: em dash`);
      if (CODE_FILE.test(file) && LINE_COMMENT.test(line)) found.push(`${where}: inline comment`);
      return found;
    }),
);

if (problems.length > 0) {
  console.error(`Style check failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('No inline comments, no em dashes.');
