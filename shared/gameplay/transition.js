import { overlaps } from './collision.js';

export function findPassage(body, passages, wish) {
  if (!wish.crouch && !(wish.y > 0)) return null;
  return (passages || []).find((passage) => overlaps(body, passage)) || null;
}

export function canUse(passage, progress) {
  if (!passage) return false;
  if (passage.item && !(progress.items || []).includes(passage.item)) return false;
  if (passage.quest && !(progress.quests || {})[passage.quest]) return false;
  return true;
}

export function remember(progress, passage) {
  const id = passage.discover || passage.id;
  if (!progress.passages.includes(id)) progress.passages.push(id);
  return id;
}
