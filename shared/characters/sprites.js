const PALETTE = {
  'npc:ryder':{hair:'#171421',coat:'#714193',trim:'#ffbc51',pants:'#262640',skin:'#bf8157',style:0},
  'npc:jack':{hair:'#512f29',coat:'#1e6864',trim:'#00ff68',pants:'#362535',skin:'#d7946b',style:1},
  'npc:guediri':{hair:'#281e29',coat:'#c25440',trim:'#ffe489',pants:'#273951',skin:'#ad6949',style:0},
  'npc:gigi': {hair:'#FF72B7',coat:'#2f695c',trim:'#f7ce72',pants:'#5a3d4b',skin:'#bf8667',style:1},
  'npc:padre': {hair:'#211d28',coat:'#2c344f',trim:'#00FF68',pants:'#363247',skin:'#bf8059',style:0},
  'npc:psypo': {hair:'#1e1922',coat:'#253349',trim:'#dbb978',pants:'#1a1a26',skin:'#c28a60',style:0},
  'npc:zou': {hair:'#181820',coat:'#394651',trim:'#00ff68',pants:'#22232c',skin:'#cc936a',style:0},
  'npc:cxstello': { hair:'#211c2b',coat:'#272632',trim:'#b8bfcc',pants:'#191924',skin:'#cc9478',style:1 },
  'npc:maze-runner': { hair:'#302137',coat:'#32C96A',trim:'#00FF68',pants:'#453354',skin:'#c18970',style:0 },
  Zoufreya: { hair: '#3A2418', coat: '#C6BA9E', trim: '#FF69B4', pants: '#454B47', tool: 'radio' },
  Zoufri: { hair: '#1A120E', coat: '#8A5A3A', trim: '#F4F1EA', pants: '#2C3330', tool: 'camera' },
  nika: { hair: '#241816', coat: '#7EBB89', trim: '#F4F1EA', pants: '#2C3330', tool: 'radio' },
  vuk: { hair: '#101418', coat: '#778D9E', trim: '#D0D2CC', pants: '#2A3138', tool: 'camera' },
  'npc:hamma': { hair: '#3A2418', coat: '#C45B3A', trim: '#F4F1EA', pants: '#2C3330', skin: '#C58D65', style: 0 },
  'npc:officer': { hair: '#1A1A1A', coat: '#2F4A6E', trim: '#D0D2CC', pants: '#1E2A33', skin: '#D5A27E', style: 2 },
  'npc:miki': { hair: '#241816', coat: '#3A3048', trim: '#FF69B4', pants: '#22262B', skin: '#E4BA99', style: 1 },
  'npc:organizer': { hair: '#332720', coat: '#B7B9B3', trim: '#39FF14', pants: '#454B47', skin: '#C58D65', style: 0 }
};

function npcLook(id) {
  let hash = 0;
  for (const c of id) hash = (Math.imul(hash,31)+c.charCodeAt(0))>>>0;
  const coats = ['#A88964','#687F92','#92788A','#75866B','#B0A18B','#8A6255'];
  return {hair:['#332720','#554237','#77736B'][hash%3],coat:coats[hash%coats.length],trim:'#D0D2CC',pants:'#454B47',tool:null,skin:['#C58D65','#D5A27E','#E4BA99','#996B4E'][hash%4],style:hash%4};
}

export const POSES = [
  'idle', 'walk', 'run', 'jump', 'crouch', 'crawl', 'slide', 'climb',
  'fall', 'land', 'swim', 'cycle', 'push', 'pull', 'tool', 'hurt', 'win', 'talk', 'sit', 'dance'
];

