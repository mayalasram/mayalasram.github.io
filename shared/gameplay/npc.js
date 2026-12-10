const STATES = ['IDLE', 'WALK', 'TALK', 'REACT', 'TRADE', 'GIVE_QUEST', 'COMPLETE_QUEST', 'LEAVE'];

export function createNpc(spec) {
  return {
    id: spec.id,
    name: spec.name,
    x: spec.x,
    y: spec.y,
    state: 'IDLE',
    line: spec.line,
    quest: spec.quest || '',
    color: spec.color
  };
}

export function talkTo(npc, progress) {
  if (!STATES.includes(npc.state)) npc.state = 'IDLE';
  if (npc.quest && progress.quests[npc.quest]) {
    npc.state = 'COMPLETE_QUEST';
    return `${npc.name} nods. That talk already happened.`;
  }
  npc.state = npc.quest ? 'GIVE_QUEST' : 'TALK';
  if (npc.quest) progress.quests[npc.quest] = true;
  return npc.line;
}
