const contentEl = document.getElementById('content');
const sidebar = document.getElementById('sidebar');
const compact = window.matchMedia('(max-width: 44rem)');
// Role může přijít jako identifikátor i jako jméno (např. ve starším odkazu).
const role = roleId(params.get('role') || '');
window.PLAYER_ROLE = Object.hasOwn(campaign.roles, role) ? role : null;
const visibleNotes = new Set();
const worldMap = 'source/json/worldmap.json';
let lastRequest = 0;

async function loadMarkdownPage(pageId) {
  if (!visibleNotes.has(pageId)) return;
  const request = ++lastRequest;
  try {
    const response = await fetch(pageId, {cache: 'no-cache'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = pageId === worldMap ? await response.json() : await response.text();
    if (request !== lastRequest) return;
    if (pageId === worldMap) {
      contentEl.innerHTML = '<div id="map"></div>';
      buildMap(data);
    } else {
      parseMarkdown(data, pageId);
    }
    contentEl.scrollTop = 0;
    for (const link of sidebar.querySelectorAll('.note-link')) {
      if (link.dataset.path === pageId) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  } catch (error) {
    if (request === lastRequest) contentEl.textContent = 'Záznam nelze načíst. ' + error.message;
  }
}

function addNote(parent, path, title) {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = '#';
  link.className = 'note-link';
  link.dataset.path = path;
  link.textContent = title;
  li.appendChild(link);
  parent.appendChild(li);
  visibleNotes.add(path);
}

function buildNavBar(folder, parent, basePath) {
  for (const [key, value] of Object.entries(folder)) {
    const path = basePath + '/' + key;
    if (key.endsWith('.md')) {
      if (testVisibility(value)) continue;
      const title = key.slice(0, -3) + (value.includes('--DEAD--') ? ' ✝' : '');
      addNote(parent, path, title);
      continue;
    }

    const nested = document.createElement('ul');
    nested.className = 'nested';
    buildNavBar(value, nested, path);
    if (!nested.childElementCount) continue;

    const li = document.createElement('li');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'toggle';
    toggle.textContent = key;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nested.style.display = open ? 'none' : 'block';
    });
    li.append(toggle, nested);
    parent.appendChild(li);
  }
}

function setCollapsed(collapsed) {
  sidebar.classList.toggle('collapsed', collapsed);
  document.getElementById('toggle-sidebar').setAttribute('aria-expanded', String(!collapsed));
}

async function init() {
  const title = campaign.title + ' – ' + (campaign.roles[window.PLAYER_ROLE] || 'Host');
  document.title = title;
  document.getElementById('main_header').textContent = title;
  document.body.dataset.campaign = campaignId;
  document.getElementById('toggle-sidebar').addEventListener('click', () => {
    setCollapsed(!sidebar.classList.contains('collapsed'));
  });
  setCollapsed(compact.matches);
  compact.addEventListener('change', () => setCollapsed(compact.matches));
  window.addEventListener('resize', () => {
    document.querySelectorAll('.carousel').forEach(updateCarousel);
  });
  sidebar.addEventListener('click', event => {
    const link = event.target.closest('.note-link');
    if (!link) return;
    event.preventDefault();
    if (compact.matches) setCollapsed(true);
    loadMarkdownPage(link.dataset.path);
  });

  if (campaign.home) {
    contentEl.textContent = 'Načítám kroniku…';
  } else {
    contentEl.replaceChildren(document.getElementById('archive-welcome').content);
  }
  try {
    const response = await fetch(campaign.nav, {cache: 'no-cache'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    const list = document.querySelector('.collapsible-list');
    if (!campaign.home) addNote(list, worldMap, 'World Map');
    for (const [root, folder] of Object.entries(data)) {
      buildNavBar(folder, list, root);
    }
    if (campaign.home) await loadMarkdownPage(campaign.home);
  } catch (error) {
    contentEl.textContent = 'Navigaci nelze načíst. ' + error.message;
  }
}

init();
