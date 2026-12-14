// Runs once when the server starts (`next start`, the standalone server of the image, `next dev`).
// What it does is Node-only, so it is in its own module, imported in the Node runtime only.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./instrumentation-node');
  }
}
