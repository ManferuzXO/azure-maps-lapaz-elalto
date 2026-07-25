/**
 * config.js
 * Constantes y datos de configuración de la aplicación.
 * No depende de ningún otro módulo — debe cargarse primero.
 */

const AppConfig = {
  cities: {
    lapaz:  { id: 'lapaz',  name: 'La Paz',  position: [-68.1193, -16.5000] },
    elalto: { id: 'elalto', name: 'El Alto', position: [-68.1633, -16.5047] }
  },

  // Punto medio aproximado entre La Paz y El Alto
  mapCenter: [-68.1413, -16.5023],

  defaultZoom: 11.5,
  cityZoom: 13,

  defaultStyle: 'road',

  flyDuration: 900, // ms

  // Puntos de ejemplo dispersos en La Paz / El Alto, para demostrar clustering.
  // En un proyecto real estos vendrían de una API o base de datos.
  samplePOIs: [
    { name: 'Punto A', position: [-68.1211, -16.4987] },
    { name: 'Punto B', position: [-68.1180, -16.5020] },
    { name: 'Punto C', position: [-68.1250, -16.5065] },
    { name: 'Punto D', position: [-68.1300, -16.5090] },
    { name: 'Punto E', position: [-68.1620, -16.5030] },
    { name: 'Punto F', position: [-68.1650, -16.5060] },
    { name: 'Punto G', position: [-68.1600, -16.5090] },
    { name: 'Punto H', position: [-68.1670, -16.5010] },
    { name: 'Punto I', position: [-68.1420, -16.5040] },
    { name: 'Punto J', position: [-68.1150, -16.4950] },
    { name: 'Punto K', position: [-68.1700, -16.4980] },
    { name: 'Punto L', position: [-68.1230, -16.5100] }
  ],

  clustering: {
    clusterRadius: 45,   // px
    clusterMaxZoom: 15   // a partir de este zoom ya no agrupa
  },

  search: {
    countrySet: 'BO',
    debounceMs: 350,
    limit: 5
  }
};
