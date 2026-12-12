// QA26 opens Room Tone as soon as a character starts. Map keys do nothing
// while that dialog is open, and closing it puts focus back on Main story.
// Return to the map, then focus the map canvas so the next Enter does not
// open the story again.
export async function dismissStory(page) {
  const story = page.locator('dialog.rt-modal');
  if (!(await story.count())) return;
  await story.getByRole('button', { name: 'Back to map', exact: true }).click();
  await story.waitFor({ state: 'detached' });
  const map = page.locator('#panel canvas[data-map-view], #scene canvas[data-map-view]').last();
  if (await map.count()) await map.focus();
}
