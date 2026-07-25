# Mapa Interactivo — La Paz &amp; El Alto

Mapa interactivo construido con **Azure Maps Web SDK**, HTML, CSS y JavaScript puro (sin frameworks). Centrado en las ciudades de La Paz y El Alto, Bolivia.

![status](https://img.shields.io/badge/status-en%20desarrollo-yellow)
![stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-blue)
![azure maps](https://img.shields.io/badge/Azure-Maps%20SDK%20v3-0078D4)

## Funcionalidades

- Mapa base con selector de estilos (Road, Grayscale Dark, Night, Satellite, Satellite + Labels)
- Marcadores fijos de La Paz y El Alto con popups informativos
- Navegación rápida ("Ir a ciudad") con animación de vuelo (`fly`)
- **Clustering** de puntos: agrupa marcadores cercanos en burbujas cuando se aleja el zoom, y se separan automáticamente al acercarse
- **Búsqueda de lugares/direcciones** en tiempo real usando la API Fuzzy Search de Azure Maps, con resultados sesgados a Bolivia
- Interfaz oscura, responsive, sin dependencias de frameworks

## Estructura del proyecto

```
mapa-lapaz-elalto/
├── index.html          # Estructura de la página
├── css/
│   └── styles.css      # Estilos
└── js/
    ├── config.js        # Constantes: ciudades, centro del mapa, POIs de ejemplo, config de clustering/búsqueda
    ├── map.js            # Módulo AppMap: inicialización del mapa, marcadores, clustering, capa de búsqueda
    ├── search.js         # Módulo AppSearch: llamadas a la API REST de búsqueda de Azure Maps
    └── ui.js             # Conecta los elementos del DOM con AppMap / AppSearch
```

Cada módulo expone una API pública mínima (patrón *revealing module*) para mantener el acoplamiento bajo: `ui.js` nunca llama directamente al SDK de `atlas`, solo a `AppMap` y `AppSearch`.

## Requisitos previos

- Una cuenta de **Azure** (funciona con [Azure for Students](https://azure.microsoft.com/free/students/))
- Un recurso de tipo **Azure Maps Account** creado en tu suscripción
- Un servidor local para servir los archivos (no abrir con `file://` — Azure Maps puede bloquear ese origen)

## Cómo obtener tu Azure Maps Subscription Key

1. Entra a [portal.azure.com](https://portal.azure.com)
2. **Crear un recurso** → busca **Azure Maps** → **Crear**
3. Completa el formulario:
   - Suscripción: la tuya
   - Grupo de recursos: nuevo o existente
   - Nombre: el que prefieras
   - Plan de tarifa: **Gen2**
4. Una vez creado, entra al recurso → **Settings → Authentication**
5. Copia el valor de **Primary Key**

> **Nota:** si tu suscripción tiene una política de *"Allowed locations"* (común en Azure for Students) y ninguna región te deja crear el recurso desde el portal, puedes crearlo por **Cloud Shell** forzando ubicación global:
> ```bash
> az maps account create \
>   --name <nombre-del-recurso> \
>   --resource-group <tu-grupo-de-recursos> \
>   --sku G2 \
>   --accept-tos \
>   --location global
> ```

## Cómo correrlo localmente

Clona el repo y sirve la carpeta con cualquier servidor estático:

```bash
git clone https://github.com/<tu-usuario>/<tu-repo>.git
cd mapa-lapaz-elalto

# Opción 1: extensión Live Server de VS Code
# Clic derecho en index.html -> "Open with Live Server"

# Opción 2: servidor con Python
python3 -m http.server 5500

# Opción 3: servidor con Node
npx serve .
```

Abre `http://localhost:5500` (o el puerto que uses), pega tu **Subscription Key** en el campo correspondiente y presiona **"Cargar mapa"**.

> **Nota:** la clave se usa solo en el navegador (`authType: subscriptionKey`), nunca se envía a ningún servidor propio. Para producción real, Microsoft recomienda autenticación con **Microsoft Entra ID (OAuth 2.0)** en vez de subscription key.

## Stack técnico

- [Azure Maps Web SDK v3](https://learn.microsoft.com/azure/azure-maps/) (`atlas.js`)
- HTML5 / CSS3 (variables CSS, flexbox)
- JavaScript (ES6+, sin build step ni dependencias externas)

## Roadmap

- [ ] Cálculo de rutas entre dos puntos
- [ ] Reemplazar POIs de ejemplo por datos reales (API/backend propio)
- [ ] Guardado seguro de la subscription key (backend + variables de entorno)

## Licencia