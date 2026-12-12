const KINDS = new Set(['Business','Organisation','Character', 'Place', 'Artist', 'Quest', 'Sound']);
const WORLDS = new Set(['Tunis', 'Belgrade', 'Both']);
const LIMITS = { name: 80, location: 120, description: 1500, appearance: 800, attributes: 800, dialogue: 800, credit: 80 };

export function validateProposal(data) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, errors: ['Empty proposal.'] };
  if (String(data.company || '').trim()) return { ok: false, errors: ['Spam check failed.'] };
  if (!KINDS.has(data.kind)) errors.push('Choose a contribution type.');
  if (!WORLDS.has(data.world)) errors.push('Choose Tunis, Belgrade, or both.');
  const name = String(data.name || '').trim();
  if (name.length < 2) errors.push('Add a name.');
  const description = String(data.description || '').trim();
  if (description.length < 8) errors.push('Add a short description.');
  if (data.consent !== true && data.consent !== 'on' && data.consent !== 'true') errors.push('Consent is required.');
  for (const [key, max] of Object.entries(LIMITS)) {
    if (String(data[key] || '').length > max) errors.push(key + ' is too long.');
  }
  for (const key of ['map', 'music', 'social']) {
    const value = String(data[key] || '').trim();
    if (!value) continue;
    if (!/^https:\/\/[^\s]+$/i.test(value) || value.length > 300) errors.push(key + ' must be an HTTPS link.');
  }
  return errors.length ? { ok: false, errors } : { ok: true, errors: [] };
}
