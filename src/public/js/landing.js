const grid = document.getElementById('tools-grid');
const empty = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');

const ICON_PATHS = {
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V20a2 2 0 1 1-4 0v-.2a1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H4a2 2 0 1 1 0-4h.2a1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.1.2 1 1 0 0 0 .6-.9V4a2 2 0 1 1 4 0v.2a1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0-.2 1.1 1 1 0 0 0 .9.6H20a2 2 0 1 1 0 4h-.2a1 1 0 0 0-.4 1.6z"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.5-1.5 4 0 5.5 1.5-1.5 4-1.5 5.5 0l2-2-5.5-5.5z"/><path d="M14 10l4-4c2.5-2.5 2.5-6 2.5-6s-3.5 0-6 2.5l-4 4"/><path d="M10 14l-6 6"/><path d="M8 8h6v6"/>',
  triangleAlert: '<path d="m10.3 3.2-8 14A2 2 0 0 0 4 20h16a2 2 0 0 0 1.7-2.8l-8-14a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  chartColumn: '<path d="M3 20h18"/><path d="M7 16V8"/><path d="M12 16V4"/><path d="M17 16v-6"/>',
  fileCode: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m10 13-2 2 2 2"/><path d="m14 13 2 2-2 2"/>',
  workflow: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6h4"/><path d="M17 10v4"/>',
  lifeBuoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M4.9 4.9l4.2 4.2"/><path d="M14.9 14.9l4.2 4.2"/><path d="M19.1 4.9l-4.2 4.2"/><path d="M9.1 14.9l-4.2 4.2"/>',
  server: '<rect x="3" y="3" width="18" height="8" rx="1"/><rect x="3" y="13" width="18" height="8" rx="1"/><path d="M7 7h.01"/><path d="M7 17h.01"/>',
  activity: '<path d="M22 12h-4l-3 8-4-16-3 8H2"/>',
  terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
  cloud: '<path d="M20 17.5a4.5 4.5 0 0 0-1.1-8.86A6 6 0 0 0 7.38 9.2 4 4 0 0 0 8 17.5Z"/>'
};

let allLinks = [];

function normalize(text) {
  return String(text || '').toLowerCase();
}

function createIconElement(iconValue) {
  const icon = document.createElement('span');
  icon.className = 'icon-badge';

  if (iconValue && iconValue.startsWith('upload:')) {
    const image = document.createElement('img');
    image.alt = 'Tool icon';
    image.src = iconValue.replace('upload:', '');
    icon.appendChild(image);
    return icon;
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');

  if (iconValue && !ICON_PATHS[iconValue] && iconValue.length <= 4) {
    icon.textContent = iconValue;
    return icon;
  }

  svg.innerHTML = ICON_PATHS[iconValue] || ICON_PATHS.settings;
  icon.appendChild(svg);
  return icon;
}

function buildCard(link) {
  const card = document.createElement('article');
  card.className = 'tool-card';

  const head = document.createElement('div');
  head.className = 'tool-head';

  const title = document.createElement('h3');
  title.className = 'tool-title';
  title.textContent = link.title;

  head.appendChild(createIconElement(link.icon));
  head.appendChild(title);

  const separator = document.createElement('hr');
  separator.className = 'card-separator';

  const description = document.createElement('p');
  description.className = 'tool-description';
  description.textContent = link.description || link.category || 'Open internal tool';

  const footer = document.createElement('div');
  footer.className = 'tool-footer';

  const openLink = document.createElement('a');
  openLink.className = 'btn btn-secondary';
  openLink.href = link.url;
  openLink.target = '_blank';
  openLink.rel = 'noopener noreferrer';
  openLink.textContent = 'Open';

  footer.appendChild(openLink);

  card.appendChild(head);
  card.appendChild(separator);
  card.appendChild(description);
  card.appendChild(footer);
  return card;
}

function applyFilters() {
  const query = normalize(searchInput.value).trim();

  const filtered = allLinks.filter((link) => {
    const searchable = `${link.title} ${link.description || ''} ${link.category || ''}`;
    return normalize(searchable).includes(query);
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    empty.textContent = allLinks.length === 0 ? 'No links configured yet.' : 'No tools match your search.';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  filtered.forEach((link) => {
    grid.appendChild(buildCard(link));
  });
}

async function fetchLinks() {
  try {
    const response = await fetch('/api/links');
    if (!response.ok) {
      throw new Error('Failed to load links');
    }

    const links = await response.json();
    allLinks = Array.isArray(links) ? links : [];
    applyFilters();
  } catch (error) {
    empty.textContent = 'Could not load links.';
    empty.classList.remove('hidden');
  }
}

searchInput.addEventListener('input', applyFilters);
fetchLinks();
