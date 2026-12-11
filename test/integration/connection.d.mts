import type { PoolConfig } from 'pg';

export interface IntegrationConnection extends PoolConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: false;
  connectionTimeoutMillis: number;
}

export const integrationConnection: Readonly<IntegrationConnection>;
export function assertSafeIntegrationTarget(config: Record<string, unknown>): void;
