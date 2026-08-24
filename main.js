/* ================================================================
   WALLBOX — TABLA DE PRECIOS
   main.js · v1.0 · 2026
   Módulo principal de la aplicación.
   Depende de: utils.js (debe cargarse antes en el HTML)

   Flujo general:
     1. DOMContentLoaded → App.init()
     2. App.init() consulta las categorías disponibles → puebla el select
     3. Usuario selecciona categoría → _consultarItems()
     4. Tabla se construye con: Referencia, Precio Costo,
        Precio Aliado+IVA, Precio Público+IVA
     5. Filtro de búsqueda por referencia (debounce)

   Sin checkbox, sin selección de ítems, sin tarjeta de resumen,
   sin escritura de datos — solo lectura.
================================================================ */

const App = (() => {

  'use strict';

  /* ============================================================
     CONFIGURACIÓN
  ============================================================ */
  const CONFIG = {
    // URL del flujo que trae la lista de categorías disponibles
    // Método: POST · Body: {}
    URL_CATEGORIAS: '[POWER_AUTOMATE_URL_CATEGORIAS]',

    // URL del flujo que consulta los ítems (y sus 3 precios) de una categoría
    // Método: POST · Body: { "categoria": "NOMBRE" }
    URL_ITEMS: '[POWER_AUTOMATE_URL_ITEMS]',

    // Tiempo máximo de espera para cada llamada a Power Automate (ms)
    TIMEOUT_MS: 30000,

    // Modo demo: false = conexión real con Power Automate
    MODO_DEMO: true,
  };


  /* ============================================================
     ESTADO CENTRALIZADO
  ============================================================ */
  const estado = {
    /** Categoría actualmente seleccionada en el select */
    categoriaSeleccionada: null,

    /** Array de ítems normalizados cargados desde SharePoint */
    registros: [],

    /** Flags de operaciones en curso */
    cargandoCategorias: false,
    cargandoItems:       false,
  };


  /* ============================================================
     REFERENCIAS AL DOM
  ============================================================ */
  const DOM = {};


  /* ============================================================
     DATOS DE PRUEBA (MODO DEMO)
  ============================================================ */
  const DATOS_DEMO_CATEGORIAS = ['Cargadores', 'Accesorio'];

  const DATOS_DEMO_ITEMS = {
    Cargadores: [
      { Referencia: 'Pulsar Plus Tipo 1',      'Precio Costo': 2100000, 'Precio Aliado+IVA': 2625000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Pulsar Max Tipo 2',        'Precio Costo': 2100000, 'Precio Aliado+IVA': 2625000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Plusar Max GB/T',          'Precio Costo': 2100000, 'Precio Aliado+IVA': 2625000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Plusar Max Tipo 2 22kw',   'Precio Costo': 2100000, 'Precio Aliado+IVA': 2625000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Pulsar Pro Tipo 2',        'Precio Costo': 3465000, 'Precio Aliado+IVA': 3465000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Pulsar Pro Tipo 1',        'Precio Costo': 4137000, 'Precio Aliado+IVA': 4137000, 'Precio Publico+IVA': 0 },
    ],
    Accesorio: [
      { Referencia: 'Adaptador tipo 1 a tipo 2',              'Precio Costo': 205883,  'Precio Aliado+IVA': 294119,  'Precio Publico+IVA': 0 },
      { Referencia: 'Adaptador Cable',                        'Precio Costo': 195318,  'Precio Aliado+IVA': 279026,  'Precio Publico+IVA': 0 },
      { Referencia: 'Medidor 3 fases 65A',                    'Precio Costo': 812000,  'Precio Aliado+IVA': 1160000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Regulador de potencia 1 fase a 100 A',   'Precio Costo': 448344,  'Precio Aliado+IVA': 641000,  'Precio Publico+IVA': 0 },
      { Referencia: 'Regulador de potencia 1 fase a 80 A',    'Precio Costo': 350685,  'Precio Aliado+IVA': 501000,  'Precio Publico+IVA': 0 },
      { Referencia: 'Regulador de potencia 2 fases 250',      'Precio Costo': 1052055, 'Precio Aliado+IVA': 1505000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Soporte cable',                          'Precio Costo': 195318,  'Precio Aliado+IVA': 279026,  'Precio Publico+IVA': 0 },
      { Referencia: 'Regulador de potencia de 3 fases a 250 A','Precio Costo': 2086353, 'Precio Aliado+IVA': 3000000, 'Precio Publico+IVA': 0 },
      { Referencia: 'Pedestal',                                'Precio Costo': 0,       'Precio Aliado+IVA': 1800000, 'Precio Publico+IVA': 0 },
    ],
  };


  /* ============================================================
     1. INICIALIZACIÓN
  ============================================================ */

  /**
   * Punto de entrada de la aplicación.
   */
  async function init() {
    _cachearDOM();
    Utils.Mensaje.init();
    _registrarEventos();
    await _consultarCategorias();
    Utils.General.log('Aplicación inicializada · Modo demo:', CONFIG.MODO_DEMO);
  }

  /**
   * Almacena referencias a los elementos del DOM más utilizados.
   * @private
   */
  function _cachearDOM() {
    DOM.selectCategorias  = document.getElementById('select-categorias');
    DOM.spinnerSelect     = document.getElementById('spinner-select');
    DOM.contadorTotal     = document.getElementById('contador-total');
    DOM.inputFiltro       = document.getElementById('input-filtro-tabla');
    DOM.tbodyRegistros    = document.getElementById('tbody-registros');
    DOM.filaSinDatos      = document.getElementById('fila-sin-datos');
    DOM.filaCargando      = document.getElementById('fila-cargando');
    DOM.filaSinResultados = document.getElementById('fila-sin-resultados');
  }

  /**
   * Registra todos los event listeners de la aplicación.
   * @private
   */
  function _registrarEventos() {
    DOM.selectCategorias.addEventListener('change', _manejarCambioCategoria);

    DOM.inputFiltro.addEventListener(
      'input',
      Utils.General.debounce(_manejarFiltroBusqueda, 250)
    );
  }


  /* ============================================================
     2. CONSULTA DE CATEGORÍAS A POWER AUTOMATE
  ============================================================ */

  /**
   * Consulta la lista de categorías disponibles y puebla el select.
   * En modo demo usa DATOS_DEMO_CATEGORIAS; en producción llama a Power Automate.
   * @private
   */
  async function _consultarCategorias() {
    estado.cargandoCategorias = true;

    try {
      let datosRaw;

      if (CONFIG.MODO_DEMO || CONFIG.URL_CATEGORIAS.startsWith('[')) {
        await Utils.General.esperar(600);
        datosRaw = DATOS_DEMO_CATEGORIAS;
        Utils.General.log('Categorías demo cargadas');
      } else {
        datosRaw = await _llamarPowerAutomate(CONFIG.URL_CATEGORIAS, 'POST', {});
      }

      const categorias = Utils.Json.normalizarCategorias(datosRaw);
      _poblarSelectCategorias(categorias);

      if (categorias.length === 0) {
        Utils.Mensaje.advertencia('No se encontraron categorías disponibles.');
      }

    } catch (error) {
      Utils.General.logError('_consultarCategorias', error);
      _poblarSelectCategorias([]);
      Utils.Mensaje.error('No se pudieron cargar las categorías. Verifica la conexión con Power Automate.');
    } finally {
      estado.cargandoCategorias = false;
    }
  }

  /**
   * Reemplaza las opciones del select de categorías con la lista recibida.
   * @private
   * @param {Array<string>} categorias
   */
  function _poblarSelectCategorias(categorias) {
    DOM.selectCategorias.innerHTML = '';

    const opcionPlaceholder = document.createElement('option');
    opcionPlaceholder.value    = '';
    opcionPlaceholder.disabled = true;
    opcionPlaceholder.selected = true;
    opcionPlaceholder.textContent = categorias.length > 0
      ? 'Selecciona una categoría...'
      : 'Sin categorías disponibles';
    DOM.selectCategorias.appendChild(opcionPlaceholder);

    categorias.forEach((categoria) => {
      const opcion = document.createElement('option');
      opcion.value       = categoria;
      opcion.textContent = categoria;
      DOM.selectCategorias.appendChild(opcion);
    });

    DOM.selectCategorias.disabled = categorias.length === 0;
  }


  /* ============================================================
     3. GESTIÓN DEL SELECTOR DE CATEGORÍAS
  ============================================================ */

  async function _manejarCambioCategoria(evento) {
    const categoria = evento.target.value;
    if (!Utils.Validar.esCategoriaValida(categoria)) return;

    _reiniciarTabla();

    estado.categoriaSeleccionada = categoria;

    await _consultarItems(categoria);
  }

  function _mostrarSpinnerSelect() {
    DOM.spinnerSelect.classList.add('activo');
    DOM.selectCategorias.disabled = true;
  }

  function _ocultarSpinnerSelect() {
    DOM.spinnerSelect.classList.remove('activo');
    DOM.selectCategorias.disabled = false;
  }


  /* ============================================================
     4. CONSULTA DE ÍTEMS A POWER AUTOMATE
  ============================================================ */

  /**
   * Consulta los ítems (y sus 3 precios) de la categoría elegida.
   * En modo demo usa DATOS_DEMO_ITEMS; en producción llama a Power Automate.
   * @private
   */
  async function _consultarItems(categoria) {
    if (estado.cargandoItems) return;

    estado.cargandoItems = true;
    _mostrarSpinnerSelect();
    _mostrarEstadoCargando();

    try {
      let datosRaw;

      if (CONFIG.MODO_DEMO || CONFIG.URL_ITEMS.startsWith('[')) {
        await Utils.General.esperar(700);
        datosRaw = DATOS_DEMO_ITEMS[categoria] ?? [];
        Utils.General.log('Ítems demo cargados para:', categoria);
      } else {
        datosRaw = await _llamarPowerAutomate(
          CONFIG.URL_ITEMS,
          'POST',
          { categoria }
        );
      }

      estado.registros = Utils.Json.normalizarItems(datosRaw);

      if (estado.registros.length === 0) {
        _mostrarEstadoSinDatos();
        Utils.Mensaje.info(`No se encontraron ítems para ${categoria}.`);
      } else {
        _construirTabla(estado.registros);
      }

    } catch (error) {
      Utils.General.logError('_consultarItems', error);
      _mostrarEstadoSinDatos();
      Utils.Mensaje.error('No se pudieron cargar los ítems. Verifica la conexión con Power Automate.');
    } finally {
      estado.cargandoItems = false;
      _ocultarSpinnerSelect();
    }
  }

  /**
   * Realiza una llamada HTTP a un flujo de Power Automate.
   * @private
   */
  async function _llamarPowerAutomate(url, metodo = 'POST', body = null) {
    const opciones = {
      method:  metodo,
      headers: { 'Content-Type': 'application/json' },
      signal:  AbortSignal.timeout(CONFIG.TIMEOUT_MS),
    };

    if (body && metodo !== 'GET') {
      opciones.body = JSON.stringify(body);
    }

    const respuesta = await fetch(url, opciones);

    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}: ${respuesta.statusText}`);
    }

    const texto = await respuesta.text();
    Utils.General.log('Respuesta cruda Power Automate:', texto);

    const datos = Utils.Json.parsearSeguro(texto);

    if (datos === null) {
      throw new Error('La respuesta de Power Automate no es un JSON válido.');
    }

    if (datos && typeof datos === 'object' && !Array.isArray(datos)) {
      if (Array.isArray(datos.value)) return datos.value;
      if (Array.isArray(datos.body))  return datos.body;
    }

    return datos;
  }


  /* ============================================================
     5. CONSTRUCCIÓN DE LA TABLA
     Columnas: Referencia · Precio Costo · Precio Aliado+IVA · Precio Público+IVA
  ============================================================ */

  /**
   * Construye y renderiza las filas de la tabla en el DOM.
   * @private
   */
  function _construirTabla(registros) {
    _limpiarFilasDatos();
    _ocultarTodasFilasEstado();

    const fragmento = document.createDocumentFragment();
    registros.forEach((registro) => {
      fragmento.appendChild(_crearFilaTabla(registro));
    });

    DOM.tbodyRegistros.insertBefore(fragmento, DOM.filaSinDatos);
    _actualizarContadorTotal(registros.length);
  }

  /**
   * Crea el elemento <tr> para un ítem.
   * Columnas: Referencia · Precio Costo · Precio Aliado+IVA · Precio Público+IVA
   * @private
   */
  function _crearFilaTabla(registro) {
    const fila = document.createElement('tr');
    fila.className  = 'tabla__fila';
    fila.dataset.id = registro._id;

    const refEscapada = Utils.General.escaparHTML(registro.referencia);

    fila.innerHTML = `
      <td class="tabla__td tabla__td--referencia">${refEscapada}</td>
      <td class="tabla__td tabla__td--precio">${Utils.Formatear.moneda(registro.precioCosto)}</td>
      <td class="tabla__td tabla__td--precio">${Utils.Formatear.moneda(registro.precioAliado)}</td>
      <td class="tabla__td tabla__td--precio">${Utils.Formatear.moneda(registro.precioPublico)}</td>
    `;

    return fila;
  }


  /* ============================================================
     6. CONTADOR DE REGISTROS
  ============================================================ */

  /**
   * Actualiza el contador de registros en la barra de acciones.
   * @private
   */
  function _actualizarContadorTotal(cantidad) {
    DOM.contadorTotal.textContent = String(cantidad);
    Utils.Animar.pulso(DOM.contadorTotal);
  }


  /* ============================================================
     7. FILTRO DE BÚSQUEDA
  ============================================================ */

  /**
   * Filtra las filas visibles de la tabla según el texto ingresado.
   * @private
   */
  function _manejarFiltroBusqueda(evento) {
    const texto = evento.target.value.trim();
    if (estado.registros.length === 0) return;

    const idsFiltrados = new Set(
      Utils.Tabla.filtrarPorTexto(estado.registros, texto).map((r) => r._id)
    );

    const filas = DOM.tbodyRegistros.querySelectorAll('tr.tabla__fila');
    let   filasMostradas = 0;

    filas.forEach((fila) => {
      const visible = idsFiltrados.has(fila.dataset.id);
      fila.style.display = visible ? '' : 'none';
      if (visible) filasMostradas++;
    });

    if (filasMostradas === 0 && texto.length > 0) {
      DOM.filaSinResultados.classList.remove('tabla__fila-estado--oculta');
    } else {
      DOM.filaSinResultados.classList.add('tabla__fila-estado--oculta');
    }

    _actualizarContadorTotal(filasMostradas);
  }


  /* ============================================================
     8. ESTADOS DE LA TABLA
  ============================================================ */

  function _mostrarEstadoCargando() {
    DOM.filaSinDatos.classList.add('tabla__fila-estado--oculta');
    DOM.filaSinResultados.classList.add('tabla__fila-estado--oculta');
    DOM.filaCargando.classList.remove('tabla__fila-estado--oculta');
  }

  function _mostrarEstadoSinDatos() {
    DOM.filaCargando.classList.add('tabla__fila-estado--oculta');
    DOM.filaSinResultados.classList.add('tabla__fila-estado--oculta');
    DOM.filaSinDatos.classList.remove('tabla__fila-estado--oculta');
  }

  function _ocultarTodasFilasEstado() {
    DOM.filaSinDatos.classList.add('tabla__fila-estado--oculta');
    DOM.filaCargando.classList.add('tabla__fila-estado--oculta');
    DOM.filaSinResultados.classList.add('tabla__fila-estado--oculta');
  }

  function _limpiarFilasDatos() {
    DOM.tbodyRegistros.querySelectorAll('tr.tabla__fila').forEach((f) => f.remove());
  }


  /* ============================================================
     9. REINICIO DE LA TABLA (al cambiar de categoría)
  ============================================================ */

  function _reiniciarTabla() {
    _limpiarFilasDatos();
    _mostrarEstadoSinDatos();

    estado.registros = [];
    _actualizarContadorTotal(0);

    DOM.inputFiltro.value = '';
  }


  /* ============================================================
     API PÚBLICA
  ============================================================ */
  return { init };

})();


/* ================================================================
   PUNTO DE ENTRADA
================================================================ */
document.addEventListener('DOMContentLoaded', App.init);
