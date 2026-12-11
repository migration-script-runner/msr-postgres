/** Run all fixture cleanup steps and report failures after every step has been attempted. */
export async function cleanupIntegrationResources({ closeRunner, dropSchema, closeAdmin, removeFolder }) {
  const cleanupSteps = [closeRunner, dropSchema, closeAdmin, removeFolder];
  const errors = [];

  for (const cleanupStep of cleanupSteps) {
    try {
      await cleanupStep();
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) throw new AggregateError(errors, 'Multiple PostgreSQL integration cleanup steps failed.');
}
