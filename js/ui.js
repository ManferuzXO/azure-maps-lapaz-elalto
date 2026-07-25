/**
 * ui.js
 * Conecta los elementos del DOM (inputs, botones, selects) con el
 * módulo AppMap. No conoce nada de Azure Maps directamente — solo
 * llama a la API pública expuesta en map.js.
 *
 * Depende de: config.js, map.js
 */

document.addEventListener('DOMContentLoaded', () => {
  const subKeyInput    = document.getElementById('subKey');
  const loadBtn        = document.getElementById('loadBtn');
  const styleSelect    = document.getElementById('styleSelect');
  const cityListEl     = document.getElementById('cityList');
  const statusEl       = document.getElementById('status');
  const searchInput    = document.getElementById('searchInput');
  const searchResultsEl = document.getElementById('searchResults');

  let searchDebounceTimer = null;

  renderCityButtons();
  bindEvents();

  function setStatus(msg, isError) {
    statusEl.textContent = msg;
    statusEl.classList.toggle('error', !!isError);
  }

  function renderCityButtons() {
    Object.values(AppConfig.cities).forEach(city => {
      const btn = document.createElement('div');
      btn.className = 'city-btn';
      btn.dataset.city = city.id;
      btn.innerHTML = `
        <span><span class="dot ${city.id}"></span>${city.name}</span>
        <span>${city.position[1].toFixed(4)}, ${city.position[0].toFixed(4)}</span>
      `;
      btn.addEventListener('click', () => {
        if (!AppMap.isReady()) {
          setStatus('Primero carga el mapa.', true);
          return;
        }
        AppMap.flyTo(city.position);
      });
      cityListEl.appendChild(btn);
    });
  }

  function bindEvents() {
    loadBtn.addEventListener('click', () => {
      AppMap.init(
        subKeyInput.value.trim(),
        styleSelect.value,
        setStatus
      );
    });

    styleSelect.addEventListener('change', () => {
      AppMap.setStyle(styleSelect.value);
    });

    searchInput.addEventListener('input', () => {
      clearTimeout(searchDebounceTimer);
      const query = searchInput.value;

      if (!AppMap.isReady()) {
        renderSearchStatus('Primero carga el mapa para poder buscar.');
        return;
      }

      searchDebounceTimer = setTimeout(() => {
        runSearch(query);
      }, AppConfig.search.debounceMs);
    });
  }

  async function runSearch(query) {
    if (!query || query.trim().length < 3) {
      searchResultsEl.innerHTML = '';
      return;
    }

    renderSearchStatus('Buscando...');

    try {
      const results = await AppSearch.search(query, subKeyInput.value.trim());
      renderSearchResults(results);
    } catch (err) {
      renderSearchStatus('No se pudo buscar. Revisa la clave o tu conexión.');
      console.error(err);
    }
  }

  function renderSearchStatus(msg) {
    searchResultsEl.innerHTML = `<div class="search-status">${msg}</div>`;
  }

  function renderSearchResults(results) {
    if (!results.length) {
      renderSearchStatus('Sin resultados.');
      return;
    }

    searchResultsEl.innerHTML = '';
    results.forEach(r => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      item.innerHTML = `
        <span class="name">${r.name}</span>
        <span class="addr">${r.address}</span>
      `;
      item.addEventListener('click', () => {
        AppMap.showSearchResult(r.position, r.name);
        searchResultsEl.innerHTML = '';
        searchInput.value = r.name;
      });
      searchResultsEl.appendChild(item);
    });
  }
});
