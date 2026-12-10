function solid(x, y, w, h = 48) {
  return { id: `s-${x}-${y}`, x, y, w, h, kind: 'solid' };
}

function piece(id, x, y) {
  return { id, x, y, w: 16, h: 16 };
}

export function harbourLevel() {
  return {
    id: 'T15',
    title: 'Harbour Hopper',
    need: ['net', 'rope', 'float', 'hook', 'lamp'],
    note: 'Five pieces of gear. The radio and the camera both mark the next one.',
    rooms: {
      main: {
        palette: 'marsa',
        w: 1500,
        h: 360,
        kill: 340,
        spawn: { x: 40, y: 200 },
        solids: [
          solid(0, 248, 220),
          solid(280, 248, 180),
          solid(620, 248, 280),
          { id: 'nets', x: 700, y: 188, w: 120, h: 42, kind: 'ceiling' },
          solid(960, 248, 260)
        ],
        movers: [
          { id: 'boat', x: 470, y: 232, w: 64, h: 12, amp: 28, speed: 0.8, yamp: 0, yspeed: 0 }
        ],
        waters: [{ x: 430, y: 236, w: 190, h: 90 }],
        birds: [
          { x: 80, y: 36, amp: 30, speed: 0.6 },
          { x: 520, y: 24, amp: 40, speed: 0.4 }
        ],
        decor: [
          { x: 20, y: 210, w: 36, h: 8, color: '#6E5344' },
          { x: 300, y: 200, w: 8, h: 48, color: '#8A7560' },
          { x: 720, y: 210, w: 80, h: 6, color: '#2F6B45' }
        ],
        rollers: [{ id: 'buoy', x: 40, y: 300, w: 16, h: 16, min: 20, max: 80, speed: 40, dir: 1 }],
        pendulums: [{ id: 'crane', x: 1100, y: 120, length: 70, amp: 0.7, speed: 1.1, w: 16, h: 16 }],
        pickups: [
          piece('net', 120, 220),
          piece('rope', 340, 220),
          piece('float', 700, 220),
          piece('hook', 860, 220),
          piece('lamp', 1040, 220),
          { id: 'bottle', x: 490, y: 268, w: 14, h: 12, side: 'T-SQ03', reward: 'harbour-letter', journal: 'An unfinished letter was caught under the boat. It names no one. The page is the collectible.' }
        ],
        exits: [{ id: 'fisherman', x: 1120, y: 200, w: 28, h: 48, need: ['net', 'rope', 'float', 'hook', 'lamp'] }],
        checkpoints: [
          { x: 300, y: 200, w: 20, h: 40, spawn: { x: 300, y: 200 } },
          { x: 680, y: 200, w: 20, h: 40, spawn: { x: 680, y: 200 } }
        ],
        tutorials: [
          { id: 'hop', x: 180, y: 180, w: 80, h: 70, on: 'jump', text: 'Space jumps. The boat moves on a sine wave, the same each time. The white line is the wave when the sound is off.' },
          { id: 'nets', x: 690, y: 190, w: 40, h: 50, on: 'crouch', text: 'C or Down crawls under the nets.' },
          { id: 'air', x: 440, y: 230, w: 40, h: 30, on: 'swim', text: 'Hold Space in the water. The air count is on the bar.' }
        ]
      }
    }
  };
}

export function towerLevel() {
  return {
    id: 'B34',
    title: 'Tower Climb',
    need: ['f1', 'f2', 'f3', 'f4', 'f5'],
    note: 'Five fragments. Either tool marks the next one. The photograph is assembled at the top.',
    ledge: true,
    rooms: {
      main: {
        palette: 'dorcol',
        w: 480,
        h: 980,
        kill: 960,
        spawn: { x: 48, y: 800 },
        solids: [
          solid(0, 848, 460, 40),
          { ...solid(0, 710, 460, 16), kind: 'oneway' },
          { ...solid(0, 540, 460, 16), kind: 'oneway' },
          { ...solid(0, 370, 460, 16), kind: 'oneway' },
          { ...solid(0, 200, 460, 16), kind: 'oneway' },
          { id: 'nook', x: 400, y: 800, w: 50, h: 30, kind: 'ceiling' }
        ],
        ladders: [
          { x: 200, y: 620, w: 14, h: 230 },
          { x: 400, y: 450, w: 14, h: 270 },
          { x: 80, y: 280, w: 14, h: 270 },
          { x: 400, y: 110, w: 14, h: 270 }
        ],
        movers: [
          { id: 'plank', x: 300, y: 500, w: 64, h: 10, amp: 20, speed: 0.8, yamp: 0, yspeed: 0 }
        ],
        rollers: [{ id: 'barrel', x: 340, y: 832, w: 18, h: 16, min: 320, max: 420, speed: 46, dir: 1 }],
        pendulums: [{ id: 'bell', x: 400, y: 430, length: 56, amp: 0.55, speed: 1.1, w: 16, h: 16 }],
        pickups: [
          piece('f1', 80, 820),
          piece('f2', 200, 630),
          piece('f3', 400, 460),
          piece('f4', 80, 290),
          piece('f5', 400, 120),
          { id: 'old-photo', x: 410, y: 820, w: 14, h: 12, side: 'B-SQ03', reward: 'gardos-view', journal: 'The Forgotten View. The old photograph matches the stair landing above the foundations.' }
        ],
        exits: [{ id: 'summit', x: 390, y: 150, w: 40, h: 56, need: ['f1', 'f2', 'f3', 'f4', 'f5'] }],
        checkpoints: [
          { x: 60, y: 640, w: 24, h: 30, spawn: { x: 60, y: 640 } },
          { x: 140, y: 480, w: 24, h: 30, spawn: { x: 140, y: 480 } }
        ],
        tutorials: [
          { id: 'climb', x: 160, y: 760, w: 40, h: 40, on: 'climb', text: 'Up a ladder: arrows, Z, or W.' },
          { id: 'bell', x: 220, y: 330, w: 40, h: 30, on: 'crouch', text: 'The bell is a pendulum. The drawn arc is the clue when the bell is silent.' }
        ]
      }
    }
  };
}
