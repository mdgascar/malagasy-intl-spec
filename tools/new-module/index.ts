/**
 * Scaffolds a spec module: README, data, schema and test vectors.
 * Each language repo has its own scaffold for the code side.
 * Usage: just new-module <name>   (lower-case, e.g. ariary)
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { JSON_INDENT, MODULES_DIR, ROOT_DIR, isoDate, moduleSchemaId } from '../lib/spec.ts';

const MODULE_NAME = /^[a-z][a-z0-9]*$/;
const USAGE = 'Usage: just new-module <name>  (lower-case letters and digits, e.g. ariary)';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function write(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  console.log(`created ${path.slice(ROOT_DIR.length)}`);
}

function functionName(name: string): string {
  return `check${name.charAt(0).toUpperCase()}${name.slice(1)}Input`;
}

function readmeTemplate(name: string): string {
  const fn = functionName(name);
  return `# ${name}

What this module does, in one sentence.

## Public API

Every language port provides each function below, named the way its language does it.

| Function | Does | JavaScript | PHP |
| --- | --- | --- | --- |
| \`${fn}\` | Placeholder: rename it in spec and code | \`${fn}(input)\` | \`${fn}($input)\` |

## Rules

1. Write each rule in plain words, with an example.

## Errors

| Input | Code |
| --- | --- |
| Not a string | \`INVALID_TYPE\` |

## Sources

- Link every official source used in \`data.yaml\`.

## Recorded disagreements

- None yet.
`;
}

function dataTemplate(name: string): string {
  return `# Data for ${name}. Every entry needs \`source:\` (https URL) and \`checked:\` (date).
entries: []
# - id: example
#   value: "..."
#   source: https://...
#   checked: ${isoDate()}
`;
}

function schemaTemplate(name: string): string {
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: moduleSchemaId(name),
    title: name,
    type: 'object',
    additionalProperties: false,
    required: ['entries'],
    properties: {
      entries: { type: 'array', items: { $ref: '../../schemas/source.schema.json' } },
    },
  };
  return `${JSON.stringify(schema, null, JSON_INDENT)}\n`;
}

function vectorsTemplate(name: string): string {
  return `# Shared test vectors for ${functionName(name)}. Every language must pass all of them.
- input: "example"
  expected: "example"
- input: null
  error: INVALID_TYPE
`;
}

function scaffold(name: string): void {
  const specDir = join(MODULES_DIR, name);
  write(join(specDir, 'README.md'), readmeTemplate(name));
  write(join(specDir, 'data.yaml'), dataTemplate(name));
  write(join(specDir, 'schema.json'), schemaTemplate(name));
  write(join(specDir, 'tests.yaml'), vectorsTemplate(name));
  console.log(
    `Next: fill modules/${name}/, run \`just validate\`, then scaffold the code in malagasy-intl-js and malagasy-intl-php.`,
  );
}

const name = process.argv[2] ?? '';
if (!MODULE_NAME.test(name)) fail(USAGE);
if (existsSync(join(MODULES_DIR, name))) fail(`Module "${name}" already exists.`);
scaffold(name);
