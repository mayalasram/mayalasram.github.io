// Route distances and obstacle heights are in virtual pixels.
export function freshChase() {
  return { x: 140, lift: 0, velocity: 0, gap: 68, hits: 0, tokens: 0, time: 0,
    stumble: 0, nextObstacle: 0, nextToken: 0, result: '' };
}

export function stepChase(run, route, dt, { sprint, brake, jump }) {
  if (run.result) return;
  const start = run.x;
  const speed = run.stumble > 0 ? 56 : (brake ? 52 : sprint ? 132 : 95);
  run.time += dt;
  run.stumble = Math.max(0, run.stumble - dt);
  if (jump && run.lift === 0) run.velocity = 248;
  if (run.lift > 0 || run.velocity > 0) {
    run.velocity -= 720 * dt;
    run.lift = Math.max(0, run.lift + run.velocity * dt);
    if (run.lift === 0) run.velocity = 0;
  }
  run.x += speed * dt;
  run.gap = Math.min(112, run.gap + (speed - route.patrolSpeed) * dt);

  while (route.obstacles[run.nextObstacle]?.x <= run.x + 8) {
    const obstacle = route.obstacles[run.nextObstacle++];
    if (run.lift < obstacle.height) {
      run.hits += 1;
      run.gap -= 28;
      run.stumble = 0.65;
    }
  }
  while (route.tokens[run.nextToken]?.x <= run.x + 12) {
    const token = route.tokens[run.nextToken++];
    if (token.x >= start - 12 && Math.abs(run.lift - token.height) < 23) {
      run.tokens += 1;
      run.gap = Math.min(112, run.gap + 18);
    }
  }
  if (run.gap < 13 || run.hits >= 3 || run.time >= route.timeLimit) run.result = 'caught';
  else if (run.x >= route.finish) run.result = 'won';
}
