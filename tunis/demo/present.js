function heading(parent, text) {
  const node = document.createElement('h3');
  node.textContent = text;
  parent.append(node);
}

function paragraph(parent, text) {
  const node = document.createElement('p');
  node.textContent = text;
  parent.append(node);
}

function list(parent, title, items) {
  heading(parent, title);
  if (!items.length) {
    paragraph(parent, 'None in this version.');
    return;
  }
  const ul = document.createElement('ul');
  for (const item of items) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.append(li);
  }
  parent.append(ul);
}

export function renderDossier(mount, demo, mode) {
  const card = document.createElement(mode === 'card' ? 'article' : 'div');
  card.className = mode === 'card' ? 'catalog-card' : 'dossier';

  const title = document.createElement('h2');
  title.textContent = demo.title;
  card.append(title);

  paragraph(card, demo.introduction);
  paragraph(card, 'Creation date: ' + demo.created + '. This is the earliest date written in the v0.1.2 archive.');
  paragraph(card, 'Current version: ' + demo.version + '. Status: ' + demo.status + '.');
  paragraph(card, 'Creator: ' + demo.creator + '.');
  paragraph(card, 'Developer alias: ' + demo.developer + '.');
  heading(card, 'Gameplay');
  paragraph(card, demo.gameplay);
  list(card, 'Controls', demo.controls);
  list(card, 'Learning objectives', demo.learning);
  list(card, 'Technical specifications', demo.technical);
  heading(card, 'Artistic direction');
  paragraph(card, demo.art);
  heading(card, 'Sound design');
  paragraph(card, demo.soundDesign);
  heading(card, 'Audio implementation');
  paragraph(card, demo.audioImplementation);
  heading(card, 'Original recording');
  paragraph(card, demo.recordingCredit);
  heading(card, 'Procedural synthesis');
  paragraph(card, demo.synthesis);
  heading(card, 'Accessibility');
  paragraph(card, demo.accessibility);
  heading(card, 'Testing status');
  paragraph(card, demo.testing);

  if (mode === 'card') {
    const play = document.createElement('a');
    play.className = 'play-demo';
    play.href = demo.href;
    play.textContent = 'Play Demo';
    card.append(play);
  } else {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'play-demo';
    play.textContent = 'Play Demo';
    play.addEventListener('click', () => {
      const scene = document.querySelector('#scene');
      if (!scene) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scene.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      const focusable = scene.querySelector('button, canvas, input');
      if (focusable) focusable.focus();
    });
    card.append(play);
  }

  mount.append(card);
}
