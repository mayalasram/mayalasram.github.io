import {brief} from './shared/shell/brief.mjs';
import {output as gfOutput} from './shared/audio/output.mjs';
import {bindCampaign} from './shared/shell/travel.mjs?v=hood1';
import {recovery} from './shared/shell/recovery.mjs';
import {drawPose} from './shared/characters/sprites.js?v=night3';
import {levels,active,stun,contact,collect,progress} from './journal/maze-rules.mjs';
(function () {
  const canvas = document.getElementById("journal-arcade");
  const stage = document.getElementById("arcade-stage");
  const playBtn = document.getElementById("arcade-play");
  const restartBtn = document.getElementById("arcade-restart");
  const dialog = document.getElementById("arcade-dialog");
  const hint = document.getElementById("arcade-hint");
  const pad = document.getElementById("arcade-pad");
  if (!canvas || !stage || !playBtn) return;

  const ctx2d = canvas.getContext("2d");
  const DIRS = [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 0, y: -1 }
  ];
  const KEY_DIR = {
    ArrowRight: 0, d: 0, D: 0,
    ArrowDown: 1, s: 1, S: 1,
    ArrowLeft: 2, q: 2, Q: 2, a: 2, A: 2,
    ArrowUp: 3, z: 3, Z: 3, w: 3, W: 3
  };

  const get=id=>document.getElementById('maze-'+id);
  const level=get('level'),fire=get('throw'),pause=get('pause'),sound=get('sound'),score=get('score'),live=get('live');
  let run,settings,walls,soundOn=false;
  const pink='#ff4baf',mint='#00FF68';
  const keyAt=a=>Math.floor(a.x/tile)+','+Math.floor(a.y/tile);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/tile;
  const announce=text=>{live.textContent=text};
  let cols = 21;
  let rows = 19;
  let tile = 26;
  let grid = [];
  let pellets = new Set();
  let player = null;
  let enemies = [];
  let state = "idle";
  let raf = 0;
  let last = 0;
  let enemySpeed;


  let audioCtx = null;
  let bus = null;
  let musicOn = false;
  let musicTimer = 0;
  let musicStep = 0;
  const liveNotes = new Set();
  let lastBlip = 0;

  const MELODY = [220, 262, 294, 330, 392, 330, 294, 262];
  const BASS = [110, 98, 110, 82];

  function publish() {
    stage.dataset.state = state;
    stage.dataset.audio = musicOn ? "on" : "off";
    stage.dataset.cols = String(cols);
    stage.dataset.rows = String(rows);
    if (player) {
      stage.dataset.cell = Math.floor(player.x / tile) + "," + Math.floor(player.y / tile);
    }
  }

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audioCtx) {
      audioCtx = new AC();
      bus = audioCtx.createGain();
      bus.gain.value = 0;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1500;
      bus.connect(filter);
      filter.connect(gfOutput(audioCtx));
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return true;
  }

  function tone(freq, dur, type, vol) {
    if (!audioCtx || !bus) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    liveNotes.add(osc);
    osc.onended = function () { liveNotes.delete(osc); };
  }

  function musicTick() {
    if (!musicOn) return;
    tone(MELODY[musicStep % MELODY.length], 0.24, "triangle", 0.42);
    if (musicStep % 2 === 0) tone(BASS[(musicStep / 2) % BASS.length], 0.3, "square", 0.1);
    musicStep += 1;
    musicTimer = window.setTimeout(musicTick, 340);
  }

  function startMusic() {
    if (!ensureAudio()) return;
    stopAudio();
    musicOn = true;
    musicStep = 0;
    bus.gain.cancelScheduledValues(audioCtx.currentTime);
    bus.gain.setValueAtTime(0.2, audioCtx.currentTime);
    musicTick();
    publish();
  }

  function stopAudio() {
    musicOn = false;
    window.clearTimeout(musicTimer);
    if (bus && audioCtx) {
      bus.gain.cancelScheduledValues(audioCtx.currentTime);
      bus.gain.setValueAtTime(0, audioCtx.currentTime);
    }
    liveNotes.forEach(function (osc) {
      try { osc.stop(); } catch (err) { /* already stopped */ }
    });
    liveNotes.clear();
    publish();
  }

  function blip() {
    if (!musicOn) return;
    const now = performance.now();
    if (now - lastBlip < 50) return;
    lastBlip = now;
    tone(760, 0.04, "square", 0.14);
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function buildMaze(nextCols, nextRows) {
    const cells = Array.from({ length: nextRows }, function () {
      return Array(nextCols).fill(1);
    });
    function carve(x, y) {
      cells[y][x] = 0;
      const dirs = shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]]);
      dirs.forEach(function (dir) {
        const nx = x + dir[0];
        const ny = y + dir[1];
        if (ny > 0 && ny < nextRows - 1 && nx > 0 && nx < nextCols - 1 && cells[ny][nx] === 1) {
          cells[y + dir[1] / 2][x + dir[0] / 2] = 0;
          carve(nx, ny);
        }
      });
    }
    carve(1, 1);
    const punches = Math.floor(nextCols * nextRows * 0.06);
    for (let n = 0; n < punches; n += 1) {
      const x = 1 + Math.floor(Math.random() * (nextCols - 2));
      const y = 1 + Math.floor(Math.random() * (nextRows - 2));
      const horizontal = cells[y][x - 1] === 0 && cells[y][x + 1] === 0;
      const vertical = cells[y - 1][x] === 0 && cells[y + 1][x] === 0;
      if (horizontal || vertical) cells[y][x] = 0;
    }
    return cells;
  }

  function openCells() {
    const list = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (grid[r][c] === 0) list.push({ c: c, r: r });
      }
    }
    return list;
  }

  function cellCenter(cell) {
    return { x: (cell.c + 0.5) * tile, y: (cell.r + 0.5) * tile };
  }

  function blocked(x, y) {
    const pad = tile * 0.3;
    const probes = [[x - pad, y], [x + pad, y], [x, y - pad], [x, y + pad]];
    for (let i = 0; i < probes.length; i += 1) {
      const c = Math.floor(probes[i][0] / tile);
      const r = Math.floor(probes[i][1] / tile);
      if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== 0) return true;
    }
    return false;
  }

  function refillPellets() {
    pellets = new Set();
    openCells().forEach(function (cell) {
      const occupied = (player && cell.c === Math.floor(player.x / tile) && cell.r === Math.floor(player.y / tile))
        || enemies.some(function (enemy) {
          return cell.c === Math.floor(enemy.x / tile) && cell.r === Math.floor(enemy.y / tile);
        });
      if (!occupied) pellets.add(cell.c + "," + cell.r);
    });
  }

  function placeActors() {
    const open = openCells();
    const start = open[0];
    const origin = cellCenter(start);
    player = { x: origin.x, y: origin.y, dir: null, nextDir: null };
    const far = open.filter(function (cell) {
      return Math.abs(cell.c - start.c) + Math.abs(cell.r - start.r) > 7;
    });
    const pool = far.length >= 3 ? far : open.slice(1);
    const count = settings.count;
    enemies = [];
    for (let i = 0; i < count; i += 1) {
      const cell = pool[Math.floor((i + 0.5) * pool.length / count)] || pool[i % pool.length];
      const pos = cellCenter(cell);
      const dir = firstOpenDir(pos.x, pos.y);
      enemies.push({
        x: pos.x,
        y: pos.y,
        dir: dir,
        nextDir: dir,
        cell: cell.c + "," + cell.r,
        until:0
      });
    }
    enemySpeed = settings.speed;
    refillPellets();
  }

  function fitBoard() {
    const width = stage.clientWidth || 640;
    cols = width < 560 ? 15 : 21;
    rows = width < 560 ? 15 : 15;
    tile = 40;
    canvas.width = cols * tile;
    canvas.height = rows * tile;
  }

  function newRound(){
    settings=levels[level.value];
    fitBoard();
    grid=buildMaze(cols,rows);
    placeActors();

    run={time:0,lives:1,safe:0,heart:null,nextHeart:3,shots:[],ready:0,total:pellets.size,face:openDir(player.x,player.y,0)?0:1};
    spawnHeart();
    renderWalls();
  }
  function renderWalls(){
    walls=document.createElement('canvas');
    walls.width=canvas.width;walls.height=canvas.height;
    const g=walls.getContext('2d');
    g.fillStyle='#190e22';g.fillRect(0,0,canvas.width,canvas.height);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const x=c*tile,y=r*tile;
      if(!grid[r][c])continue;
      g.fillStyle='#41203e';g.fillRect(x,y,tile,tile);
      g.fillStyle='#54294f';g.fillRect(x+6,y+6,28,28);
      g.fillStyle='#6e3357';g.fillRect(x+8,y+8,4,4);g.fillRect(x+28,y+28,4,4);
      for(const {x:dx,y:dy} of DIRS){
        if(grid[r+dy]?.[c+dx]===1)continue;
        g.shadowColor='#ff188b';g.shadowBlur=10;g.fillStyle=pink;
        g.fillRect(x+(dx===1?tile-4:0),y+(dy===1?tile-4:0),dx?4:tile,dy?4:tile);
        g.shadowBlur=0;
      }
    }
  }

  function spawnHeart(){
    const free=openCells().filter(c=>{
      const pos=cellCenter(c);
      return distance(pos,player)>2&&enemies.every(e=>distance(e,pos)>1);
    });
    const cell=free[Math.floor(Math.random()*free.length)];
    if(cell)run.heart=cell.c+','+cell.r;
    run.nextHeart=run.time+settings.heart*(.8+.4*Math.random());
  }

  function draw(){
    const g=ctx2d;
    g.drawImage(walls,0,0);
    g.fillStyle='#ffe8bc';
    for(const key of pellets){
      const [c,r]=key.split(',').map(Number);
      g.fillRect(c*tile+17,r*tile+17,6,6);
    }
    if(run.heart){
      const [c,r]=run.heart.split(',').map(Number);
      g.fillStyle='#ff4197';g.shadowColor=pink;g.shadowBlur=9;
      [0,1,2,3,4,5].forEach((i)=>{
        const y=r*tile+8+i*4;
        if(!i){for(const dx of [6,22])g.fillRect(c*tile+dx,y,12,4)}
        else {const k=Math.max(0,i-2)*4;g.fillRect(c*tile+6+k,y,28-k*2,4)}
      });
      g.shadowBlur=0;g.fillStyle='#fff';g.fillRect(c*tile+10,r*tile+12,4,4);
    }
    function actor(a,cop){
      const frozen=cop&&!active(a,run.time);
      const x=Math.round(a.x),y=Math.round(a.y);
      g.save();g.translate(x,y);
      g.fillStyle=cop?'#658eff':mint;
      g.fillRect(-14,15,28,3);
      if(frozen)g.globalAlpha=.45;
      if(!cop&&run.time<run.safe){g.strokeStyle=mint;g.lineWidth=2;g.strokeRect(-18,-18,36,36)}
      drawPose(g,cop?'npc:officer':'npc:maze-runner',frozen?'idle':'run',Math.floor(run.time*9)%4,-16,-19,2);
      if(cop){
        g.fillStyle='#3c64a4';g.fillRect(-11,-18,22,6);g.fillStyle='#a3d1ff';g.fillRect(-12,-12,24,3);
        g.fillStyle='#ffda67';g.fillRect(-2,-17,4,5);g.fillRect(4,0,4,4);
        if(frozen){
          g.globalAlpha=1;g.fillStyle='#771743';g.fillRect(-16,-16,32,23);
          g.fillStyle='#fff';g.font='bold 17px monospace';g.textAlign='center';g.fillText(Math.ceil(a.until-run.time)+'s',0,1);
        }
      }else{
        g.fillStyle=mint;g.fillRect(-10,-18,20,4);g.fillRect(-12,-11,4,9);g.fillRect(8,-11,4,9);
        g.rotate(run.face*Math.PI/2);g.fillRect(16,-4,3,8);g.fillRect(19,-2,3,4);
      }
      g.restore();
    }
    enemies.forEach(e=>actor(e,true));actor(player,false);
    for(const {x,y} of run.shots){
      g.fillStyle='#ff493e';g.fillRect(x-8,y-6,16,13);g.fillStyle=mint;g.fillRect(x-3,y-9,7,4);
    }
    const label='♥ '+run.lives+'  ·  '+(run.total-pellets.size)+' / '+run.total;
    if(score.textContent!==label)score.textContent=label;
    const reload=Math.ceil((run.ready-run.time)*10)/10;
    fire.disabled=reload>0;
    const text=reload>0?'Ready in '+reload.toFixed(1)+'s':'Throw tomato';
    if(fire.textContent!==text)fire.textContent=text;
  }

  function openDir(x, y, dir) {
    const d = DIRS[dir];
    return !blocked(x + d.x * tile * 0.55, y + d.y * tile * 0.55);
  }

  function firstOpenDir(x, y) {
    const options = [0, 1, 2, 3].filter(function (dir) { return openDir(x, y, dir); });
    if (!options.length) return 0;
    return options[Math.floor(Math.random() * options.length)];
  }

  function dirTowardPlayer(enemy) {
    const sc = Math.floor(enemy.x / tile);
    const sr = Math.floor(enemy.y / tile);
    const gc = Math.floor(player.x / tile);
    const gr = Math.floor(player.y / tile);
    const startKey = sc + "," + sr;
    const goalKey = gc + "," + gr;
    if (startKey === goalKey) return enemy.dir;
    const queue = [[sc, sr]];
    const parent = new Map();
    parent.set(startKey, "");
    let found = false;
    for (let i = 0; i < queue.length; i += 1) {
      const c = queue[i][0];
      const r = queue[i][1];
      if (c === gc && r === gr) {
        found = true;
        break;
      }
      for (let dir = 0; dir < 4; dir += 1) {
        const nc = c + DIRS[dir].x;
        const nr = r + DIRS[dir].y;
        const key = nc + "," + nr;
        if (parent.has(key)) continue;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== 0) continue;
        parent.set(key, c + "," + r);
        queue.push([nc, nr]);
      }
    }
    if (!found) return firstOpenDir(enemy.x, enemy.y);
    let step = goalKey;
    let guard = 0;
    while (parent.get(step) !== startKey) {
      step = parent.get(step);
      guard += 1;
      if (!step || guard > cols * rows) return firstOpenDir(enemy.x, enemy.y);
    }
    const nc = Number(step.split(",")[0]);
    const nr = Number(step.split(",")[1]);
    if (nc > sc) return 0;
    if (nr > sr) return 1;
    if (nc < sc) return 2;
    return 3;
  }

  function chooseEnemyDir(enemy) {
    const chase = dirTowardPlayer(enemy);
    if (openDir(enemy.x, enemy.y, chase)) return chase;
    return firstOpenDir(enemy.x, enemy.y);
  }

  // Buffered turns are resolved at tile centres, even on a short tap.
  function moveActor(a,dt,speed,isPlayer){
    if(!a.target){
      const dir=isPlayer?(a.nextDir!=null&&openDir(a.x,a.y,a.nextDir)?a.nextDir:a.dir):chooseEnemyDir(a);
      if(dir==null||!openDir(a.x,a.y,dir))return;
      if(isPlayer){run.face=dir;if(a.nextDir===dir)a.nextDir=null}
      a.dir=dir;
      a.target={x:a.x+DIRS[dir].x*tile,y:a.y+DIRS[dir].y*tile};
    }
    const step=Math.min(speed*tile*dt,Math.hypot(a.x-a.target.x,a.y-a.target.y));
    a.x+=DIRS[a.dir].x*step;a.y+=DIRS[a.dir].y*step;
    if(distance(a,a.target)<.001){Object.assign(a,a.target);a.target=null}
  }
  function shoot(){
    if(state!=='playing'||run.time<run.ready)return;
    run.shots.push({x:player.x,y:player.y,dir:run.face});
    run.ready=run.time+settings.delay;
    if(musicOn)tone(330,.08,'triangle',.18);
  }
  function advance(dt){
    run.time+=dt;
    moveActor(player,dt,4.7,true);
    run.shots=run.shots.filter(s=>{
      const d=DIRS[s.dir];
      s.x+=d.x*tile*dt*11;s.y+=d.y*tile*dt*11;
      if(blocked(s.x,s.y))return false;
      const cop=enemies.find(e=>active(e,run.time)&&distance(e,s)<.65);
      if(!cop)return true;
      stun(cop,run.time);announce('Cop frozen · 15 seconds');return false;
    });
    enemies.forEach(e=>{if(active(e,run.time))moveActor(e,dt,enemySpeed,false)});
    if(run.time>=run.nextHeart)spawnHeart();
    const key=keyAt(player);
    if(key===run.heart){announce('Pink heart · extra life');run.nextHeart=run.time+settings.heart*.5}
    if(collect(run,key,pellets))blip();
    if(pellets.size&&contact(run,enemies,e=>distance(e,player)<.64))announce('Life lost · brief shield');
    state=progress(run,pellets);
  }
  function frame(now){
    if(state!=='playing')return;
    let elapsed=Math.min(.25,(now-last)/1000);
    last=now;
    while(elapsed>0&&state==='playing'){
      const dt=Math.min(1/60,elapsed);advance(dt);elapsed-=dt;
    }
    publish();draw();
    if(state==='playing')raf=requestAnimationFrame(frame);
    else finish();
  }
  function finish(){
    stopAudio();
    pause.hidden=fire.hidden=true;
    pad.classList.remove('is-on');
    dialog.hidden=false;
    dialog.querySelector('p').textContent=(state==='won'?'YOU WON!':'Game over')+' · '+level.value+' · '+(run.total-pellets.size)+'/'+run.total+' dots';
    restartBtn.focus({preventScroll:true});
  }
  function begin(){
    resume.hidden=true;dialog.hidden=true;state='playing';level.disabled=true;
    playBtn.hidden=hint.hidden=true;pause.hidden=fire.hidden=false;
    pause.textContent='Pause';pad.classList.add('is-on');
    announce('Space · tomato   /   P · pause');
    document.dispatchEvent(new Event('gf:journal-play'));
    if(soundOn)startMusic();
    canvas.focus({preventScroll:true});
    last=performance.now();publish();raf=requestAnimationFrame(frame);
  }
  function togglePause(){
    if(state==='paused'){begin();return}
    if(state!=='playing')return;
    cancelAnimationFrame(raf);state='paused';stopAudio();publish();
    pause.textContent='Resume';announce('Paused · press P or Resume');
  }
  function restart(){newRound();draw();begin()}
  function setDir(dir,down){
    if(state!=='playing'||!down)return;
    player.nextDir=dir;
    if(player.target&&Math.abs(dir-player.dir)===2){
      player.target.x-=DIRS[player.dir].x*tile;
      player.target.y-=DIRS[player.dir].y*tile;
      player.dir=run.face=dir;
    }else if(!player.target)run.face=dir;
  }
  window.addEventListener('keydown',event=>{
    if(document.querySelector('.gf-exit')||!['playing','paused'].includes(state)||event.ctrlKey||event.metaKey||event.altKey||event.target.matches?.('input,select,textarea'))return;
    if(event.key.toLowerCase()==='p'){if(!event.repeat)togglePause();return}
    if(state!=='playing')return;
    if(event.code==='Space'&&!event.target.matches?.('button,a,summary')){
      event.preventDefault();if(!event.repeat)shoot();
    }else if(Object.hasOwn(KEY_DIR,event.key)){
      event.preventDefault();if(!event.repeat)setDir(KEY_DIR[event.key],true);
    }
  });
  fire.onclick=()=>{shoot();canvas.focus({preventScroll:true})};
  pause.onclick=togglePause;
  sound.onclick=()=>{
    soundOn=!soundOn;sound.textContent=soundOn?'Sound on':'Sound off';
    sound.setAttribute('aria-pressed',String(soundOn));
    if(soundOn&&state==='playing')startMusic();else stopAudio();
    if(state==='playing')canvas.focus({preventScroll:true});
  };
  const suspend=()=>{if(state==='playing')togglePause()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('pagehide',suspend);
  document.addEventListener('gf:exit-open',suspend);
  get('menu').onclick=()=>{
    state='idle';level.disabled=false;playBtn.hidden=hint.hidden=false;dialog.hidden=true;
    try{resume.hidden=!savedRound()}catch{}
    announce('Choose a level');newRound();publish();draw();level.focus();
  };
  level.onchange=()=>{newRound();draw();publish()};
  pad.querySelectorAll("[data-dir]").forEach(function (button) {
    const dir = Number(button.dataset.dir);
    function press(event) {
      event.preventDefault();
      button.classList.add("is-down");
      setDir(dir, true);
    }
    function release() {
      button.classList.remove("is-down");
      setDir(dir, false);
    }
    button.addEventListener("click",e=>{if(e.detail===0)setDir(dir,true)});
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  });

  playBtn.addEventListener("click", function () {
    if(state==='idle')brief('Clear every dot. Arrows or touch move you. Throw tomatoes with Space to freeze cops for 15 seconds. Pink hearts give a life.',()=>{begin();stage.scrollIntoView({block:'center'})});
  });

  restartBtn.addEventListener("click", restart);

  window.addEventListener('resize',()=>{if(state==='idle'){newRound();draw();publish()}});
  newRound();
  state = "idle";
  const key='gf:maze:v1';
  function savedRound(){
    const raw=localStorage.getItem(key);
    const record=recovery(localStorage,key).read();
    return record?.base===raw?record.snapshot:raw;
  }
  const resume=document.createElement('button');
  resume.className='start';resume.type='button';resume.hidden=true;
  resume.textContent='Resume saved maze';playBtn.after(resume);
  try{resume.hidden=!savedRound()}catch{}
  resume.onclick=()=>{
    if(state==='playing')return;
    try{
      const v=JSON.parse(savedRound());
      if(!Object.hasOwn(levels,v.level)||![15,21].includes(v.cols)||v.grid.length!==15||
       !v.grid.every(row=>Array.isArray(row)&&row.length===v.cols&&row.every(n=>n===0||n===1))||
       !Array.isArray(v.pellets)||v.enemies.length!==levels[v.level].count||!Array.isArray(v.run.shots)||
       ![v.player,...v.enemies,...v.run.shots].every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)&&
         (a.dir===null||[0,1,2,3].includes(a.dir))))throw Error();
      level.value=v.level;settings=levels[v.level];enemySpeed=settings.speed;
      cols=v.cols;rows=15;grid=v.grid;canvas.width=cols*tile;canvas.height=rows*tile;
      player=v.player;enemies=v.enemies;run=v.run;pellets=new Set(v.pellets);
      renderWalls();draw();begin();
    }catch{announce('Maze recovery unavailable.')}
  };
  bindCampaign({
    key,maze:true,current:()=>localStorage.getItem(key),
    snapshot:()=>['playing','paused'].includes(state)?JSON.stringify({
      items:[],level:level.value,cols,grid,player,enemies,run,pellets:[...pellets]
    }):null,
    commit(raw){localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)throw Error()}
  });
  publish();
  draw();
})();
