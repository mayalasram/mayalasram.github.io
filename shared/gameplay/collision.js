export function rect(x, y, w, h) {
  return { x, y, w, h };
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function hitSolids(body, solids) {
  const found = [];
  for (const solid of solids) {
    if (overlaps(body, solid)) found.push(solid);
  }
  return found;
}

export function resolveX(body, solids) {
  if (!body.vx) return;
  for (const solid of solids) {
    if (solid.kind === 'ceiling' || !overlaps(body, solid)) continue;
    if (body.vx > 0) body.x = solid.x - body.w;
    else body.x = solid.x + solid.w;
    body.vx = 0;
  }
}

export function resolveY(body, solids) {
  let grounded = false;
  for (const solid of solids) {
    if (!overlaps(body, solid)) continue;
    if (solid.kind === 'ceiling') {
      const bottom = solid.y + solid.h;
      if (body.y < bottom && body.y + body.h > bottom) {
        body.y = bottom;
        if (body.vy < 0) body.vy = 0;
      }
      continue;
    }
    if (body.vy > 0) {
      body.y = solid.y - body.h;
      body.vy = 0;
      grounded = true;
    } else if (body.vy < 0) {
      body.y = solid.y + solid.h;
      body.vy = 0;
    } else {
      body.y = body.y < solid.y ? solid.y - body.h : solid.y + solid.h;
    }
  }
  return grounded;
}

export function blockedAt(x, y, w, h, solids) {
  return solids.some((solid) => overlaps({ x, y, w, h }, solid));
}
