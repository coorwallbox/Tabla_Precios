# Tabla de Precios Wallbox — README

> Carpeta temática: `Formularios_Web/` · Referencia arquitectónica: `Cotizaciones_Wallbox`.
> Última revisión: 2026-08-24.

## Propósito

Aplicación frontend estática (HTML + CSS + JS vainilla, sin frameworks ni build step) que permite consultar, por categoría, los ítems del catálogo Wallbox con sus 3 precios (Costo, Aliado+IVA, Público+IVA). Es de **solo lectura**: no crea, edita ni elimina datos, ni escribe de vuelta a ninguna fuente.

No hay backend propio: los datos se consultan desde un Excel en SharePoint (distinto al de `Cotizaciones_Wallbox`) a través de un flujo de **Power Automate**.

## Contexto

Este proyecto usa `Cotizaciones_Wallbox` como referencia de solo lectura (no se modifica) para reutilizar su arquitectura visual y patrón de integración con Power Automate. Ver `01_INDEX.md` de ese proyecto para el detalle de sus patrones.

## Descubrimiento (resumen de decisiones)

| Pregunta | Respuesta |
|---|---|
| Operaciones | Solo lectura (nada escribe de vuelta a la fuente) |
| Campos/columnas | Categoría, Referencia, Precio Costo, Precio Aliado+IVA, Precio Público+IVA |
| Origen de datos | Excel/SharePoint propio, distinto al de Cotizaciones_Wallbox |
| Destino | Solo se visualiza en pantalla; no persiste cambios |
| Selección de actor/rol | **Descartada** — no existe filtro por rol; todo usuario ve los 3 precios |

## Flujo de interacción (v3 — categorías dinámicas)

1. Al cargar la página, `App.init()` consulta a Power Automate la **lista de categorías** disponibles y puebla el select (deshabilitado con "Cargando categorías..." mientras tanto).
2. El usuario elige una **Categoría** en el select.
3. Ese cambio dispara una segunda llamada a Power Automate (`POST { categoria }`, mismo patrón que el selector de instalador en `Cotizaciones_Wallbox`) que trae los ítems de esa categoría.
4. La tabla principal (sin sección aparte) muestra directamente cada ítem con **todas sus columnas**: Referencia, Precio Costo, Precio Aliado+IVA, Precio Público+IVA.

Sin checkbox, sin selección de ítems, sin tarjeta de resumen — pura visualización tabular por categoría. Dos flujos de Power Automate distintos: uno para categorías, otro para ítems por categoría (mismo patrón de dos URLs que `Cotizaciones_Wallbox` con `URL_REGISTROS`/`URL_GENERAR_WORD`).

## Patrones reutilizados de Cotizaciones_Wallbox

- **Design tokens CSS** (`:root` — paleta, tipografía, espaciado, sombras, transiciones) y reset/base.
- **Acordeón nativo** `<details>/<summary>` para las secciones.
- **Tabla con estados** (cargando / sin datos / sin resultados + skeleton loader) y filtro de búsqueda con debounce.
- **Selector con spinner**, adaptado aquí para elegir la **categoría** en vez del instalador — mismo evento `change` → llamada a Power Automate.
- **`_llamarPowerAutomate` + normalización JSON defensiva** (`Utils.Json`), tolerante a distintos formatos de respuesta, aquí incluyendo los 3 campos de precio.
- **Revealing module pattern** `App`/`Utils` + modo demo (`CONFIG.MODO_DEMO`).

## Patrones descartados (no aplican por ser solo lectura tabular)

Modal de confirmación, generación de documento/descarga, selección de actor/rol, checkbox por fila, tarjeta de resumen/subtotales.

## Estructura de archivos

```
Tabla_Precios_Wallbox/
├── docs/
│   ├── 00_README.md
│   ├── 01_INDEX.md
│   ├── 06_IMPLEMENTATION.md
│   └── 07_PROGRESO_RESUMEN.md
├── index.html      # (pendiente — Fase 2)
├── main.js         # (pendiente — Fase 4)
├── styles.css       # (pendiente — Fase 3)
└── utils.js         # (pendiente — Fase 4)
```

## Lecciones aprendidas

_(pendiente — se completa al cerrar el ciclo de aprendizaje del proyecto, con supervisión)_

## Documentación relacionada

Ver `01_INDEX.md` para el mapa completo de la carpeta `docs/`.
