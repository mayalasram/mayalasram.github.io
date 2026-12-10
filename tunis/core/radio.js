const PROFILE = 'https://soundcloud.com/emineusource';
const EMBED = 'https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Femineusource&auto_play=false&hide_related=true&show_comments=false&show_user=true&visual=false';

function button(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

function loadWidgetApi() {
  if (window.SC && window.SC.Widget) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://w.soundcloud.com/player/api.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('SoundCloud widget unavailable'));
    document.head.append(script);
  });
}

export function mountRadio(host, hooks) {
  let widget = null;
  let open = false;
  let minimized = false;
  const panel = document.createElement('section');
  panel.className = 'radio-panel';
  panel.hidden = true;
  const title = document.createElement('h2');
  title.textContent = 'Radio';
  const who = document.createElement('p');
  who.textContent = 'Emine. Tunis Based DJ. Public SoundCloud profile. This is not a partnership.';
  const status = document.createElement('p');
  status.setAttribute('aria-live', 'polite');
  const frameWrap = document.createElement('div');
  frameWrap.className = 'radio-frame';
  const volume = document.createElement('input');
  volume.type = 'range';
  volume.min = '0';
  volume.max = '100';
  volume.value = '70';
  volume.setAttribute('aria-label', 'Radio volume');
  volume.addEventListener('input', () => {
    if (widget) widget.setVolume(Number(volume.value));
  });
  const link = document.createElement('a');
  link.href = PROFILE;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open the SoundCloud profile';
  function stamp() {
    const bag = hooks.passport();
    status.textContent = bag.includes('emine')
      ? 'Music Passport: Emine is discovered. Track titles stay inside the official player.'
      : 'Music Passport: not discovered yet.';
  }
  async function play() {
    hooks.onDiscover('emine');
    stamp();
    if (!frameWrap.querySelector('iframe')) {
      const iframe = document.createElement('iframe');
      iframe.title = 'Emine on SoundCloud';
      iframe.allow = 'autoplay';
      iframe.src = EMBED;
      iframe.width = '100%';
      iframe.height = '140';
      frameWrap.append(iframe);
      try {
        await loadWidgetApi();
        widget = window.SC.Widget(iframe);
        widget.bind(window.SC.Widget.Events.READY, () => widget.setVolume(Number(volume.value)));
      } catch {
        status.textContent = 'The embedded player did not load. The profile link still opens SoundCloud.';
      }
    }
    if (widget) widget.play();
    hooks.duckMusic(true);
  }
  function pause() {
    if (widget) widget.pause();
    hooks.duckMusic(false);
  }
  function hide(full) {
    pause();
    panel.hidden = true;
    open = false;
    if (full) {
      frameWrap.replaceChildren();
      widget = null;
      minimized = false;
    }
  }
  const art = document.createElement('canvas');
  art.className = 'radio-art';
  art.width = 96;
  art.height = 64;
  art.setAttribute('aria-hidden', 'true');
  const pen = art.getContext('2d');
  pen.imageSmoothingEnabled = false;
  pen.fillStyle = '#454B47';
  pen.fillRect(8, 18, 80, 38);
  pen.fillStyle = '#A9E5C6';
  pen.fillRect(16, 26, 30, 16);
  pen.fillStyle = '#303934';
  pen.fillRect(20, 30, 8, 8);
  pen.fillStyle = '#F49BC2';
  pen.fillRect(56, 30, 18, 18);
  pen.fillStyle = '#CDD0C7';
  pen.fillRect(28, 48, 40, 4);
  panel.append(
    art,
    title,
    who,
    status,
    frameWrap,
    volume,
    button('Play', play),
    button('Pause', pause),
    button('Minimize', () => {
      minimized = !minimized;
      frameWrap.hidden = minimized;
    }),
    button('Close', () => hide(true)),
    link
  );
  host.append(panel);
  return {
    toggle() {
      open = !open;
      panel.hidden = !open;
      if (open) {
        hooks.onDiscover('emine');
        stamp();
      } else pause();
    },
    close() { hide(true); }
  };
}
