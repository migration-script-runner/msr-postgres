export const POSTGRES_IMAGES = Object.freeze({
  '8.4': 'postgres:8.4@sha256:2cf75313f548c4b0149e16b9ec713c33b62051dda216107295df76739564a973',
  15: 'postgres:15.20-alpine3.25@sha256:d8b7ec839863b06e7767043b78fe457abac4a467d515669f33db72fa6a232f0d',
  16: 'postgres:16.16-alpine3.25@sha256:38fc304aa5b136f221507ef048367b45c83eb46f171b72bb944de128966a79d6',
  17: 'postgres:17.12-alpine3.25@sha256:69bacad2d537e24ac7f3e54cf875c3f0c2e8a985a40db3f63d27ab777748cd67',
  18: 'postgres:18.7-alpine3.25@sha256:160c9d77c84f677c94b26bd4756374f9e5a482a2d225b727776e4d8ad864bf58',
  19: 'postgres:19.0-alpine3.25@sha256:5ff02674c0b20dbb699e58729e56619dec69c9f3f691f303b629c0326f552c89'
});

export const DEFAULT_POSTGRES_VERSION = '19';

/**
 * Validate and normalize a PostgreSQL version supported by the integration image allowlist.
 * @param {string | number} value - Requested PostgreSQL major or legacy version selector.
 * @returns {string} Supported PostgreSQL test version.
 * @throws {TypeError} When the requested value is not in the pinned image allowlist.
 */
export function parsePostgresVersion(value) {
  const version = String(value);
  if (!Object.hasOwn(POSTGRES_IMAGES, version)) {
    throw new TypeError(`Unsupported PostgreSQL test version: ${value}. Choose 8.4 (best-effort), 15, 16, 17, 18, or 19.`);
  }
  return version;
}
