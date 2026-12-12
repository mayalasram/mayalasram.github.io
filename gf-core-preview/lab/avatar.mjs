export const options=Object.freeze({skin:['#F0C5A4','#C58D69','#925E46','#603D30'],hair:['Short','Long','Bun','Shaved'],hairColor:['#202222','#694536','#BFC7CC','#B65350'],top:['Jacket','T-shirt','Hoodie'],bottom:['Cargo','Jeans','Skirt'],shoes:['Sneakers','Boots'],accessory:['None','Headphones','Glasses','Bandana'],companion:['Visible','Hidden'],tool:['Radio','Camera']});
export function avatar(value={}){if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid avatar');return Object.fromEntries(Object.entries(options).map(([k,choices])=>{const v=value[k]??choices[0];if(!choices.includes(v))throw Error('Invalid '+k);return [k,v]}))}
export function drawAvatar(ctx,value,accent='#32C96A',motion=null){
 const a=avatar(value);
 if(!motion)ctx.clearRect(0,0,48,64);
 const stride=motion?.stride||0;
const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};if(a.hair!=='Shaved')r(13,5,22,24,a.hairColor);if(a.hair==='Long')r(10,13,28,25,a.hairColor);if(a.hair==='Bun')r(19,1,10,8,a.hairColor);r(16,12,16,16,a.skin);if(a.hair!=='Shaved')r(14,8,20,7,a.hairColor);r(19,18,2,2,'#202222');r(27,18,2,2,'#202222');r(22,24,4,1,'#925E46');r(21,28,6,4,a.skin);r(12,32,24,16,a.top==='T-shirt'?'#D3D6D1':'#484C4B');if(a.top==='Hoodie')r(17,30,14,5,'#A6AAA7');r(9,34,5,13,a.skin);r(34,34,5,13,a.skin);r(22,33,3,12,accent);r(13,47,22,9,a.bottom==='Jeans'?'#649AC4':'#343938');if(a.bottom!=='Skirt'){r(13,54,10,5,'#343938');r(25,54,10,5,'#343938')}else{r(16,56,6,3,a.skin);r(26,56,6,3,a.skin)}if(a.bottom==='Cargo'){r(12,49,5,5,'#A6AAA7');r(31,49,5,5,'#A6AAA7')}r(11,59-stride,12,4,a.shoes==='Boots'?'#202222':'#ECEAE1');r(25,59+stride,12,4,a.shoes==='Boots'?'#202222':'#ECEAE1');if(a.accessory==='Headphones'){r(12,9,3,13,accent);r(33,9,3,13,accent);r(15,5,18,3,accent)}if(a.accessory==='Glasses'){r(17,17,7,4,'#484C4B');r(25,17,7,4,'#484C4B')}if(a.accessory==='Bandana')r(14,10,20,4,accent);if(a.tool==='Radio'){
 r(35,39,10,11,'#15191e');r(36,40,7,3,accent);r(42,33,2,7,'#a0afa9');r(37,45,5,2,'#9ca19d');
 }else{
 r(34,40,13,9,'#17191e');r(36,38,5,2,'#17191e');r(38,42,6,5,'#9aa5b0');r(39,43,4,3,'#202631');
 }
 if(a.companion==='Visible'){r(40,25,3,9,accent);r(37,28,9,3,accent)}}

// Same artwork as the Studio, fitted to the original 16 x 22 collision footprint.
export function drawPlayer(ctx,appearance,accent,pose,frame,x,y,scale,direction){
 const moving=['walk','run','climb','swim'].includes(pose);
 const stride=moving?[0,3,0,-3][frame%4]:0;
 const low=['crouch','crawl','slide','sit'].includes(pose);
 ctx.save();
 try{
   ctx.translate(Math.round(x),Math.round(y+(low?7:stride?-.6:0)*scale));
   ctx.scale(scale/3,scale*(low?15:22)/64);
   drawAvatar(ctx,appearance,accent,{stride});
   if(direction==='back') {
     ctx.fillStyle=appearance.hair==='Shaved'?appearance.skin:appearance.hairColor;
     ctx.fillRect(16,13,16,14);
   }
 }finally{ctx.restore()}
}
