import references from '../data/references.json' with { type: 'json' };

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

export function artistEntries(source = references) {
  return (source.entries || []).filter((entry) => entry.referenceType === 'artist');
}

function drawRadio(canvas) {
  const pen = canvas.getContext('2d');
  pen.imageSmoothingEnabled = false;
  pen.clearRect(0, 0, 96, 64);
  pen.fillStyle = '#454B47';
  pen.fillRect(8, 18, 80, 38);
  pen.strokeStyle = '#39FF14';
  pen.strokeRect(8.5, 18.5, 79, 37);
  pen.fillStyle = '#39FF14';
  pen.fillRect(16, 26, 30, 16);
  pen.fillStyle = '#303934';
  pen.fillRect(20, 30, 8, 8);
  pen.fillRect(32, 30, 8, 8);
  pen.fillStyle = '#F49BC2';
  pen.beginPath();
  pen.arc(66, 38, 9, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = '#303934';
  pen.fillRect(64, 30, 4, 8);
  pen.fillStyle = '#CDD0C7';
  pen.fillRect(28, 48, 40, 4);
}

export function mountRadio(host, hooks) {
  const artists = artistEntries();
  let current = artists[0] || null;
  let widget = null;
  let ready = false;
  let audible = false;
  let pending = false;
  let playing = false;
  let resumeExternal = false;
  let open = false;
  let minimized = false;
  const panel = document.createElement('section');
  panel.className = 'radio-panel';
  panel.hidden = true;
  const title = document.createElement('h2');
  title.textContent = 'Radio';
  const card = document.createElement('article');
  card.className = 'artist-card';
  const kicker = document.createElement('p');
  kicker.className = 'real-label';
  kicker.textContent = 'Public profile. Not a partnership.';
  const who = document.createElement('p');
  const track = document.createElement('p');
  track.textContent = 'Track titles appear here when the official player reports one.';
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
    if (widget && ready) widget.setVolume(Number(volume.value));
  });
  const link = document.createElement('a');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open the SoundCloud profile';

  function showArtist(artist) {
    current = artist;
    who.textContent = artist
      ? `${artist.displayName}. ${artist.card || ''}`.trim()
      : 'No artist is listed yet.';
    link.href = artist && artist.officialUrl ? artist.officialUrl : '#';
    link.hidden = !artist || !artist.officialUrl;
    stamp();
  }

  function stamp() {
    const bag = hooks.passport();
    if (!current) {
      status.textContent = 'Music Passport: no artist yet.';
      return;
    }
    status.textContent = bag.includes(current.id)
      ? `Music Passport: ${current.displayName} is discovered.`
      : 'Music Passport: not discovered yet.';
  }

  function paintTrack(sound) {
    if (sound && typeof sound.title === 'string' && sound.title.trim()) {
      track.textContent = sound.title.trim();
    }
  }

  async function ensurePlayer() {
    if (!current || !current.embedUrl) {
      status.textContent = 'This profile has no embed. The official link still opens it.';
      return;
    }
    if (frameWrap.querySelector('iframe')) return;
    const iframe = document.createElement('iframe');
    iframe.title = current.displayName + ' on SoundCloud';
    iframe.width = '100%';
    iframe.height = '140';
    iframe.src = current.embedUrl;
    frameWrap.append(iframe);
    try {
      await loadWidgetApi();
      if (!iframe.isConnected || !frameWrap.contains(iframe)) return;
      widget = window.SC.Widget(iframe);
      widget.bind(window.SC.Widget.Events.READY, () => {
        if (!frameWrap.contains(iframe)) return;
        ready = true;
        widget.setVolume(Number(volume.value));
        if (pending && audible && open) {
          widget.play();
          hooks.duckMusic(true);
        }
      });
      widget.bind(window.SC.Widget.Events.PLAY, () => {
        if (!frameWrap.contains(iframe)) return;
        if (!audible || !open) { widget.pause(); return; }
        playing = true;
        hooks.duckMusic(true);
        widget.getCurrentSound((sound) => paintTrack(sound));
      });
      if (window.SC.Widget.Events.PAUSE) {
        widget.bind(window.SC.Widget.Events.PAUSE, () => { if (!frameWrap.contains(iframe)) return; playing = false; hooks.duckMusic(false); });
      }
    } catch {
      ready = false;
      status.textContent = 'The embedded player did not load. The profile link still opens SoundCloud.';
    }
  }

  async function play() {
    if (!current || !audible || !open) { status.textContent = 'Enable game sound before playing the radio.'; return; }
    hooks.onDiscover(current);
    stamp();
    pending = true;
    await ensurePlayer();
    if (pending && audible && open && ready && widget) {
      widget.play();
      hooks.duckMusic(true);
    }
  }

  function pause() {
    pending = false;
    playing = false;
    resumeExternal = false;
    if (widget && ready) widget.pause();
    hooks.duckMusic(false);
  }

  function setAudible(on) {
    audible = Boolean(on);
    if (!on) {
      if (playing) resumeExternal = true;
      pending = false;
      if (widget && ready) widget.pause();
      playing = false;
      hooks.duckMusic(false);
      return;
    }
    if (open && resumeExternal && widget && ready) {
      resumeExternal = false;
      widget.play();
      hooks.duckMusic(true);
    }
  }

  function hide(full) {
    pause();
    panel.hidden = true;
    open = false;
    if (full) {
      frameWrap.replaceChildren();
      widget = null;
      ready = false;
      minimized = false;
      track.textContent = 'Track titles appear here when the official player reports one.';
    }
  }

  const art = document.createElement('canvas');
  art.className = 'radio-art';
  art.width = 96;
  art.height = 64;
  art.setAttribute('aria-hidden', 'true');
  drawRadio(art);
  const picker = document.createElement('div');
  picker.className = 'controls';
  if (artists.length > 1) {
    artists.forEach((artist) => {
      picker.append(button(artist.displayName, () => {
        pause();
        frameWrap.replaceChildren();
        widget = null;
        ready = false;
        showArtist(artist);
      }));
    });
  }
  card.append(kicker, who, track);
  panel.append(
    art,
    title,
    card,
    status,
    picker,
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
  showArtist(current);
  return {
    toggle(id) {
      if (id) {
        const next = artists.find((artist) => artist.id === id);
        if (next && next !== current) {
          pause();
          frameWrap.replaceChildren();
          widget = null;
          ready = false;
          showArtist(next);
        }
      }
      open = !open;
      panel.hidden = !open;
      if (open && current) {
        hooks.onDiscover(current);
        stamp();
      } else pause();
    },
    close() { hide(true); },
    setAudible
  };
}
