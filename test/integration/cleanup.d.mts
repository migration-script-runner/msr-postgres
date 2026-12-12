export interface CleanupSteps {
  closeRunner: () => Promise<unknown>;
  dropSchema: () => Promise<unknown>;
  closeAdmin: () => Promise<unknown>;
  removeFolder: () => Promise<unknown>;
}

export function cleanupIntegrationResources(steps: CleanupSteps): Promise<void>;
