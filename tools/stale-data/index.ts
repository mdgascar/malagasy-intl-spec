/**
 * Lists spec data entries whose `checked:` date is older than 12 months.
 * Prints a Markdown issue body; the monthly workflow opens or updates an issue with it.
 */
import {
  findCheckedEntries,
  isoDate,
  listModules,
  moduleFile,
  readYaml,
  type CheckedEntry,
} from '../lib/spec.ts';

const MAX_AGE_MONTHS = 12;

function cutoffDate(): string {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - MAX_AGE_MONTHS);
  return isoDate(cutoff);
}

function findStale(cutoff: string): CheckedEntry[] {
  return listModules()
    .flatMap((module) =>
      findCheckedEntries(readYaml(moduleFile(module, 'data.yaml')), `modules/${module}/data.yaml`),
    )
    .filter((entry) => entry.checked < cutoff);
}

function report(stale: readonly CheckedEntry[], cutoff: string): string[] {
  if (stale.length === 0) return [`No data entries older than ${String(MAX_AGE_MONTHS)} months.`];
  const intro = `These entries were last checked before ${cutoff}. Re-check each source, then update \`checked:\` (and the value if it changed).\n`;
  const items = stale.map(
    (entry) => `- [ ] \`${entry.path}\` (checked ${entry.checked}) ${entry.source}`,
  );
  return [intro, ...items];
}

const cutoff = cutoffDate();
console.log(report(findStale(cutoff), cutoff).join('\n'));
