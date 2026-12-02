/**
 * Validates every spec file: data against its module schema, vectors against the shared
 * schema, error codes against errors.yaml, and provenance dates.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import {
  ERRORS_FILE,
  MODULE_FILES,
  SCHEMAS_DIR,
  findCheckedEntries,
  isoDate,
  listModules,
  moduleFile,
  readErrors,
  readJson,
  readTestVectors,
  readYaml,
  sharedSchemaId,
  type TestVector,
} from '../lib/spec.ts';

const SHARED_SCHEMAS = ['source', 'tests', 'errors'] as const;
const today = isoDate();
const problems: string[] = [];

const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false });
addFormats.default(ajv);
for (const name of SHARED_SCHEMAS) {
  ajv.addSchema(readJson(join(SCHEMAS_DIR, `${name}.schema.json`)) as object);
}

function check(validate: ReturnType<typeof ajv.compile>, data: unknown, label: string): void {
  if (validate(data)) return;
  for (const error of validate.errors ?? []) {
    problems.push(`${label}${error.instancePath}: ${error.message ?? 'invalid'}`);
  }
}

function sharedSchema(name: (typeof SHARED_SCHEMAS)[number]): ReturnType<typeof ajv.compile> {
  const validate = ajv.getSchema(sharedSchemaId(name));
  if (validate === undefined) throw new Error(`Unknown shared schema ${name}`);
  return validate;
}

function checkDates(data: unknown, label: string): void {
  for (const entry of findCheckedEntries(data, label)) {
    if (entry.checked > today) {
      problems.push(`${entry.path}: checked date ${entry.checked} is in the future`);
    }
  }
}

function checkErrorCodes(
  vectors: readonly TestVector[],
  knownCodes: ReadonlySet<string>,
  label: string,
): void {
  vectors.forEach((vector, index) => {
    if (vector.error !== undefined && !knownCodes.has(vector.error)) {
      problems.push(`${label}/${String(index)}: unknown error code ${vector.error}`);
    }
  });
}

function checkModule(module: string, knownCodes: ReadonlySet<string>): void {
  const missing = MODULE_FILES.filter((file) => !existsSync(moduleFile(module, file)));
  if (missing.length > 0) {
    problems.push(`modules/${module}: missing ${missing.join(', ')}`);
    return;
  }
  const dataLabel = `modules/${module}/data.yaml`;
  const data = readYaml(moduleFile(module, 'data.yaml'));
  check(ajv.compile(readJson(moduleFile(module, 'schema.json')) as object), data, dataLabel);
  checkDates(data, dataLabel);

  const vectorsLabel = `modules/${module}/tests.yaml`;
  const vectors = readTestVectors(module);
  check(sharedSchema('tests'), vectors, vectorsLabel);
  checkErrorCodes(vectors, knownCodes, vectorsLabel);
}

check(sharedSchema('errors'), readYaml(ERRORS_FILE), 'errors.yaml');
const knownCodes = new Set(readErrors().map((error) => error.code));
const modules = listModules();
for (const module of modules) checkModule(module, knownCodes);

if (problems.length > 0) {
  console.error(`Spec validation failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Spec valid: ${modules.join(', ')}`);
