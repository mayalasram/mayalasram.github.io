export const palette=[['#32C96A','#00FF68'],['#C77D9F','#FF3DAA'],['#649AC4','#36CFFF'],['#9382B5','#B65CFF'],['#C5A363','#FFD83D'],['#B65350','#FF394F'],['#CE9475','#FF793D'],['#9BA66C','#C5FF38']];
export function colors(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return palette[h%8];}
