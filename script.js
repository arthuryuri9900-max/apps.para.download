async function loadApps() {
  const res = await fetch('./apps.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar apps.json');
  return res.json();
}

function byCategory(apps, category) {
  if (!category) return apps;
  return apps.filter(a => a.category === category);
}

function uniqueCategories(apps) {
  const set = new Set(apps.map(a => a.category).filter(Boolean));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

function render(apps, { search, category }) {
  const grid = document.getElementById('categories');

  let list = apps;
  const q = (search || '').trim().toLowerCase();
  if (q) {
    list = list.filter(a => (a.name || '').toLowerCase().includes(q));
  }
  list = byCategory(list, category);

  if (!list.length) {
    grid.innerHTML = '';
    return;
  }

  grid.innerHTML = list
    .map(a => {
      const name = escapeHtml(a.name);
      const cat = escapeHtml(a.category);
      const url = escapeHtml(a.playUrl);
      return `
        <article class="card" aria-label="${name}">
          <div class="card__top">
            <div>
              <p class="badge">${cat}</p>
              <h3 class="card__name">${name}</h3>
            </div>
          </div>
          <p class="card__hint">Toque para abrir na Play Store</p>
          <div class="card__actions">
            <a class="btn btn--primary" href="${url}" target="_blank" rel="noopener">Baixar</a>
          </div>
        </article>
      `;
    })
    .join('');
}

function setupCategorySelect(apps) {
  const select = document.getElementById('categorySelect');
  const categories = uniqueCategories(apps);

  // remove options exceto primeira
  while (select.options.length > 1) select.remove(1);

  for (const c of categories) {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  }
}

async function main() {
  const data = await loadApps();
  const apps = Array.isArray(data.apps) ? data.apps : [];

  // Versão “sem página branca”: só renderiza a lista.
  render(apps, { search: '', category: '' });
}

main().catch(err => {
  document.getElementById('emptyState')?.classList?.remove('hidden');
  const empty = document.getElementById('emptyState');
  if (empty) {
    empty.hidden = false;
    empty.querySelector('h2')?.replaceChildren();
    empty.innerHTML = `<h2>Erro</h2><p>${escapeHtml(err.message)}</p>`;
  }
});

