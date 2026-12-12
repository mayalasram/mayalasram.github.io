// Fixed-size film stage, positions in pixels and time in seconds. No saved mid-take state.
export const games=['lens','till','mix','jump','walk','jump','tune','beat','duel','beat','choice','fold','carry','beat','memory','jump','lens','route','splice','dawn'];
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const platforms=n=>n===6?[[0,199,75],[98,167,64],[185,134,57],[265,104,67],[354,74,126]]:
 n===16?[[0,195,76],[108,163,66],[211,190,57],[307,149,63],[393,121,87]]:
 [[0,193,83],[109,159,74],[217,183,58],[303,143,70],[401,170,79]];
export const maze=[
 '###########',
 '#...#.....#',
 '###.#.###.#',
 '#...#...#.#',
 '#.#####.#.#',
 '#.......#.#',
 '###########'
];
export function layout(n){
 const rows=maze.slice();
 if(n===13){rows[2]='#.#.#.###.#';rows[4]='#.###.#.#.#'}
 if(n===18){rows[2]='#.#.#.#.#.#';rows[3]='#...#.....#';rows[4]='#.#.###.#.#'}
 return rows;
}
export function make(n,call=0){
 const mode=games[n-1],ledges=platforms(n);
 const targets={1:[.68,.27],3:[.2,.6,.4],7:[.25,.75,.5],12:[[.25,.75],[.63,.37],[.8,.2]][call],17:[.72,.48,.21],19:[.17,.5,.83]};
 const path=n===18?[[1,5],[5,5],[7,5],[7,3],[5,1],[9,1]]:n===13?[[3,1],[1,4],[5,5],[5,2],[9,5]]:[[3,3],[7,5],[9,5]];
 return {n,mode,t:0,score:0,life:3,win:false,hit:0,flash:0,x:30,y:ledges[0][1],vx:0,vy:0,floor:0,ledges,
  map:layout(n),path,col:1,row:1,wait:0,foe:369,guard:false,attack:0,stun:0,wind:0,cycle:1.8,enemy:5,combo:0,
  pos:.05,lock:0,targets:targets[n],drops:[],spawn:0,serial:0,sum:0,
  beats:n===8?[1,2,3,4]:n===10?[1,1.5,2.5,3,4.5,5]:[1,2,3,5,6,7],cursor:0,
  deck:[0,1,2,0,1,2].map((v,i)=>({v,i,done:false})),open:[],index:0};
}
export function shuffleCards(s,random=Math.random){
 for(let j=5;j>0;j--){const k=Math.floor(random()*(j+1));[s.deck[j],s.deck[k]]=[s.deck[k],s.deck[j]]}
}
function hurt(s){
 if(s.hit>0)return;
 s.hit=1.05;s.life--;
 if(!s.life){s.lost=true;return}
 if(s.mode==='jump'){s.x=30;s.floor=0;s.y=s.ledges[0][1];s.vx=s.vy=0;s.score=0}
}
export function target(s){
 const base=s.targets?.[s.score]??0;
 return base+(s.n===7||s.n===17?.055*Math.sin(s.t*2.1):0);
}
export function step(s,k,dt){
 if(s.win||s.lost)return;
 s.t+=dt;s.hit=Math.max(0,s.hit-dt);s.flash=Math.max(0,s.flash-dt);s.wait=Math.max(0,s.wait-dt);
 const dx=Number(!!k.right)-Number(!!k.left),dy=Number(!!k.down)-Number(!!k.up);
 const point=()=>{s.score++;s.flash=.24};
 switch(s.mode){
 case 'jump':{
  s.vx+=(dx*149-s.vx)*Math.min(1,dt*18);
  if(k.press&&s.floor>=0){s.vy=-336;s.floor=-1}
  const before=s.y;
  s.x=clamp(s.x+s.vx*dt,9,471);s.vy+=765*dt;s.y+=s.vy*dt;s.floor=-1;
  s.ledges.forEach(([x,y,w],i)=>{
   if(s.vy>=0&&before<=y&&s.y>=y&&s.x>=x-4&&s.x<=x+w+4){
    s.y=y;s.vy=0;s.floor=i;
    if(i===s.score&&Math.abs(s.x-(x+w/2))<22)point();
   }
  });
  const ex=enemyX(s),ey=s.ledges[2][1];
  if(!s.stun&&Math.abs(s.x-ex)<15&&s.y>=ey-18&&s.y<=ey+5){
   if(before<=ey-14&&s.vy>0){s.stun=1;s.vy=-228;s.floor=-1;s.flash=.3}else hurt(s);
  }
  if(s.y>246){s.hit=0;hurt(s)}
  if(s.score===5&&s.floor===4&&s.x>449)s.win=true;
  break;
 }
 case 'duel':{
  s.attack=Math.max(0,s.attack-dt);s.stun=Math.max(0,s.stun-dt);
  s.guard=!!k.guard&&s.attack===0;
  s.x=clamp(s.x+dx*dt*(s.guard?68:158),22,s.foe-27);
  const gap=s.foe-s.x;
  if(!s.stun){
   if(gap>47&&s.wind===0)s.foe-=dt*86;
   s.cycle-=dt;
   if(s.cycle<=0&&gap<68&&s.wind===0)s.wind=.68;
   if(s.wind>0&&(s.wind-=dt)<=0){
    s.wind=0;s.cycle=1.6;
    if(gap<75){
     if(s.guard){s.stun=1.1;s.flash=.33}
     else{hurt(s);s.x=Math.max(22,s.x-29)}
    }
   }
  }
  if(k.press&&!s.attack&&!s.guard){
   s.attack=.32;
   if(gap<67&&(s.stun>0||!s.wind)){
    s.enemy-=s.stun>0?2:1;s.foe=Math.min(456,s.foe+27);s.flash=.23;point();s.stun=0;
    if(s.enemy<=0)s.win=true;
   }
  }
  break;
 }
 case 'walk':case 'route':case 'carry':{
  if(s.wait>0)break;
  if(dx||dy){
   const x=s.col+dx,y=s.row+(dx?0:dy);
   if(s.map[y][x]!== '#'){
    s.col=x;s.row=y;s.wait=s.n===13?.24:.14;
    if(s.n===13&&s.last&&s.last!==(dx?'x':'y')&&s.t-s.lastAt<.39&&!k.guard)hurt(s);
    s.last=dx?'x':'y';s.lastAt=s.t;
   }
  }
  if(s.n===5&&s.row===5&&s.col===patrol(s)&&!k.guard)hurt(s);
  const [tx,ty]=s.path[s.score];
  if(s.col===tx&&s.row===ty){point();s.win=s.score===s.path.length}
  break;
 }
 case 'till':{
  s.x=clamp(s.x+dx*dt*240,22,458);
  s.spawn-=dt;
  if(s.spawn<=0){
   const i=s.serial++;s.spawn=1.18;s.drops.push({x:[68,292,158,358,252,121][i%6],y:22,v:[2,7,3,8,5,4][i%6]});
  }
  for(const a of s.drops){
   a.y+=dt*82;
   if(a.y>=179&&a.y<198&&Math.abs(a.x-s.x)<31&&k.action){
    s.sum+=a.v;a.y=230;point();
    if(s.sum===10)s.win=true;
    if(s.sum>10){s.sum=0;s.score=0;hurt(s)}
   }
  }
  s.drops=s.drops.filter(a=>a.y<220);break;
 }
 case 'beat':{
  const t=s.t*.98,delta=t-s.beats[s.score];
  if(k.press&&Math.abs(delta)<.22){point();s.win=s.score===s.beats.length}
  else if(k.press||delta>.23){s.hit=.32;s.t=-.45;s.score=0}
  break;
 }
 case 'memory':{
  if(s.wait)break;
  if(s.open.length===2)s.open=[];
  if(dx||dy){s.index=(s.index+dx+dy*3+6)%6;s.wait=.16}
  if(k.press&&!s.open.includes(s.index)&&!s.deck[s.index].done){
   s.open.push(s.index);
   if(s.open.length===2){
    const [a,b]=s.open.map(i=>s.deck[i]);
    if(a.v===b.v){a.done=b.done=true;point();s.win=s.score===3;s.open=[]}
    else{s.wait=.72;s.hit=.42}
   }
  }
  break;
 }
 case 'dawn':
  s.lock=clamp(s.lock+(k.action?dt:-dt*.65),0,1.7);s.win=s.lock>=1.7;break;
 default:{
  s.pos=clamp(s.pos+dx*dt*.46,0,1);
  const inside=Math.abs(s.pos-target(s))<.058;
  if(!k.action)s.ready=true;
  if(!s.ready)break;
  s.lock=inside&&k.action?s.lock+dt:0;
  if(s.lock>=.4){s.lock=0;s.ready=false;point();s.win=s.score===s.targets.length}
 }
 }
}
export const enemyX=s=>s.ledges[2][0]+29+Math.sin(s.t*3)*18;
export const patrol=s=>Math.round(4+Math.sin(s.t*1.6)*2);
