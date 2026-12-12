export const levels={
 easy:{count:2,speed:2.05,delay:0.85,heart:9},
 normal:{count:3,speed:2.85,delay:1.25,heart:13},
 hard:{count:4,speed:3.65,delay:1.65,heart:18}
};
export const active=(cop,time)=>time>=cop.until;
export function stun(cop,time){cop.until=time+15}
export function contact(run,cops,touching){
 if(run.time<run.safe||!cops.some(c=>active(c,run.time)&&touching(c)))return false;
 run.safe=run.time+2.5;
 run.lives--;
 return true;
}
export function collect(run,key,dots){
 if(run.heart===key){run.lives++;run.heart=null}
 return dots.delete(key);
}
export function progress(run,dots){
 return dots.size===0?'won':run.lives<=0?'over':'playing';
}
