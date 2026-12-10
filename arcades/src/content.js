const FILES = ['balance', 'characters', 'world', 'items', 'scenes', 'dialogues', 'echoes', 'games', 'greetings', 'music-passport'];

export async function loadContent() {
  const content = {};
  for (const name of FILES) {
    const response = await fetch(new URL(`../data/${name}.json`, import.meta.url));
    if (!response.ok) throw new Error(`Missing data file: ${name}`);
    content[name] = await response.json();
  }
  const studio = await fetch(new URL('../data/studio-scenes.json', import.meta.url));
  if (!studio.ok) throw new Error('Missing data file: studio-scenes');
  Object.assign(content.scenes, await studio.json());
  return content;
}
