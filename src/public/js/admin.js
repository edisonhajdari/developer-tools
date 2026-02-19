const authCard = document.getElementById('auth-card');
const adminPanel = document.getElementById('admin-panel');
const messageEl = document.getElementById('admin-message');
const linksGrid = document.getElementById('links-grid');
const linksCount = document.getElementById('links-count');
const loginForm = document.getElementById('login-form');
const linkForm = document.getElementById('link-form');
const formTitle = document.getElementById('form-title');
const resetBtn = document.getElementById('reset-btn');
const iconNameInput = document.getElementById('iconName');
const selectedIconPreview = document.getElementById('selected-icon-preview');
const selectedIconLabel = document.getElementById('selected-icon-label');
const openIconPicker = document.getElementById('open-icon-picker');
const closeIconPicker = document.getElementById('close-icon-picker');
const iconPickerModal = document.getElementById('icon-picker-modal');
const iconGrid = document.getElementById('icon-grid');
const iconSearch = document.getElementById('icon-search');
const navLoginLink = document.getElementById('nav-login-link');
const userMenu = document.getElementById('user-menu');
const userMenuBtn = document.getElementById('user-menu-btn');
const userDropdown = document.getElementById('user-dropdown');
const logoutBtn = document.getElementById('logout-btn');
const authUsername = document.getElementById('auth-username');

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
const ICON_NAMES = Object.keys(ICON_PATHS);

function setMessage(message, isError = false) {
  messageEl.style.color = isError ? '#dc2626' : '#596476';
  messageEl.textContent = message;
}

function setAuthUi(isAuthenticated, username = '') {
  const adminPage = document.querySelector('.admin-page');

  if (isAuthenticated) {
    navLoginLink.classList.add('hidden');
    userMenu.classList.remove('hidden');
    authUsername.textContent = username || 'admin';
    authCard.classList.add('hidden');
    adminPanel.classList.remove('hidden');
    adminPage.classList.remove('login-only');
  } else {
    userDropdown.classList.add('hidden');
    userMenu.classList.add('hidden');
    navLoginLink.classList.remove('hidden');
    authCard.classList.remove('hidden');
    adminPanel.classList.add('hidden');
    adminPage.classList.add('login-only');
  }
}

function createIconSvg(iconName) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = ICON_PATHS[iconName] || ICON_PATHS.settings;
  return svg;
}

function updateIconPreview(iconName) {
  selectedIconPreview.innerHTML = '';
  selectedIconPreview.appendChild(createIconSvg(iconName));
  selectedIconLabel.textContent = iconName;
  iconNameInput.value = iconName;
}

function renderIconGrid(filterText = '') {
  const query = String(filterText || '').toLowerCase().trim();
  iconGrid.innerHTML = '';

  ICON_NAMES.filter((name) => name.toLowerCase().includes(query)).forEach((name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `icon-tile${name === iconNameInput.value ? ' selected' : ''}`;

    const preview = document.createElement('span');
    preview.className = 'icon-preview';
    preview.appendChild(createIconSvg(name));

    const label = document.createElement('span');
    label.className = 'icon-tile-label';
    label.textContent = name;

    button.appendChild(preview);
    button.appendChild(label);
    button.addEventListener('click', () => {
      updateIconPreview(name);
      renderIconGrid(iconSearch.value);
    });

    iconGrid.appendChild(button);
  });
}

function openIconModal() {
  iconPickerModal.classList.remove('hidden');
  renderIconGrid(iconSearch.value);
}

function closeIconModal() {
  iconPickerModal.classList.add('hidden');
}

function resetForm() {
  linkForm.reset();
  linkForm.id.value = '';
  linkForm.isActive.checked = true;
  formTitle.textContent = 'Create Link';
  updateIconPreview('settings');
}

function mapFormToPayload() {
  return {
    title: linkForm.title.value,
    url: linkForm.url.value,
    description: linkForm.description.value,
    icon: iconNameInput.value,
    category: linkForm.category.value,
    isActive: linkForm.isActive.checked,
    metadata: {}
  };
}

function editIconSvg() {
  return '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>';
}

function deleteIconSvg() {
  return '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>';
}

function createActionIconButton(type, title) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `icon-action${type === 'delete' ? ' danger' : ''}`;
  button.title = title;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = type === 'delete' ? deleteIconSvg() : editIconSvg();
  button.appendChild(svg);

  return button;
}