function paint(g, id, pose, frame, x, y, scale, direction = 'front') {
  id = String(id || 'npc:unknown');
  const look = PALETTE[id] || (id.startsWith('npc:') ? npcLook(id) : PALETTE.Zoufri);
  const s = scale;
  const bob = [0,1,0,1][frame % 4];
  const moving = pose === 'walk' || pose === 'run';
  const swing = [0,1,0,-1][frame % 4];
  const fast = frame % 4;
  const px = (col, row, color, w = 1, h = 1) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x + col * s), Math.round(y + row * s), Math.max(1, w * s), Math.max(1, h * s));
  };
  let lift = moving ? -bob : (pose === 'idle' || pose === 'talk') && frame === 2 ? -1 : 0;
  if (pose === 'jump' || pose === 'fall') lift = -2;
  if (pose === 'land') lift = 1;
  if (pose === 'sit') lift = 4;
  const y0 = (row) => row + lift;
  const long = id === 'Zoufreya' || look.style === 1;
  const tallHair = id === 'vuk' || id === 'Zoufri';
  px(4, y0(0), look.hair, tallHair ? 7 : 8, 2);
  if (long) {
    px(3, y0(1), look.hair, 2, 8);
    px(11, y0(1), look.hair, 2, 8);
  } else {
    px(4, y0(1), look.hair, 8, 1);
  }
  const skin = look.skin || (id === 'Zoufri' ? '#C58D65' : id === 'Zoufreya' ? '#D5A27E' : '#E4BA99');
  px(5, y0(2), skin, 6, 4);
  px(5, y0(5), '#A97759', 6, 1);
  if(id==='npc:psypo'){
    px(5,y0(5),look.hair,6,1);px(6,y0(6),look.hair,4,1);
    px(5,y0(-1),look.hair,5,1);px(10,y0(3),'#e6bb74');
  }
  if(id==='npc:padre'){
    px(4,y0(-2),'#10443e',8,3);px(3,y0(0),'#32c96a',11,1);
    px(8,y0(-1),'#fff4d1',2);px(5,y0(5),look.hair,6);px(6,y0(6),look.hair,4);
  }
  if(id==='npc:gigi'){
    px(5,y0(-1),look.hair,6);px(4,y0(1),'#ffbfdb',4);px(11,y0(3),look.trim);
  }
  if (id === 'npc:zou') {px(4,y0(0),'#bcc9cc',8,1);px(3,y0(2),'#11151c',2,4);px(11,y0(2),'#11151c',2,4);px(4,y0(3),look.trim);px(11,y0(3),look.trim);px(6,y0(5),look.hair,4,1);}
  if (id === 'nika') { px(3,y0(1),look.hair,2,5); px(10,y0(0),look.hair,3,4); px(4,y0(5),'#D0D2CC',1,1); }
  if (id === 'vuk') { px(5,y0(0),look.hair,7,1); px(5,y0(5),'#58463B',6,1); }
  if (id === 'Zoufreya') { px(3,y0(7),look.hair,2,3); px(11,y0(7),look.hair,2,3); px(11,y0(4),look.trim,1,1); }
  if (id === 'Zoufri') { px(3,y0(1),look.hair,10,2); px(5,y0(0),look.hair,6,1); }
  if (look.style === 2) {px(3,y0(0),'#454B47',10,2);px(2,y0(2),'#454B47',12,1);}
  if (look.style === 3 && direction !== 'back') {px(5,y0(3),'#454B47',6,1);px(7,y0(4),skin,2,1);}
  if (direction === 'back') {
    px(5,y0(2),look.hair,6,4);
  } else if (direction === 'side') {
    px(9,y0(3),'#102416',1,1);
    px(9,y0(4),'#F4F1EA',1,1);
    px(11,y0(3),skin,2,3);
    px(12,y0(4),'#C45B78',1,1);
  } else {
    px(6,y0(3),'#102416',1,1);
    px(9,y0(3),'#102416',1,1);
    px(6,y0(4),'#F4F1EA',1,1);
    px(9,y0(4),'#F4F1EA',1,1);
    px(7,y0(5), id === 'Zoufreya' || id === 'nika' ? '#C45B78' : '#A36B55', 2, 1);
  }
  if (id === 'nika') px(5, y0(2), '#F4F1EA', 2, 1);
  if (id === 'vuk') px(4, y0(6), '#2A3138', 8, 1);
  if (id === 'Zoufri') px(4, y0(9), '#C6BA9E', 8, 2);
  if (id === 'Zoufreya') px(5, y0(10), '#FF69B4', 6, 1);
  if (direction !== 'back' && pose === 'talk') px(7, y0(4), '#C45B78', 2, 1);
  if (direction !== 'back' && pose === 'hurt') px(6, y0(3), '#FF69B4', 4, 1);
  if (pose === 'win') px(6, y0(0), '#00FF68', 4, 1);
  const crouch = pose === 'crouch' || pose === 'crawl' || pose === 'slide' || pose === 'sit';
  px(3,y0(6),'#343B37',10,crouch?5:8);
  px(4, y0(6), look.coat, 8, crouch ? 5 : 8);
  px(5,y0(7),'rgba(255,255,255,0.16)',2,crouch?2:5);
  px(10,y0(7),'rgba(0,0,0,0.18)',1,crouch?3:6);
  if(!moving){
    px(2,y0(7),look.coat,2,5);px(2,y0(12),skin,2,1);
    if(id==='npc:gigi'&&(pose==='talk'||pose==='win')){
      px(12,y0(7),look.coat,4,2);px(14,y0(5),look.coat,2,3);
      px(14+swing,y0(3),skin,2,2);px(14,y0(5),look.trim,2);
    }else{px(12,y0(7),look.coat,2,5);px(12,y0(12),skin,2,1)}
  }
  if(direction!=='back' && !crouch){px(6,y0(13),'#343B37',4,1);px(7,y0(13),look.trim,2,1);}
  px(4, y0(6), look.trim, 8, 1);
  px(4,y0(8),'#454B47',1,crouch?3:5);
  px(11,y0(8),'#454B47',1,crouch?3:5);
  px(7,y0(7),look.trim,1,crouch?3:6);
  if (id === 'nika') { px(5,y0(9),'#527D5D',2,3); px(9,y0(9),'#527D5D',2,3); }
  if (id === 'vuk') { px(5,y0(7),'#2A3138',1,5); px(9,y0(8),'#D0D2CC',2,1); }
  if (id === 'Zoufreya') px(5,y0(7),look.trim,6,2);
  if (id === 'Zoufri') { px(5,y0(9),'#60402C',2,3); px(9,y0(9),'#60402C',2,3); }
  if (moving) {
    px(2,y0(7+swing),look.coat,2,5);
    px(2,y0(12+swing),skin,2,1);
    px(12,y0(7-swing),look.coat,2,4);
  }
  if (direction === 'back') {
    px(5,y0(7),look.coat,6,6);
    px(6,y0(8),'#454B47',4,4);
    px(7,y0(8),look.trim,2,1);
  }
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
    const shoe = pose === 'jump' ? 18 : 20;
    px(4-stride,y0(shoe+leg),'#252B29',3,1);
    px(9+stride,y0(shoe+1-leg),'#252B29',3,1);
    px(5-stride,y0(shoe+leg),look.trim,1,1);
  }
  if (crouch && pose !== 'crawl' && pose !== 'slide') {px(4,y0(11),look.pants,3,3);px(9,y0(11),look.pants,3,3);px(3,y0(14),'#252B29',4,1);px(9,y0(14),'#252B29',4,1);}
  if (pose === 'crawl') px(3, y0(12), look.pants, 10, 2);
  if (pose === 'slide') px(2, y0(12), look.pants, 12, 2);
  if (look.tool === 'radio') {
    px(12, y0(7), '#102416', 3, 4);
    px(13,y0(8),'#A9DDB0',1,1);px(14,y0(6),'#777D77',1,2);
    if (pose === 'tool') px(13, y0(6), '#39FF14', 1, 1);
  } else if (look.tool === 'camera') {
    px(12, y0(8), '#454B47', 4, 3);
    px(13,y0(9),'#101418',2,2);px(14,y0(9),'#7796A7',1,1);
    if (pose === 'tool') px(15, y0(8), '#F4F1EA', 1, 1);
  }
  if (pose === 'push') px(12, y0(10), '#8C6239', 3, 4);
  if (pose === 'pull') px(1, y0(10), '#8C6239', 3, 4);
}

