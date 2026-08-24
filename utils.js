/* ================================================================
   WALLBOX — TABLA DE PRECIOS
   utils.js · v1.0 · 2026
   Módulo de utilidades reutilizables.
   Expone el objeto global Utils con los siguientes submódulos:
     · Validar   — validaciones de datos
     · Formatear — formateo de moneda
     · Mensaje   — sistema de toasts/notificaciones
     · Animar    — micro-animaciones de UI
     · Json      — procesamiento y normalización de respuestas
     · Tabla     — utilidades para la tabla de registros
     · General   — funciones auxiliares de propósito general

   Subconjunto de utils.js de Cotizaciones_Wallbox: se omiten
   Loader (sin overlay global en este proyecto) y las funciones
   de Animar/General que dependían del modal/generación de documento.
================================================================ */

const Utils = (() => {

  'use strict';


  /* ==============================================================
     1. VALIDACIONES
  ============================================================== */
  const Validar = {

    /**
     * Verifica que un valor sea una cadena de texto no vacía.
     * @param {*} valor
     * @returns {boolean}
     */
    esTextoNoVacio(valor) {
      return typeof valor === 'string' && valor.trim().length > 0;
    },

    /**
     * Verifica que un valor sea un array con al menos un elemento.
     * @param {*} valor
     * @returns {boolean}
     */
    esArrayNoVacio(valor) {
      return Array.isArray(valor) && valor.length > 0;
    },

    /**
     * Verifica que la categoría seleccionada sea válida
     * (no vacía ni el placeholder por defecto).
     * @param {string} id
     * @returns {boolean}
     */
    esCategoriaValida(id) {
      return Validar.esTextoNoVacio(id);
    },

    /**
     * Verifica que un objeto de registro tenga el campo mínimo
     * requerido para renderizarse en la tabla.
     * @param {Object} registro
     * @returns {boolean}
     */
    esRegistroValido(registro) {
      return (
        registro !== null &&
        typeof registro === 'object' &&
        Validar.esTextoNoVacio(registro.referencia)
      );
    },

  };


  /* ==============================================================
     2. FORMATEO
  ============================================================== */
  const Formatear = {

    /**
     * Formatea un número como moneda colombiana (COP).
     * Ejemplo: 1450000 → "$ 1.450.000"
     * @param {number|string} valor
     * @returns {string}
     */
    moneda(valor) {
      const num = Number(valor);
      if (isNaN(num) || num === 0) return '$ 0';
      return '$ ' + Math.round(num)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    },

  };


  /* ==============================================================
     3. MENSAJES / TOASTS
     Sistema de notificaciones emergentes con auto-dismiss.
  ============================================================== */
  const Mensaje = {

    /** @type {HTMLElement|null} */
    _contenedor: null,

    /**
     * Inicializa la referencia al contenedor de toasts.
     * Llamado una vez desde App.init().
     */
    init() {
      Mensaje._contenedor = document.getElementById('contenedor-mensajes');
    },

    /**
     * Muestra un toast de éxito.
     * @param {string} texto
     * @param {number} [duracion=4000]
     */
    exito(texto, duracion = 4000) {
      Mensaje._crear('exito', 'Éxito', texto, duracion);
    },

    /**
     * Muestra un toast de error.
     * @param {string} texto
     * @param {number} [duracion=6000]
     */
    error(texto, duracion = 6000) {
      Mensaje._crear('error', 'Error', texto, duracion);
    },

    /**
     * Muestra un toast de advertencia.
     * @param {string} texto
     * @param {number} [duracion=5000]
     */
    advertencia(texto, duracion = 5000) {
      Mensaje._crear('advertencia', 'Atención', texto, duracion);
    },

    /**
     * Muestra un toast informativo.
     * @param {string} texto
     * @param {number} [duracion=4000]
     */
    info(texto, duracion = 4000) {
      Mensaje._crear('info', 'Información', texto, duracion);
    },

    /**
     * Crea e inserta un toast en el contenedor.
     * @private
     */
    _crear(tipo, titulo, texto, duracion) {
      if (!Mensaje._contenedor) return;

      const iconos = {
        exito:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
        error:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
        advertencia: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        info:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
      };

      const toast = document.createElement('div');
      toast.className = `toast toast--${tipo}`;
      toast.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
      toast.style.setProperty('--duracion-toast', `${duracion}ms`);

      toast.innerHTML = `
        <span class="toast__icono" aria-hidden="true">${iconos[tipo]}</span>
        <div class="toast__cuerpo">
          <p class="toast__titulo">${titulo}</p>
          <p class="toast__texto">${texto}</p>
        </div>
        <button class="toast__cerrar" type="button" aria-label="Cerrar notificación">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;

      toast.querySelector('.toast__cerrar').addEventListener('click', () => {
        Mensaje._destruir(toast);
      });

      Mensaje._contenedor.appendChild(toast);

      const timerId = setTimeout(() => Mensaje._destruir(toast), duracion);

      toast.addEventListener('mouseenter', () => clearTimeout(timerId));
      toast.addEventListener('mouseleave', () => {
        setTimeout(() => Mensaje._destruir(toast), 1500);
      });
    },

    /**
     * Elimina un toast con animación de salida.
     * @private
     */
    _destruir(toast) {
      if (!toast || !toast.parentNode) return;
      toast.classList.add('saliendo');
      toast.addEventListener('animationend', () => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, { once: true });
    },

  };


  /* ==============================================================
     4. ANIMACIONES
  ============================================================== */
  const Animar = {

    /**
     * Aplica un pulso de escala a un elemento (para el contador al cambiar).
     * @param {HTMLElement} elemento
     */
    pulso(elemento) {
      if (!elemento) return;
      elemento.classList.remove('pulso');
      void elemento.offsetWidth;
      elemento.classList.add('pulso');
      elemento.addEventListener('animationend', () => {
        elemento.classList.remove('pulso');
      }, { once: true });
    },

  };


  /* ==============================================================
     5. PROCESAMIENTO JSON
     Normalización y validación de respuestas de Power Automate.
  ============================================================== */
  const Json = {

    /**
     * Parsea un string JSON de forma segura.
     * Retorna null si el parseo falla.
     * @param {string} texto
     * @returns {*|null}
     */
    parsearSeguro(texto) {
      try {
        const limpio = String(texto).replace(/```json|```/g, '').trim();
        return JSON.parse(limpio);
      } catch {
        return null;
      }
    },

    /**
     * Normaliza el array de categorías proveniente de Power Automate.
     * Acepta tanto un array de strings como un array de objetos.
     * @param {Array} raw
     * @returns {Array<string>}
     */
    normalizarCategorias(raw) {
      if (!Array.isArray(raw)) return [];

      return raw
        .map((item) => {
          if (typeof item === 'string') return item.trim();
          if (item && typeof item === 'object') {
            return String(item['Categoria'] ?? item['categoria'] ?? item['Nombre'] ?? '').trim();
          }
          return '';
        })
        .filter((categoria) => categoria.length > 0);
    },

    /**
     * Normaliza el array de ítems proveniente del Excel de SharePoint.
     * Mapea los nombres de columna del Excel a las propiedades del modelo interno.
     *
     * Columnas del Excel → Propiedades internas:
     *   Referencia           → referencia
     *   Precio Costo         → precioCosto
     *   Precio Aliado+IVA    → precioAliado
     *   Precio Publico+IVA   → precioPublico
     *
     * @param {Array<Object>} raw — respuesta cruda de Power Automate
     * @returns {Array<Object>} ítems normalizados
     */
    normalizarItems(raw) {
      if (!Array.isArray(raw)) return [];

      return raw
        .map((item, index) => ({
          _id:           `item-${index}`,
          referencia:    String(item['Referencia'] ?? item['referencia'] ?? '').trim(),
          precioCosto:   Number(item['Precio Costo']       ?? item['PrecioCosto']   ?? item['precioCosto']   ?? 0),
          precioAliado:  Number(item['Precio Aliado+IVA']  ?? item['PrecioAliado']  ?? item['precioAliado']  ?? 0),
          precioPublico: Number(item['Precio Publico+IVA'] ?? item['PrecioPublico'] ?? item['precioPublico'] ?? 0),
        }))
        .filter(Validar.esRegistroValido);
    },

  };


  /* ==============================================================
     6. UTILIDADES DE TABLA
  ============================================================== */
  const Tabla = {

    /**
     * Filtra registros por texto en el campo referencia.
     * La búsqueda es insensible a mayúsculas y tildes.
     * @param {Array<Object>} registros
     * @param {string} texto
     * @returns {Array<Object>}
     */
    filtrarPorTexto(registros, texto) {
      if (!texto || !texto.trim()) return registros;

      const normalizar = (str) =>
        str
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');

      const termino = normalizar(texto.trim());

      return registros.filter((r) => normalizar(r.referencia).includes(termino));
    },

  };


  /* ==============================================================
     7. FUNCIONES AUXILIARES GENERALES
  ============================================================== */
  const General = {

    /**
     * Retarda la ejecución de una función hasta que deje de llamarse
     * durante `espera` milisegundos. Útil para el filtro de búsqueda.
     * @param {Function} fn
     * @param {number} [espera=300]
     * @returns {Function}
     */
    debounce(fn, espera = 300) {
      let temporizador;
      return function (...args) {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => fn.apply(this, args), espera);
      };
    },

    /**
     * Escapa caracteres especiales de HTML para prevenir XSS al
     * insertar texto dinámico en el DOM via innerHTML.
     * @param {string} texto
     * @returns {string}
     */
    escaparHTML(texto) {
      const mapa = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      };
      return String(texto).replace(/[&<>"']/g, (c) => mapa[c]);
    },

    /**
     * Retorna una promesa que se resuelve después de `ms` milisegundos.
     * @param {number} ms
     * @returns {Promise<void>}
     */
    esperar(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },

    /**
     * Determina si la aplicación está en modo de desarrollo.
     * @returns {boolean}
     */
    esModoDesarrollo() {
      return (
        location.hostname === 'localhost' ||
        location.hostname === '127.0.0.1' ||
        location.protocol === 'file:'
      );
    },

    /**
     * Registra mensajes de depuración solo en modo desarrollo.
     * @param {...*} args
     */
    log(...args) {
      if (General.esModoDesarrollo()) {
        console.log('[Tabla Precios Wallbox]', ...args);
      }
    },

    /**
     * Registra errores siempre (desarrollo y producción).
     * @param {string} contexto
     * @param {Error|*} error
     */
    logError(contexto, error) {
      console.error(`[Tabla Precios Wallbox · ${contexto}]`, error);
    },

  };


  /* ==============================================================
     API PÚBLICA DEL MÓDULO
  ============================================================== */
  return {
    Validar,
    Formatear,
    Mensaje,
    Animar,
    Json,
    Tabla,
    General,
  };

})();
