let foundTags = [];
const START_DATE = [3003, 5, 16];

function parseMarkdown(md, pageId) {
  const parsed = preprocessCallouts(md);
  // Kontrola souboru chrání i před zastaralým seznamem v navigaci.
  if (testVisibility(foundTags)) {
    contentEl.textContent = 'Tento záznam není pro vybranou roli dostupný.';
    return;
  }
  const template = document.createElement('template');
  template.innerHTML = marked.parse(parsed);
  template.content.querySelectorAll('.Player_Info').forEach(tag => {
    const allowed = (tag.dataset.roles ?? tag.id).split(',').map(roleId);
    if (window.PLAYER_ROLE !== 'DM' && !allowed.some(id => PLAYERS.has(id) && id === window.PLAYER_ROLE)) {
      tag.remove();
    }
  });
  contentEl.replaceChildren(template.content, buildModal());
  processNPCTags();
  processLocationTags(pageId);
  processQuestTags();
  processSections();
  processHeadingTags();
  processImageViewTags();
  processNoteIndexes();
  processNoteLinks(pageId);
  // Na malém displeji se u širokých tabulek zobrazí záhlaví u každé hodnoty.
  contentEl.querySelectorAll('table').forEach(table => {
    const headers = Array.from(table.querySelectorAll('thead th'), th => th.textContent);
    if (headers.length < 3) return;
    table.classList.add('wide-table');
    table.querySelectorAll('tbody tr').forEach(row => {
      Array.from(row.cells).forEach((cell, index) => { cell.dataset.label = headers[index]; });
    });
  });
}

// Odkazy v Markdownu se vztahují k právě otevřené poznámce, i na GitHub Pages.
function processNoteLinks(pageId) {
  const base = new URL('.', document.baseURI);
  const current = new URL(pageId, base);
  contentEl.querySelectorAll('a[href$=".md"]').forEach(link => {
    const url = new URL(link.getAttribute('href'), current);
    if (!url.href.startsWith(base.href)) return;
    const path = decodeURIComponent(url.href.slice(base.href.length));
    if (visibleNotes.has(path)) {
      link.addEventListener('click', event => {
        event.preventDefault();
        loadMarkdownPage(path);
      });
    } else {
      link.replaceWith(link.textContent);
    }
  });
}


// Rozcestníky čtou pouze záznamy dostupné pro zvolenou roli.
// Při odhalení poznámky a obnově navigace se jejich seznam sám aktualizuje.
function processNoteIndexes() {
  const root = campaign.home?.replace(/[^/]+$/, '');
  if (!root) return;

  const listFor = entries => {
    const list = document.createElement('ul');
    for (const [path, title] of entries) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'clickableLink';
      button.textContent = title;
      button.addEventListener('click', () => loadMarkdownPage(path));
      item.appendChild(button);
      list.appendChild(item);
    }
    return list;
  };

  contentEl.querySelectorAll('.Note_Index').forEach(async index => {
    const folder = index.dataset.folder || '';
    if (!/^[A-Za-z0-9_]+$/.test(folder)) return;
    const prefix = root + folder + '/';
    if (index.dataset.own === 'true') {
      const role = window.PLAYER_ROLE;
      const name = role && role !== 'DM' ? campaign.roles[role] : null;
      const path = name && prefix + name + '.md';
      if (!path || !visibleNotes.has(path)) {
        index.remove();
        return;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'profile-shortcut';
      button.textContent = 'Moje postava – ' + name;
      button.addEventListener('click', () => loadMarkdownPage(path));
      index.replaceChildren(button);
      return;
    }
    const entries = [...visibleNotes]
      .filter(path => path.startsWith(prefix) && path.endsWith('.md'))
      .map(path => [path, path.slice(path.lastIndexOf('/') + 1, -3)])
      .sort((a, b) => a[1].localeCompare(b[1], 'cs'));
    index.classList.add('note-index');
    if (!entries.length) {
      index.textContent = index.dataset.empty || 'Zatím žádné záznamy.';
      return;
    }

    if (index.dataset.group !== 'quest-status') {
      index.replaceChildren(listFor(entries));
      return;
    }

    index.textContent = 'Načítám questy…';
    const groups = new Map([
      ['Aktivní questy', []],
      ['Dokončené questy', []],
      ['Ukončené bez splnění', []],
      ['Nezahájené questy', []],
      ['Ostatní questy', []]
    ]);
    const questEntries = await Promise.all(entries.map(async entry => {
      try {
        const response = await fetch(entry[0], {cache: 'no-cache'});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const md = await response.text();
        const template = document.createElement('template');
        template.innerHTML = marked.parse(md);
        const status = (template.content.querySelector('.Quest')?.dataset.status || '').trim().toLowerCase();
        if (['probíhající', 'aktivní', 'přijatý'].includes(status)) return ['Aktivní questy', entry];
        if (['splněný', 'dokončený'].includes(status)) return ['Dokončené questy', entry];
        if (['nesplněný', 'zrušený', 'neúspěšný'].includes(status)) return ['Ukončené bez splnění', entry];
        if (['čeká na zadání', 'nezahájený', 'připravený'].includes(status)) return ['Nezahájené questy', entry];
      } catch (_) {
        // Quest je stále dostupný v navigaci; nejistý stav neoznačujeme za aktivní.
      }
      return ['Ostatní questy', entry];
    }));
    // Mezitím mohl uživatel přejít na jinou stránku.
    if (!index.isConnected) return;
    for (const [group, entry] of questEntries) groups.get(group).push(entry);
    index.replaceChildren();
    for (const [label, notes] of groups) {
      if (!notes.length) continue;
      const section = document.createElement('section');
      const title = getHeader('h2', label);
      section.append(title, listFor(notes));
      index.appendChild(section);
    }
  });
}