export function createActor(id,player=false) {
  let pose = 'idle';
  let frame = 0;
  let time = 0;
  let direction = 'front';
  return {
    id,
    set(next) {
      if (!POSES.includes(next) || next === pose) return;
      pose = next;
      frame = 0;
      time = 0;
    },
    pose() { return pose; },
    face(x,y) { if (Math.abs(x)>Math.abs(y)) direction='side'; else if (y) direction=y<0?'back':'front'; },
    step(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return;
      time += Math.min(dt,0.25);
      const rate = pose === 'run' || pose === 'dance' ? 0.09 : 0.16;
      while (time >= rate) {
        time -= rate;
        frame = (frame + 1) % 4;
      }
    },
    draw(g, x, y, scale = 1) {
      if(player && drawProfile(g,id,pose,frame,x,y,scale,direction))return;
      paint(g, id, pose, frame, x, y, scale, direction);
    }
  };
}

export function drawPose(g, id, pose, frame, x, y, scale = 1) {
  paint(g, id, POSES.includes(pose) ? pose : 'idle', frame, x, y, scale);
}

// Only callers painting the playable actor opt in. Portraits and NPCs use paint().
function drawProfile(g,id,pose,frame,x,y,scale,direction){
 if(typeof window==='undefined'||window.location?.hash!=='#gf'||window.parent===window)return false;
 const session=window.parent.gfSession;
 if(!session?.drawPlayer||session.role!==id)return false;
 session.drawPlayer(g,pose,frame,x,y,scale,direction);
 return true;
}
export function drawMapPlayer(g,id,pose,frame,x,y,scale){
 if(!drawProfile(g,id,pose,frame,x,y,scale,'front'))drawPose(g,id,pose,frame,x,y,scale);
}
