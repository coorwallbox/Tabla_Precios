# Implementación — Tabla de Precios Wallbox

> Checklist de fases. Cada fase cierra solo al cumplir sus criterios y quedar registrada en `07_PROGRESO_RESUMEN.md`.

- [x] **Fase 0 — Setup de contexto.** Crear `docs/` mínimo (`00_README`, `01_INDEX`, `07_PROGRESO_RESUMEN`, `06_IMPLEMENTATION`).
  - Criterio: los 4 docs existen y reflejan las decisiones de descubrimiento.

- [ ] **Fase 1 — Documentación funcional adicional (si el alcance lo justifica).**
  - Criterio: si se requiere `05_BACKEND.md` (contrato de integración con Power Automate) o `03_TRD.md`, se crean antes de tocar código.

- [x] **Fase 2 — Estructura HTML.**
  - Encabezado (reutilizar patrón de `Cotizaciones_Wallbox`).
  - Selector de **Categoría** con spinner, deshabilitado hasta que se pueble dinámicamente ("Cargando categorías...").
  - Tabla principal (sin sección aparte): Referencia, Precio Costo, Precio Aliado+IVA, Precio Público+IVA — todos los ítems de la categoría, sin checkbox.
  - Estados de tabla: sin categoría seleccionada, cargando, sin resultados (filtro de búsqueda).
  - Criterio: HTML creado, sin lógica JS aún. **Pendiente de validación visual por el usuario.**

- [x] **Fase 3 — Estilos.**
  - Heredar design tokens (`:root`) de `Cotizaciones_Wallbox`.
  - Adaptar componentes reutilizados (tabla, selector) + nuevas clases `tabla__th--referencia`/`tabla__th--precio`/`tabla__td--referencia`/`tabla__td--precio`.
  - Se omitieron del original: loader global, modal, checkboxes, botones, resumen económico, acordeón — no aplican a este proyecto.
  - Criterio: paridad visual con el sistema de diseño de referencia. **Pendiente de validación visual por el usuario.**

- [x] **Fase 4 — Lógica JS.**
  - Módulos `App`/`Utils` (revealing module pattern), identificadores en español (mismo idioma que `Cotizaciones_Wallbox`, decisión confirmada).
  - `_llamarPowerAutomate` reutilizable para dos URLs propias de este proyecto (placeholder + `MODO_DEMO: true` mientras no existan):
    - `URL_CATEGORIAS` — se consulta una vez en `App.init()`, puebla el select y lo habilita.
    - `URL_ITEMS` — `POST { categoria }` al cambiar el select, trae los ítems de esa categoría.
  - Normalización defensiva de ambas respuestas (`Utils.Json`), incluyendo los 3 campos de precio.
  - Renderizado directo de la tabla con las 4 columnas por ítem.
  - Filtro de búsqueda por referencia con debounce.
  - Datos demo cargados con los valores reales de la imagen de referencia (Cargadores/Accesorio).
  - Criterio: funciona en modo demo end-to-end (categorías y luego ítems). **Pendiente de validación por el usuario (abrir index.html en el navegador).**

- [x] **Fase 5 — Responsive.**
  - Validado con navegador headless en 375px / 768px / 1280px: 0 errores de consola, 0 requests fallidos, sin overflow horizontal de página en ningún breakpoint.
  - Móvil: la tabla usa scroll interno (`.tabla-wrapper`) para las 2 columnas de precio que no entran, mismo patrón que `Cotizaciones_Wallbox` — no requirió CSS adicional.
  - Criterio: sin overflow horizontal, tabla usable en pantallas pequeñas (scroll interno si aplica). **Cumplido.**

- [ ] **Fase 6 — Validación real con Power Automate.**
  - Bloqueo: requiere la URL real del flujo (ver `07_PROGRESO_RESUMEN.md`).
  - Criterio: consulta real end-to-end validada por el usuario.