function processHeadingTags() {
  const tags = contentEl.querySelectorAll('h1, h2, h3, h4, h5, h6');

  tags.forEach(tag => {
    if (!tag.id) tag.id = tag.textContent.trim().toLowerCase().replace(/\s+/g, '-');
  });
}

function preprocessCallouts(md) {
  foundTags = [];
  md = md.replace(
    /^>\s*\[!(\w+)\]\s*\n((?:>\s?.*\n?)*)/gm,
    (_, kind, content) => {
      const lines = content
        .trim()
        .split(/\n/)
        .map(line => line.replace(/^>\s?/, '').trim())
        .filter(Boolean);
      return calloutBlock(kind, lines);
    }
  );
  return md.split('\n').filter(line => {
    if (!/^(?:\s*--\w+--)+\s*$/.test(line)) return true;
    foundTags.push(...line.toUpperCase().match(/--\w+--/g));
    return false;
  }).join('\n');
}

function calloutBlock(kind, lines) {  
    const id = kind.toLowerCase();
  	const header = `<h1>${kind}</h1>`;
  	const body = lines.map(line => `<p>${line}</p>`).join('\n');
  
  	return `<div class="callout" id="${id}">
    	${header}
		<hr>
    	${body}
  		</div>`;
}

function processImageViewTags() {
  const tags = document.querySelectorAll('.Image_view');

  tags.forEach(tag => {
    const card = document.createElement('div');
    card.className = 'Image_div';
    card.appendChild(getImage(tag, tag.style.height));

    tag.parentNode.replaceChild(card, tag);
  });
}

function processLocationTags(md) {
  const tags = document.querySelectorAll('.Location');

  tags.forEach(tag => {
    const rawName = tag.dataset['name'];
    const title = rawName || 'Unnamed Location';
  
    const card = document.createElement('div');
    card.appendChild(getHeader('h1', title));
    card.appendChild(getHeader('h2', 'Popis'));
    if(tag.dataset['img']) {
      card.appendChild(getImage(tag));
    }
    card.appendChild(getAttributeParagraph(tag.dataset['info'], 'info_text'));
    card.appendChild(separator());
    const div = document.createElement('div');
    div.className = 'column_block';
    const building = document.createElement('div');
    const NPC = document.createElement('div');
    building.appendChild(getHeader('h2', 'Budovy'));
    building.appendChild(constructBuildingList(tag));
    const people = constructNoteList(tag.dataset.npc, 'NPCs', md);
    if (tag.dataset.buildings) div.appendChild(building);
    if (people.childElementCount) {
      NPC.append(getHeader('h2', 'NPCs'), people);
      div.appendChild(NPC);
    }
    card.appendChild(div);

    tag.parentNode.replaceChild(card, tag);
  });
}