function renderLinkCards(links) {
  linksGrid.innerHTML = '';
  linksCount.textContent = `${links.length} link${links.length === 1 ? '' : 's'}`;

  if (links.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'admin-link-card';
    emptyCard.textContent = 'No links created yet.';
    linksGrid.appendChild(emptyCard);
    return;
  }

  links.forEach((link) => {
    const card = document.createElement('article');
    card.className = 'admin-link-card';

    const head = document.createElement('div');
    head.className = 'link-head';

    const icon = document.createElement('span');
    icon.className = 'icon-badge';
    icon.appendChild(createIconSvg(link.icon || 'settings'));

    const title = document.createElement('h3');
    title.className = 'link-title';
    title.textContent = link.title;

    head.appendChild(icon);
    head.appendChild(title);

    const desc = document.createElement('p');
    desc.className = 'link-description';
    desc.textContent = link.description || 'No description';

    const meta = document.createElement('p');
    meta.className = 'link-meta';
    meta.textContent = `${link.category || 'General'} • ${link.isActive ? 'Active' : 'Inactive'}`;

    const actions = document.createElement('div');
    actions.className = 'link-actions';

    const editBtn = createActionIconButton('edit', 'Edit');
    editBtn.addEventListener('click', () => populateForm(link));

    const deleteBtn = createActionIconButton('delete', 'Delete');
    deleteBtn.addEventListener('click', () => handleDelete(link));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(head);
    card.appendChild(desc);
    card.appendChild(meta);
    card.appendChild(actions);

    linksGrid.appendChild(card);
  });
}

async function loadLinks() {
  const response = await fetch('/api/admin/links', { cache: 'no-store' });
  if (response.status === 401 || response.status === 403) {
    setAuthUi(false);
    return;
  }
  if (!response.ok) {
    throw new Error('Failed to load links');
  }

  const links = await response.json();
  renderLinkCards(Array.isArray(links) ? links : []);
}

function populateForm(link) {
  linkForm.id.value = link._id;
  linkForm.title.value = link.title;
  linkForm.url.value = link.url;
  linkForm.description.value = link.description || '';
  linkForm.category.value = link.category || '';
  linkForm.isActive.checked = Boolean(link.isActive);
  updateIconPreview(ICON_PATHS[link.icon] ? link.icon : 'settings');
  formTitle.textContent = 'Update Link';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleDelete(link) {
  if (!confirm(`Delete link "${link.title}"?`)) {
    return;
  }

  const response = await fetch(`/api/admin/links/${link._id}`, { method: 'DELETE' });
  if (response.status === 401 || response.status === 403) {
    setAuthUi(false);
    setMessage('Your session ended. Please login again.', true);
    return;
  }
  if (!response.ok) {
    setMessage('Delete failed', true);
    return;
  }

  setMessage('Link deleted');
  await loadLinks();
  resetForm();
}

async function ensureAuthenticated() {
  const response = await fetch('/api/auth/me', { cache: 'no-store' });
  if (!response.ok) {
    setAuthUi(false);
    return false;
  }

  const me = await response.json();
  setAuthUi(true, me.username);
  await loadLinks();
  return true;
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    username: loginForm.username.value,
    password: loginForm.password.value
  };

  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    setMessage('Login failed', true);
    return;
  }

  setMessage('Logged in');
  await ensureAuthenticated();
});

linkForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = linkForm.id.value;
  const method = id ? 'PUT' : 'POST';
  const endpoint = id ? `/api/admin/links/${id}` : '/api/admin/links';

  const response = await fetch(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mapFormToPayload())
  });

  if (response.status === 401 || response.status === 403) {
    setAuthUi(false);
    setMessage('Your session ended. Please login again.', true);
    return;
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    setMessage(body.message || 'Save failed', true);
    return;
  }

  setMessage(id ? 'Link updated' : 'Link created');
  await loadLinks();
  resetForm();
});

userMenuBtn.addEventListener('click', () => {
  userDropdown.classList.toggle('hidden');
});

document.addEventListener('click', (event) => {
  if (!userMenu.contains(event.target)) {
    userDropdown.classList.add('hidden');
  }
});

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  resetForm();
  setAuthUi(false);
  setMessage('Logged out');
});

resetBtn.addEventListener('click', resetForm);
openIconPicker.addEventListener('click', openIconModal);
closeIconPicker.addEventListener('click', closeIconModal);
iconPickerModal.addEventListener('click', (event) => {
  if (event.target === iconPickerModal) {
    closeIconModal();
  }
});
iconSearch.addEventListener('input', () => renderIconGrid(iconSearch.value));

resetForm();
renderIconGrid();
ensureAuthenticated().catch(() => {
  setAuthUi(false);
  setMessage('Please login', true);
});
