// Derive game-local records from the engines' own fields. A single campaign
// transaction keeps quest dependencies and reward grants in step with each other.
import {readPlatform} from '../../shared/gameplay/records.js';
export function checkpoints(world,state){
 const games={};
 const belgrade=world==='belgrade';
 if(!belgrade&&world!=='tunis')throw Error('Unknown world');
 const platform=belgrade?'B34':'T15';
 if(state.platform?.[belgrade?'T15':'B34'])throw Error('Foreign platform checkpoint');
 for(const id of belgrade?['BL-SHOP','BL-FREQ','BL-ESCAPE']:['T01','T08']){
   games[id]={done:belgrade?state.flags?.[id]===true:state.done?.includes(id)===true,inventory:[]};
 }
 if(belgrade&&state.echoes?.includes('E-DIMM-01'))games['BL-FREQ'].inventory.push('E-DIMM-01');
 const run=readPlatform(state.platform)[platform];
 games[platform]={done:!!run?.done,inventory:run?.collected||[],rewards:run?.rewards||[]};
 return games;
}
