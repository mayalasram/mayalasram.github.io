const PALETTE = {
  Zoufreya: { hair: '#3A2418', coat: '#C6BA9E', trim: '#FF69B4', pants: '#454B47', tool: 'radio' },
  Zoufri: { hair: '#1A120E', coat: '#8A5A3A', trim: '#F4F1EA', pants: '#2C3330', tool: 'camera' },
  nika: { hair: '#241816', coat: '#7EBB89', trim: '#F4F1EA', pants: '#2C3330', tool: 'radio' },
  vuk: { hair: '#101418', coat: '#778D9E', trim: '#D0D2CC', pants: '#2A3138', tool: 'camera' }
};

export const POSES = [
  'idle', 'walk', 'run', 'jump', 'crouch', 'crawl', 'slide', 'climb',
  'fall', 'land', 'swim', 'cycle', 'push', 'pull', 'tool', 'hurt', 'win', 'talk', 'sit', 'dance'
];

function paint(g, id, pose, frame, x, y, scale) {
  const look = PALETTE[id] || PALETTE.Zoufri;
  const s = scale;
  const bob = frame % 2;
  const fast = frame % 4;
  const px = (col, row, color, w = 1, h = 1) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x + col * s), Math.round(y + row * s), Math.max(1, w * s), Math.max(1, h * s));
  };
  let lift = 0;
  if (pose === 'jump' || pose === 'fall') lift = -2;
  if (pose === 'land') lift = 1;
  if (pose === 'sit') lift = 4;
  const y0 = (row) => row + lift;
  const long = id === 'Zoufreya';
  const tallHair = id === 'vuk' || id === 'Zoufri';
  px(4, y0(0), look.hair, tallHair ? 7 : 8, 2);
  if (long) {
    px(3, y0(1), look.hair, 2, 8);
    px(11, y0(1), look.hair, 2, 8);
  } else {
    px(4, y0(1), look.hair, 8, 1);
  }
  px(5, y0(2), '#F4F1EA', 6, 4);
  px(6, y0(3), '#102416', 1, 1);
  px(9, y0(3), '#102416', 1, 1);
  if (pose === 'talk') px(7, y0(4), '#C45B78', 2, 1);
  if (pose === 'hurt') px(6, y0(3), '#FF69B4', 4, 1);
  if (pose === 'win') px(6, y0(0), '#39FF14', 4, 1);
  const crouch = pose === 'crouch' || pose === 'crawl' || pose === 'slide' || pose === 'sit';
  px(4, y0(6), look.coat, 8, crouch ? 5 : 8);
  px(4, y0(6), look.trim, 8, 1);
  if (pose === 'dance') px(2 + fast, y0(7), look.coat, 2, 4);
  if (pose === 'climb') px(3, y0(8), look.coat, 2, 4);
  if (pose === 'swim') px(2, y0(10), '#3D7A8C', 12, 2);
  if (pose === 'cycle') {
    px(2, y0(14), '#454B47', 12, 2);
    px(3, y0(16), '#102416', 3, 3);
    px(10, y0(16), '#102416', 3, 3);
  }
  const leg = pose === 'walk' || pose === 'run' || pose === 'push' || pose === 'pull' ? bob : 0;
  const stride = pose === 'run' ? 2 : 0;
  if (!crouch && pose !== 'cycle' && pose !== 'swim') {
    px(5 - stride, y0(14 + leg), look.pants, 2, pose === 'jump' ? 4 : 6);
    px(9 + stride, y0(14 + (1 - leg)), look.pants, 2, pose === 'jump' ? 4 : 6);
  }
  if (pose === 'crawl') px(3, y0(12), look.pants, 10, 2);
  if (pose === 'slide') px(2, y0(12), look.pants, 12, 2);
  if (look.tool === 'radio') {
    px(12, y0(7), '#102416', 3, 4);
    if (pose === 'tool') px(13, y0(6), '#39FF14', 1, 1);
  } else {
    px(12, y0(8), '#454B47', 4, 3);
    if (pose === 'tool') px(15, y0(8), '#F4F1EA', 1, 1);
  }
  if (pose === 'push') px(12, y0(10), '#8C6239', 3, 4);
  if (pose === 'pull') px(1, y0(10), '#8C6239', 3, 4);
}

export function createActor(id) {
  let pose = 'idle';
  let frame = 0;
  let time = 0;
  return {
    id,
    set(next) {
      if (!POSES.includes(next) || next === pose) return;
      pose = next;
      frame = 0;
      time = 0;
    },
    pose() { return pose; },
    step(dt) {
      time += dt;
      const rate = pose === 'run' || pose === 'dance' ? 0.09 : 0.16;
      if (time >= rate) {
        time = 0;
        frame = (frame + 1) % 4;
      }
    },
    draw(g, x, y, scale = 1) {
      paint(g, id, pose, frame, x, y, scale);
    }
  };
}

export function drawPose(g, id, pose, frame, x, y, scale = 1) {
  paint(g, id, POSES.includes(pose) ? pose : 'idle', frame, x, y, scale);
}
