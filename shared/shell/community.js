import { modalSoundToggle } from './sound-toggle.js';
import { validateProposal } from '../community/validate.js';
import receiver from '../community/receiver.json' with { type: 'json' };

const endpoint = typeof receiver.endpoint === 'string' ? receiver.endpoint : '';
const RATE_KEY = 'girvinia.trace.until';

export function openCommunity() {
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'width:min(92vw,560px);max-height:85vh;overflow:auto;background:#102416;color:#D0D2CC;border:3px solid #777D77;font:14px monospace';
  const form = document.createElement('form');
  form.noValidate = true;
  form.style.cssText = 'display:grid;gap:10px';
  const title = document.createElement('h2');
  title.textContent = 'LEAVE YOUR TRACE';
  form.append(title);
  const intro = document.createElement('p');
  intro.textContent = 'Suggest a character, place, artist, quest or sound. Girvinia_Floow reviews every contribution before publication. Nothing here is published automatically. Do not include private information.';
  form.append(intro);

  function field(name, label, type, required = false, choices = []) {
    const wrap = document.createElement('label');
    wrap.textContent = label;
    wrap.style.display = 'grid';
    const input = document.createElement(choices.length ? 'select' : type === 'textarea' ? 'textarea' : 'input');
    input.name = name;
    if (choices.length) {
      for (const value of choices) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value;
        input.append(option);
      }
    } else if (type !== 'textarea') input.type = type;
    if (required) input.setAttribute('aria-required', 'true');
    input.maxLength = type === 'textarea' ? 1500 : 300;
    input.style.cssText = 'width:100%;box-sizing:border-box;padding:8px';
    wrap.append(input);
    form.append(wrap);
    return input;
  }

  field('kind', 'Contribution type', '', true, ['Character', 'Place', 'Artist', 'Quest', 'Sound']);
  const world = field('world', 'World', '', true, ['Tunis', 'Belgrade', 'Both']);
  world.value = location.pathname.includes('/tunis/') ? 'Tunis' : 'Belgrade';
  field('name', 'Name', 'text', true);
  field('location', 'Neighborhood / location', 'text');
  field('description', 'Story / description', 'textarea', true);
  field('appearance', 'Appearance / atmosphere', 'textarea');
  field('attributes', 'Personality / activities / abilities', 'textarea');
  field('dialogue', 'Suggested dialogue', 'textarea');
  for (const [key, label] of [['map', 'Google Maps / website'], ['music', 'SoundCloud / Bandcamp / Spotify'], ['social', 'Public social profile']]) {
    field(key, label, 'url');
  }
  field('credit', 'Optional credit nickname', 'text');
  const honeypot = field('company', 'Company', 'text');
  honeypot.tabIndex = -1;
  honeypot.autocomplete = 'off';
  honeypot.setAttribute('aria-hidden', 'true');
  honeypot.parentElement.style.cssText = 'position:absolute;left:-9999px;height:0;overflow:hidden';
  const consent = field('consent', 'I have permission to share this material and agree to editorial adaptation and review.', 'checkbox', true);
  consent.style.width = 'auto';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  form.append(status);
  const send = document.createElement('button');
  send.type = 'submit';
  send.textContent = endpoint ? 'Submit for review' : 'Export proposal';
  form.append(send);
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Back';
  close.onclick = () => dialog.close();
  form.append(close);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.consent = consent.checked ? 'on' : '';
    const check = validateProposal(data);
    if (!check.ok) {
      status.textContent = check.errors[0];
      return;
    }
    let until = 0;
    if(location.hash!=='#gf') try { until = Number(localStorage.getItem(RATE_KEY)) || 0; } catch { until = 0; }
    if (until > Date.now()) {
      status.textContent = 'Wait a few seconds before another proposal.';
      return;
    }
    if(location.hash!=='#gf') try { localStorage.setItem(RATE_KEY, String(Date.now() + 15000)); } catch { /* private mode */ }
    if (!endpoint) {
      const blob = new Blob([JSON.stringify({ ...data, company: undefined }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'girvinia-proposal.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Proposal exported on this device. Online submission is not configured, so nothing was sent or published.';
      return;
    }
    status.textContent = 'Sending to the private review queue…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, token: receiver.token || '' })
      });
      const body = await response.json();
      if (!response.ok || !body || body.ok !== true) {
        status.textContent = (body && body.error) || 'The private queue refused the proposal. Nothing was published.';
        return;
      }
      status.textContent = body.status || 'Stored for review. It is not published.';
    } catch {
      status.textContent = 'The private queue could not be reached. Nothing was published.';
    }
  });

  dialog.append(form);
  const sound = modalSoundToggle();
  if (sound) dialog.prepend(sound);
  document.body.append(dialog);
  dialog.addEventListener('keydown', (event) => event.stopPropagation());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.showModal();
}
