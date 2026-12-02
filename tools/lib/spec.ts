import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const ROOT_DIR = fileURLToPath(new URL('../..', import.meta.url));
export const MODULES_DIR = join(ROOT_DIR, 'modules');
export const SCHEMAS_DIR = join(ROOT_DIR, 'schemas');
export const ERRORS_FILE = join(ROOT_DIR, 'errors.yaml');
const SPEC_BASE_URL = 'https://github.com/mdgascar/malagasy-intl-spec';
/** Length of an ISO 8601 calendar date such as 2026-11-24. */
const ISO_DATE_LENGTH = 10;
/** Indentation of JSON files written by tools, matching Prettier. */
export const JSON_INDENT = 2;

/** Today's date as YYYY-MM-DD (tools only; library code never reads the clock). */
export function isoDate(date: Date = new Date()): string {
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

/** The `$id` of a shared schema such as `source`, `tests` or `errors`. */
export function sharedSchemaId(name: string): string {
  return `${SPEC_BASE_URL}/schemas/${name}.schema.json`;
}

/** The `$id` of the data schema of one module. */
export function moduleSchemaId(module: string): string {
  return `${SPEC_BASE_URL}/modules/${module}/schema.json`;
}

export const MODULE_FILES = ['README.md', 'data.yaml', 'schema.json', 'tests.yaml'] as const;

export function listModules(): string[] {
  return readdirSync(MODULES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function readYaml(path: string): unknown {
  return parse(readFileSync(path, 'utf8'));
}

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function moduleFile(module: string, file: (typeof MODULE_FILES)[number]): string {
  return join(MODULES_DIR, module, file);
}

export interface ErrorDefinition {
  readonly code: string;
  readonly description: string;
}

export function readErrors(): readonly ErrorDefinition[] {
  return readYaml(ERRORS_FILE) as ErrorDefinition[];
}

export interface TestVector {
  readonly fn?: string;
  readonly input: unknown;
  readonly args?: readonly unknown[];
  readonly expected?: unknown;
  readonly error?: string;
  readonly note?: string;
}

export function readTestVectors(module: string): readonly TestVector[] {
  return readYaml(moduleFile(module, 'tests.yaml')) as TestVector[];
}

export interface CheckedEntry {
  readonly path: string;
  readonly checked: string;
  readonly source: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function checkedEntryOf(record: Record<string, unknown>, path: string): CheckedEntry[] {
  const { checked, source } = record;
  return typeof checked === 'string' ? [{ path, checked, source: String(source) }] : [];
}

/** Every object under `value` that carries a `checked:` date, with its path. */
export function findCheckedEntries(value: unknown, path: string): CheckedEntry[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findCheckedEntries(item, `${path}[${String(index)}]`));
  }
  if (!isRecord(value)) return [];
  const nested = Object.entries(value).flatMap(([key, inner]) =>
    findCheckedEntries(inner, `${path}.${key}`),
  );
  return [...checkedEntryOf(value, path), ...nested];
}
