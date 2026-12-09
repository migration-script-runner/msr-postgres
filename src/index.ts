/**
 * Identifies this package and the database driver it is built to adapt.
 *
 * @example
 * ```ts
 * import { adapterMetadata } from '@migration-script-runner/postgres';
 * const metadata: AdapterMetadata = adapterMetadata;
 * ```
 */
export interface AdapterMetadata {
  /** npm package identifier. */
  readonly packageName: '@migration-script-runner/postgres';
  /** Database family targeted by this adapter. */
  readonly database: 'PostgreSQL';
  /** PostgreSQL client library selected for the adapter. */
  readonly driver: 'pg';
}

/**
 * Read-only package metadata; database connection and migration APIs are not implemented yet.
 *
 * @example
 * ```ts
 * import { adapterMetadata } from '@migration-script-runner/postgres';
 * console.log(adapterMetadata.database);
 * ```
 */
export const adapterMetadata: AdapterMetadata = Object.freeze({
  packageName: '@migration-script-runner/postgres',
  database: 'PostgreSQL',
  driver: 'pg'
});
