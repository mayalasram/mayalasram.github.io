// Immutable ids stay on the left. Display names are never stored here.
// Introductions are the new lines. Bios are the lines already in the continuity register.

export const TUNIS_CAST = [
  {
    id: 'Zoufreya',
    name: 'Zoufreya',
    title: 'The Listener',
    tool: 'radio',
    toolLabel: 'Portable radio',
    intro: 'Some things disappear before anyone notices. Zoufreya listens to what the city is slowly forgetting.',
    bio: 'Zoufreya listens. The radio is hers.',
    traits: ['Patient', 'Keeps the coast between stations', 'Hears a street before she names it'],
    accent: '#C6BA9E'
  },
  {
    id: 'Zoufri',
    name: 'Zoufri',
    title: 'The Observer',
    tool: 'camera',
    toolLabel: 'Camera',
    intro: 'Every street holds a story. Zoufri collects the little things that others walk past.',
    bio: 'Zoufri frames the street. The camera is his.',
    traits: ['Curious', 'Frames people, not monuments', 'Keeps the small things'],
    accent: '#8A5A3A'
  }
];

export const BELGRADE_CAST = [
  {
    id: 'nika',
    name: 'Nika',
    title: 'The Listener',
    tool: 'radio',
    toolLabel: 'Portable radio',
    intro: 'Nika believes that silence is never really silent. Somewhere between the frequencies, something is waiting to be heard.',
    bio: 'Nika carries a portable radio. She notices frequencies other people walk past. Mint is her accent.',
    traits: ['Listener', 'Mint accent', 'Treats silence as a place'],
    accent: '#7EBB89'
  },
  {
    id: 'vuk',
    name: 'Vuk',
    title: 'The Observer',
    tool: 'camera',
    toolLabel: 'Camera',
    intro: 'Vuk photographs moments that might never happen again. Some memories are easier to frame than to understand.',
    bio: 'Vuk carries a camera. He frames what a street would rather leave unnamed. The story does not change, but what he can see does.',
    traits: ['Observer', 'Steel blue', 'Frames what might not return'],
    accent: '#778D9E'
  }
];

export function findCast(list, id) {
  return list.find((person) => person.id === id) || null;
}
