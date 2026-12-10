/** Call during a user gesture. The promise may settle later; resume itself must start now. */
export function resumeInGesture(ctx) {
  if (!ctx || ctx.state === 'closed') return Promise.resolve(false);
  if (ctx.state === 'running') return Promise.resolve(true);
  try {
    return ctx.resume().then(() => ctx.state === 'running').catch(() => false);
  } catch {
    return Promise.resolve(false);
  }
}
