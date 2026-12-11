/**
 * Quote a PostgreSQL identifier after checking PostgreSQL's identifier constraints.
 * @param identifier Raw identifier from configuration.
 * @returns A safely quoted PostgreSQL identifier.
 * @throws TypeError for empty, NUL-containing, or overlong UTF-8 identifiers.
 * @example `quoteIdentifier('schema name'); // "schema name"`
 */
export function quoteIdentifier(identifier: string): string {
  const byteLength = Buffer.byteLength(identifier, 'utf8');
  if (identifier.length === 0 || identifier.includes('\0') || byteLength > 63) {
    throw new TypeError('PostgreSQL identifiers must be non-empty, NUL-free, and at most 63 UTF-8 bytes.');
  }
  return `"${identifier.replaceAll('"', '""')}"`;
}
