/**
 * search.js
 * Envoltorio simple sobre la API REST "Fuzzy Search" de Azure Maps.
 * No toca el DOM ni el mapa directamente — solo hace fetch y devuelve
 * resultados normalizados. ui.js se encarga de mostrarlos y de llamar
 * a AppMap.showSearchResult con el que el usuario elija.
 *
 * Depende de: config.js
 */

const AppSearch = (() => {
  const BASE_URL = 'https://atlas.microsoft.com/search/fuzzy/json';

  /**
   * Busca direcciones / lugares / POIs cerca del centro del mapa.
   * @param {string} query texto escrito por el usuario
   * @param {string} subscriptionKey
   * @returns {Promise<Array<{name: string, address: string, position: [number, number]}>>}
   */
  async function search(query, subscriptionKey) {
    if (!query || query.trim().length < 3) return [];
    if (!subscriptionKey) throw new Error('Falta la subscription key.');

    const params = new URLSearchParams({
      'subscription-key': subscriptionKey,
      'api-version': '1.0',
      'query': query,
      'countrySet': AppConfig.search.countrySet,
      'lat': String(AppConfig.mapCenter[1]),
      'lon': String(AppConfig.mapCenter[0]),
      'limit': String(AppConfig.search.limit)
    });

    const response = await fetch(`${BASE_URL}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Error de búsqueda (HTTP ${response.status})`);
    }

    const data = await response.json();

    return (data.results || []).map(r => ({
      name: r.poi?.name || r.address?.freeformAddress || 'Resultado sin nombre',
      address: r.address?.freeformAddress || '',
      position: [r.position.lon, r.position.lat]
    }));
  }

  return { search };
})();