function addIcons() {
  const div = document.createElement('div');
  div.className = 'icon_bar';
  for (const tag of new Set(foundTags)) {
    var cleanTag = tag.replace(/--/g, '');
    if (PLAYERS.has(roleId(tag))) {
      continue;
    }
    cleanTag = cleanTag.toLowerCase();
    const container = document.createElement('div');
    container.className = 'icon_container';
    container.appendChild(BuildImage("Images/icons/" + cleanTag + ".png", "30px"));
    const tooltip = document.createElement('span');
    tooltip.className = 'icon_tooltip';
    tooltip.textContent = cleanTag.charAt(0).toUpperCase() + cleanTag.slice(1);
    container.appendChild(tooltip);
    div.appendChild(container);
  }
  return div
}

function processNPCTags() {
  const tags = document.querySelectorAll('.NPC');

  tags.forEach(tag => {
    const rawName = tag.dataset['name'];
    const title = rawName || 'Unnamed Event';

    const card = document.createElement('div');
    
    const header = document.createElement('div');
    header.className = 'display';
    const article = document.createElement('article');
    const block = document.createElement('div');
    block.className = 'npc_block';
    block.appendChild(getHeader('h1', title));
    block.appendChild(addIcons());
    article.appendChild(block);
    for (const field of ['race', 'age', 'profession', 'location']) {
      if (tag.dataset[field]) article.appendChild(buildItem(tag, field));
    }
    header.appendChild(article);
    
    if(tag.dataset['img']) {
      header.appendChild(getImage(tag));
    }

    card.appendChild(header);

    card.appendChild(separator());
    if (tag.dataset.info) card.append(getHeader('h2', 'Info'), getAttributeParagraph(tag.dataset.info));
    if (tag.dataset.description) card.append(getHeader('h2', 'Popis'), getAttributeParagraph(tag.dataset.description));
    const tasks = constructNoteList(tag.dataset.tasks, 'Quests');
    if (tasks.childElementCount) card.append(getHeader('h2', 'Úkoly'), tasks);

    tag.parentNode.replaceChild(card, tag);
  });
}

function processQuestTags() {
  const tags = document.querySelectorAll('.Quest');

  tags.forEach(tag => {
    const rawName = tag.dataset['name'];
    const title = rawName || 'Unnamed Event';

    const card = document.createElement('div');
    card.appendChild(getHeader('h1', title));
    card.appendChild(buildItem(tag, 'who'));
    card.appendChild(buildItem(tag, 'where'));
    card.appendChild(buildItem(tag, 'reward'));
    card.appendChild(buildItem(tag, 'deadline'));
    card.appendChild(buildItem(tag, 'status'));
    card.appendChild(separator());
    card.appendChild(getHeader('h2', 'Popis'));
    card.appendChild(getAttributeParagraph(tag.dataset['description']));

    tag.parentNode.replaceChild(card, tag);
  
  });
}

function dateParser(dateStr) {
  var day = (START_DATE[2] + +dateStr) % 30 + 1;
  var month = ((START_DATE[2] + +dateStr) / 30 + START_DATE[1]) % 12 + 1;
  var year = ((START_DATE[2] + +dateStr) / 30 + START_DATE[1]) / 12 + START_DATE[0];
  return `${day}.${Math.floor(month)}`;
}

// Nativní rozbalovací bloky lze ovládat i klávesnicí. Vnořené bloky zůstávají živé.
function processSections() {
  contentEl.querySelectorAll('.Day, .Player_Info, .Character_Sheet').forEach(tag => {
    let title = 'Character Sheet';
    if (tag.classList.contains('Day')) {
      title = tag.dataset.date || dateParser(tag.dataset.day);
    } else if (tag.classList.contains('Player_Info')) {
      title = tag.dataset.title || campaign.roles[roleId(tag.id)] || tag.id;
    }

    const section = document.createElement('details');
    section.className = tag.className;
    // U The Hut hráč uvidí svoje oprávněné osobní poznámky bez dalšího kliknutí.
    // Neoprávněné bloky byly odstraněny už v parseMarkdown.
    if (campaignId === 'HUT' && tag.classList.contains('Player_Info') &&
        window.PLAYER_ROLE && window.PLAYER_ROLE !== 'DM') {
      section.open = true;
    }
    if (tag.id) section.id = tag.id;
    const summary = getHeader('summary', title);
    summary.className = 'toggle';
    section.appendChild(summary);
    const body = document.createElement('div');
    body.className = 'nested';
    for (const node of Array.from(tag.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        for (const line of node.data.split('\n')) {
          if (line.trim()) body.appendChild(getAttributeParagraph(line.trim()));
        }
      } else {
        body.appendChild(node);
      }
    }
    section.appendChild(body);
    tag.replaceWith(section);
  });
}
