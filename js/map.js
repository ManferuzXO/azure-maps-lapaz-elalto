/**
 * map.js
 * Encapsula todo lo relacionado a Azure Maps: creación del mapa,
 * capas, marcadores y popups. Expone una API pequeña (AppMap) para
 * que ui.js controle el mapa sin tocar la librería atlas directamente.
 *
 * Depende de: config.js
 */

const AppMap = (() => {
  let map = null;
  let dataSource = null;
  let popup = null;
  let clusterSource = null;
  let searchSource = null;

  /**
   * Crea el mapa y lo deja listo con marcadores de las ciudades.
   * @param {string} subscriptionKey
   * @param {string} style
   * @param {(msg: string, isError?: boolean) => void} onStatus callback de estado
   * @param {() => void} onReady callback cuando el mapa terminó de cargar
   */
  function init(subscriptionKey, style, onStatus, onReady) {
    if (!subscriptionKey) {
      onStatus('Falta la subscription key de Azure Maps.', true);
      return;
    }

    if (map) {
      map.dispose();
    }

    onStatus('Cargando mapa...');

    map = new atlas.Map('map', {
      center: AppConfig.mapCenter,
      zoom: AppConfig.defaultZoom,
      style: style || AppConfig.defaultStyle,
      authOptions: {
        authType: 'subscriptionKey',
        subscriptionKey: subscriptionKey
      }
    });

    map.events.add('ready', () => {
      addControls();
      addCityMarkers();
      addClusterLayer();
      addSearchLayer();
      onReady && onReady();
      onStatus('Mapa listo. Click en un marcador para ver detalles.');
    });

    map.events.add('error', (e) => {
      onStatus('Error cargando el mapa. Revisa que la clave sea válida.', true);
      console.error(e);
    });
  }

  function addControls() {
    map.controls.add([
      new atlas.control.ZoomControl(),
      new atlas.control.CompassControl(),
      new atlas.control.PitchControl(),
      new atlas.control.StyleControl({ mapStyles: 'all' })
    ], { position: 'top-right' });
  }

  function addCityMarkers() {
    dataSource = new atlas.source.DataSource();
    map.sources.add(dataSource);

    Object.values(AppConfig.cities).forEach(city => {
      dataSource.add(new atlas.data.Feature(new atlas.data.Point(city.position), {
        name: city.name
      }));
    });

    const symbolLayer = new atlas.layer.SymbolLayer(dataSource, null, {
      iconOptions: { image: 'pin-round-blue', anchor: 'bottom' },
      textOptions: {
        textField: ['get', 'name'],
        offset: [0, -2.2],
        color: '#e7ecf5',
        haloColor: '#0e1420',
        haloWidth: 2
      }
    });
    map.layers.add(symbolLayer);

    popup = new atlas.Popup({ pixelOffset: [0, -30], closeButton: true });

    map.events.add('click', symbolLayer, (e) => {
      if (e.shapes && e.shapes.length) {
        const props = e.shapes[0].getProperties();
        const pos = e.shapes[0].getCoordinates();
        popup.setOptions({
          content: `<div style="padding:8px 10px;font-family:sans-serif;font-size:13px;">
                      <strong>${props.name}</strong><br>
                      ${pos[1].toFixed(4)}, ${pos[0].toFixed(4)}
                    </div>`,
          position: pos
        });
        popup.open(map);
      }
    });
  }

  /**
   * Capa de clustering — agrupa los AppConfig.samplePOIs cuando hay
   * varios puntos cerca entre sí en el nivel de zoom actual.
   * Basado en el sample oficial "Cluster Point Data" del Web SDK.
   */
  function addClusterLayer() {
    clusterSource = new atlas.source.DataSource(null, {
      cluster: true,
      clusterRadius: AppConfig.clustering.clusterRadius,
      clusterMaxZoom: AppConfig.clustering.clusterMaxZoom
    });
    map.sources.add(clusterSource);

    AppConfig.samplePOIs.forEach(poi => {
      clusterSource.add(new atlas.data.Feature(new atlas.data.Point(poi.position), {
        name: poi.name
      }));
    });

    // Círculos que representan un cluster, con color según cantidad de puntos
    const clusterBubbleLayer = new atlas.layer.BubbleLayer(clusterSource, null, {
      radius: [
        'step', ['get', 'point_count'],
        14,   // radio si point_count < 5
        5, 18,   // radio si point_count >= 5
        10, 24   // radio si point_count >= 10
      ],
      color: [
        'step', ['get', 'point_count'],
        '#4f8cff',
        5, '#3ecf8e',
        10, '#ffb84f'
      ],
      strokeWidth: 0,
      filter: ['has', 'point_count']
    });

    // Número dentro del cluster
    const clusterLabelLayer = new atlas.layer.SymbolLayer(clusterSource, null, {
      iconOptions: { image: 'none' },
      textOptions: {
        textField: ['get', 'point_count_abbreviated'],
        color: '#0e1420',
        font: ['StandardFont-Bold'],
        offset: [0, 0.3]
      },
      filter: ['has', 'point_count']
    });

    // Puntos individuales (cuando ya no están agrupados)
    const unclusteredLayer = new atlas.layer.SymbolLayer(clusterSource, null, {
      iconOptions: { image: 'pin-round-darkblue', anchor: 'bottom' },
      textOptions: {
        textField: ['get', 'name'],
        offset: [0, -1.8],
        color: '#e7ecf5',
        haloColor: '#0e1420',
        haloWidth: 2
      },
      filter: ['!', ['has', 'point_count']]
    });

    map.layers.add([clusterBubbleLayer, clusterLabelLayer, unclusteredLayer]);

    // Click en un cluster -> zoom in hasta que se separe
    map.events.add('click', clusterBubbleLayer, (e) => {
      if (!e.shapes || !e.shapes.length) return;
      const cluster = e.shapes[0];
      clusterSource.getClusterExpansionZoom(cluster.properties.cluster_id).then(zoom => {
        map.setCamera({ center: cluster.geometry.coordinates, zoom, type: 'ease', duration: 500 });
      });
    });

    // Cambiar cursor al pasar sobre clusters/puntos
    map.events.add('mouseenter', [clusterBubbleLayer, unclusteredLayer], () => {
      map.getCanvasContainer().style.cursor = 'pointer';
    });
    map.events.add('mouseleave', [clusterBubbleLayer, unclusteredLayer], () => {
      map.getCanvasContainer().style.cursor = 'grab';
    });
  }

  /**
   * Fuente + capa reservadas para mostrar el resultado seleccionado
   * de la búsqueda (search.js la controla vía addSearchResult).
   */
  function addSearchLayer() {
    searchSource = new atlas.source.DataSource();
    map.sources.add(searchSource);

    const searchLayer = new atlas.layer.SymbolLayer(searchSource, null, {
      iconOptions: { image: 'pin-round-red', anchor: 'bottom' }
    });
    map.layers.add(searchLayer);
  }

  /**
   * Reemplaza el marcador de búsqueda actual por uno nuevo y centra el mapa ahí.
   * @param {[number, number]} position [lon, lat]
   * @param {string} name
   */
  function showSearchResult(position, name) {
    if (!searchSource) return;
    searchSource.clear();
    searchSource.add(new atlas.data.Feature(new atlas.data.Point(position), { name }));
    flyTo(position, 15);

    if (popup) {
      popup.setOptions({
        content: `<div style="padding:8px 10px;font-family:sans-serif;font-size:13px;">
                    <strong>${name}</strong>
                  </div>`,
        position
      });
      popup.open(map);
    }
  }

  function setStyle(style) {
    if (map) {
      map.setStyle({ style });
    }
  }

  function flyTo(position, zoom) {
    if (map) {
      map.setCamera({
        center: position,
        zoom: zoom || AppConfig.cityZoom,
        type: 'fly',
        duration: AppConfig.flyDuration
      });
    }
  }

  function isReady() {
    return !!map;
  }

  function getMap() {
    return map;
  }

  function getDataSource() {
    return dataSource;
  }

  // API pública del módulo
  return {
    init,
    setStyle,
    flyTo,
    isReady,
    getMap,
    getDataSource,
    showSearchResult
  };
})();
