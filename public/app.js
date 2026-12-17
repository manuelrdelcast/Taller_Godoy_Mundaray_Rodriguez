/**
 * Interfaz web del catálogo de muestras.
 *
 * Permite usar indistintamente la API REST o la API GraphQL: ambas se
 * encapsulan en clientes con la misma interfaz (list, create, update, remove),
 * por lo que el resto de la interfaz no necesita saber cuál está activa.
 */
(() => {
  'use strict';

  /** Etiquetas legibles de los valores de los enums del servidor. */
  const LABELS = {
    status: {
      QUARANTINED: 'Quarantined',
      SCANNING: 'Scanning',
      CATALOGED: 'Cataloged',
      DECOMMISSIONED: 'Decommissioned',
    },
    sector: {
      CRATER_NORTE: 'Cráter Norte',
      SUBSUELO_ALPHA: 'Subsuelo Alpha',
      ZONA_ABISAL: 'Zona Abisal',
    },
    property: {
      RADIOACTIVE: 'Radioactive',
      ORGANIC: 'Organic',
      CRYSTALLINE: 'Crystalline',
      VOLATILE: 'Volatile',
    },
  };

  /** Campos de una muestra solicitados en las operaciones GraphQL. */
  const SAMPLE_FIELDS = 'id title description status properties collectedAt sector createdAt updatedAt';

  const $ = (selector) => document.querySelector(selector);
  const elements = {
    list: $('#samples'),
    count: $('#count'),
    filters: $('#filters'),
    form: $('#sample-form'),
    formTitle: $('#form-title'),
    submit: $('#submit-btn'),
    cancel: $('#cancel-btn'),
    newBtn: $('#new-btn'),
    error: $('#form-error'),
    console: $('#console'),
    checks: $('#property-checks'),
  };

  /**
   * Muestra en el panel "Última petición" lo que se envió y lo que se recibió.
   * @param {string} request Descripción de la petición.
   * @param {unknown} response Cuerpo de la respuesta.
   */
  function showExchange(request, response) {
    elements.console.textContent = `${request}\n\n← ${JSON.stringify(response, null, 2)}`;
  }

  /**
   * Realiza una petición HTTP con JSON y lanza un error legible si falla.
   * @param {string} method Verbo HTTP.
   * @param {string} url Ruta a invocar.
   * @param {object} [body] Cuerpo a enviar.
   * @returns {Promise<any>} Cuerpo de la respuesta.
   */
  async function http(method, url, body) {
    const response = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    const requestId = response.headers.get('x-request-id');
    const sent = body ? `\n${JSON.stringify(body, null, 2)}` : '';
    showExchange(`→ ${method} ${url}  [${response.status}] request-id: ${requestId}${sent}`, data);
    if (!response.ok) {
      const message = Array.isArray(data.message) ? data.message.join('\n') : data.message;
      throw new Error(message || `Error ${response.status}`);
    }
    return data;
  }

  /** Cliente de la API REST (`/api/samples`). */
  const restClient = {
    list(filters) {
      const query = new URLSearchParams(filters).toString();
      return http('GET', `/api/samples${query ? `?${query}` : ''}`);
    },
    create(input) {
      return http('POST', '/api/samples', input);
    },
    update(id, input) {
      return http('PATCH', `/api/samples/${id}`, input);
    },
    remove(id) {
      return http('DELETE', `/api/samples/${id}`);
    },
  };

  /**
   * Ejecuta una operación GraphQL y devuelve el campo raíz pedido.
   * @param {string} query Documento GraphQL.
   * @param {object} variables Variables de la operación.
   * @param {string} field Campo raíz cuyo resultado se devuelve.
   * @returns {Promise<any>} Datos del campo raíz.
   */
  async function graphql(query, variables, field) {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    const data = await response.json();
    const requestId = response.headers.get('x-request-id');
    showExchange(
      `→ POST /graphql  request-id: ${requestId}\n${query.trim()}\nvariables: ${JSON.stringify(variables, null, 2)}`,
      data,
    );
    if (data.errors?.length) {
      const [error] = data.errors;
      throw new Error(error.extensions?.details?.join('\n') ?? error.message);
    }
    return data.data[field];
  }

  /** Cliente de la API GraphQL (`/graphql`). */
  const graphqlClient = {
    list(filters) {
      return graphql(
        `query Samples($filter: SampleFilterInput) { samples(filter: $filter) { ${SAMPLE_FIELDS} } }`,
        { filter: filters },
        'samples',
      );
    },
    create(input) {
      return graphql(
        `mutation Create($input: CreateSampleInput!) { createSample(input: $input) { ${SAMPLE_FIELDS} } }`,
        { input },
        'createSample',
      );
    },
    update(id, input) {
      return graphql(
        `mutation Update($id: ID!, $input: UpdateSampleInput!) { updateSample(id: $id, input: $input) { ${SAMPLE_FIELDS} } }`,
        { id, input },
        'updateSample',
      );
    },
    remove(id) {
      return graphql(
        `mutation Delete($id: ID!) { deleteSample(id: $id) { id title } }`,
        { id },
        'deleteSample',
      );
    },
  };

  /** @returns {typeof restClient} Cliente correspondiente a la API seleccionada. */
  function currentClient() {
    const api = document.querySelector('input[name="api"]:checked').value;
    return api === 'graphql' ? graphqlClient : restClient;
  }

  /** Muestras cargadas actualmente, indexadas por id. */
  let samplesById = new Map();

  /**
   * Crea un elemento HTML con clase y texto (sin usar innerHTML, para evitar XSS).
   * @param {string} tag Etiqueta HTML.
   * @param {string} [className] Clases CSS.
   * @param {string} [text] Texto del elemento.
   * @returns {HTMLElement}
   */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /**
   * Formatea una fecha ISO en formato local legible.
   * @param {string} iso Fecha ISO 8601.
   * @returns {string}
   */
  function formatDate(iso) {
    return new Date(iso).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });
  }

  /**
   * Construye la tarjeta de una muestra.
   * @param {object} sample Muestra a dibujar.
   * @returns {HTMLElement}
   */
  function renderSample(sample) {
    const item = el('li', 'sample');
    item.style.setProperty('--status-color', `var(--st-${sample.status.toLowerCase()})`);

    const top = el('div', 'sample-top');
    const info = el('div');
    info.append(el('h3', '', sample.title), el('p', '', sample.description));

    const actions = el('div', 'actions');
    const edit = el('button', 'btn small', 'Editar');
    edit.type = 'button';
    edit.dataset.action = 'edit';
    edit.dataset.id = sample.id;
    const remove = el('button', 'btn small danger', 'Eliminar');
    remove.type = 'button';
    remove.dataset.action = 'delete';
    remove.dataset.id = sample.id;
    actions.append(edit, remove);
    top.append(info, actions);

    const tags = el('div', 'tags');
    tags.append(el('span', 'tag status', LABELS.status[sample.status]));
    sample.properties.forEach((property) => tags.append(el('span', 'tag', LABELS.property[property])));

    const meta = el('div', 'meta');
    meta.append(
      el('span', '', `📍 ${LABELS.sector[sample.sector]}`),
      el('span', '', `Recolectada: ${formatDate(sample.collectedAt)}`),
    );
    const id = el('code', '', sample.id);
    meta.append(id);

    item.append(top, tags, meta);
    return item;
  }

  /** Lee los filtros del formulario, omitiendo los vacíos. */
  function readFilters() {
    const data = Object.fromEntries(new FormData(elements.filters));
    return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== ''));
  }

  /** Recarga el listado usando la API seleccionada. */
  async function loadSamples() {
    try {
      const samples = await currentClient().list(readFilters());
      samplesById = new Map(samples.map((sample) => [sample.id, sample]));
      elements.count.textContent = `(${samples.length})`;
      elements.list.replaceChildren(
        ...(samples.length
          ? samples.map(renderSample)
          : [el('li', 'empty', 'No hay muestras que coincidan con los filtros.')]),
      );
    } catch (error) {
      elements.list.replaceChildren(el('li', 'empty', `No se pudo cargar el listado: ${error.message}`));
    }
  }

  /**
   * Convierte una fecha ISO al formato que espera `<input type="datetime-local">`.
   * @param {string} iso Fecha ISO 8601.
   * @returns {string}
   */
  function toLocalInput(iso) {
    const date = new Date(iso);
    const offset = date.getTimezoneOffset() * 60_000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  /** Deja el formulario listo para crear una muestra nueva. */
  function resetForm() {
    elements.form.reset();
    elements.form.elements.id.value = '';
    elements.form.elements.status.value = 'QUARANTINED';
    elements.form.elements.collectedAt.value = toLocalInput(new Date().toISOString());
    elements.formTitle.textContent = 'Nueva muestra';
    elements.submit.textContent = 'Crear';
    elements.error.textContent = '';
  }

  /**
   * Carga una muestra en el formulario para editarla.
   * @param {object} sample Muestra a editar.
   */
  function fillForm(sample) {
    const fields = elements.form.elements;
    fields.id.value = sample.id;
    fields.title.value = sample.title;
    fields.description.value = sample.description;
    fields.status.value = sample.status;
    fields.sector.value = sample.sector;
    fields.collectedAt.value = toLocalInput(sample.collectedAt);
    elements.checks.querySelectorAll('input').forEach((check) => {
      check.checked = sample.properties.includes(check.value);
    });
    elements.formTitle.textContent = 'Editar muestra';
    elements.submit.textContent = 'Guardar cambios';
    elements.error.textContent = '';
    elements.form.elements.title.focus();
  }

  /** Lee el formulario y lo convierte en el input que esperan las APIs. */
  function readForm() {
    const fields = elements.form.elements;
    return {
      title: fields.title.value,
      description: fields.description.value,
      status: fields.status.value,
      sector: fields.sector.value,
      collectedAt: new Date(fields.collectedAt.value).toISOString(),
      properties: [...elements.checks.querySelectorAll('input:checked')].map((check) => check.value),
    };
  }

  /** Envía el formulario: crea o edita según haya un id cargado. */
  async function submitForm(event) {
    event.preventDefault();
    elements.error.textContent = '';
    const id = elements.form.elements.id.value;
    try {
      if (id) {
        await currentClient().update(id, readForm());
      } else {
        await currentClient().create(readForm());
      }
      resetForm();
      await loadSamples();
    } catch (error) {
      elements.error.textContent = error.message;
    }
  }

  /** Maneja los botones Editar / Eliminar de cada tarjeta. */
  async function handleListClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const sample = samplesById.get(button.dataset.id);
    if (!sample) return;

    if (button.dataset.action === 'edit') {
      fillForm(sample);
      return;
    }
    if (confirm(`¿Eliminar la muestra "${sample.title}"?`)) {
      try {
        await currentClient().remove(sample.id);
        if (elements.form.elements.id.value === sample.id) resetForm();
        await loadSamples();
      } catch (error) {
        alert(error.message);
      }
    }
  }

  /**
   * Rellena un `<select>` con los valores de un enum.
   * @param {HTMLSelectElement} select Elemento a rellenar.
   * @param {Record<string, string>} labels Valores y etiquetas.
   */
  function fillSelect(select, labels) {
    Object.entries(labels).forEach(([value, label]) => select.append(new Option(label, value)));
  }

  /** Inicializa la interfaz. */
  function init() {
    fillSelect(elements.filters.elements.status, LABELS.status);
    fillSelect(elements.filters.elements.sector, LABELS.sector);
    fillSelect(elements.filters.elements.property, LABELS.property);
    fillSelect(elements.form.elements.status, LABELS.status);
    fillSelect(elements.form.elements.sector, LABELS.sector);
    Object.entries(LABELS.property).forEach(([value, label]) => {
      const wrapper = el('label');
      const check = el('input');
      check.type = 'checkbox';
      check.value = value;
      wrapper.append(check, document.createTextNode(label));
      elements.checks.append(wrapper);
    });

    let searchTimer;
    elements.filters.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadSamples, 250);
    });
    elements.filters.addEventListener('submit', (event) => event.preventDefault());
    elements.form.addEventListener('submit', submitForm);
    elements.cancel.addEventListener('click', resetForm);
    elements.newBtn.addEventListener('click', () => {
      resetForm();
      elements.form.elements.title.focus();
    });
    elements.list.addEventListener('click', handleListClick);
    document.querySelectorAll('input[name="api"]').forEach((radio) =>
      radio.addEventListener('change', loadSamples),
    );

    resetForm();
    loadSamples();
  }

  init();
})();
