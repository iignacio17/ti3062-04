"use strict";

const cloudServices = new Map([
  ["AWS", ["Amazon EC2", "Amazon VPC", "Security Groups", "Amazon EBS", "Amazon RDS", "Amazon S3"]],
  ["Microsoft Azure", ["Azure Virtual Machines", "Azure Virtual Network", "Network Security Groups", "Azure Managed Disks", "Azure Database for PostgreSQL", "Azure Blob Storage"]],
  ["Google Cloud", ["Compute Engine", "Virtual Private Cloud", "Reglas de firewall", "Persistent Disk", "Cloud SQL", "Cloud Storage"]],
]);
const knownCloudServices = new Set([...cloudServices.values()].flat());
const requirementCodes = () => project.requerimientos.map(({ codigo }) => codigo);
const controlCodes = () => project.controles.map(({ codigo }) => codigo);

const reportEditors = [
  {
    section: "cloud", key: "alternativasCloud", title: "Proveedores evaluados",
    optional: ["medidas", "estrategia", "observaciones"],
    guidance: "Registra AWS y al menos otro proveedor. Indica moneda, supuestos del costo mensual y el enlace de la calculadora oficial.",
    fields: [
      ["nombre", "Proveedor", { options: [...cloudServices.keys()] }],
      ["servicios", "Servicios equivalentes", { multiple: true, dependsOn: "nombre",
        options: (provider) => cloudServices.get(provider) ?? [] }],
      ["medidas", "Medidas de seguridad consideradas", { multiple: true,
        options: ["Segmentación de red", "Mínimo privilegio", "Cifrado en reposo", "MFA", "Auditoría"] }],
      ["estrategia", "Estrategia de disponibilidad", { options: ["Una zona", "Varias zonas", "Varias regiones"] }],
      ["seguridad", "Seguridad", "textblock"], ["disponibilidad", "Disponibilidad", "textblock"],
      ["costo", "Costo mensual y moneda", "monthlyCost"], ["fuente", "Calculadora oficial", "url"],
      ["supuestos", "Supuestos del costo", "textblock"], ["beneficios", "Beneficios", "textblock"],
      ["limitaciones", "Limitaciones", "textblock"], ["riesgos", "Riesgos", "textblock"], ["observaciones", "Observaciones adicionales", "textblock"],
    ],
  },
  {
    section: "cloud", key: "seleccionCloud", title: "Selección cloud", single: true,
    fields: [["proveedor", "Proveedor seleccionado", { options: () => project.alternativasCloud.map(({ nombre }) => nombre) }],
      ["requisitos", "RF/RNF asociados", { options: requirementCodes, multiple: true }],
      ["justificacion", "Justificación e impacto en Gobierno TI", "textblock"]],
  },
  {
    section: "controles", key: "controles", title: "Controles NIST SP 800-53 Rev. 5",
    guidance: "Registra al menos tres controles y vincula cada uno con un requerimiento por su código.",
    fields: [
      ["codigo", "Código NIST", { options: ["AC-6", "IA-2(1)", "SC-7", "SC-28", "AU-2", "CP-9"] }], ["nombre", "Nombre del control"], ["componente", "Componente protegido"],
      ["riesgo", "Riesgo mitigado", "textblock"], ["punto", "Punto de aplicación"],
      ["capa", "Capa", ["Identidad", "Red", "Aplicación", "Proveedor"]],
      ["requisito", "RF/RNF asociado", { options: requirementCodes }], ["justificacion", "Justificación e integración", "textblock"],
      ["estado", "Estado", ["pendiente", "implementado"]],
    ],
  },
  {
    section: "bitacora", key: "implementacion", title: "Resumen de implementación", single: true,
    fields: [["topologia", "Topología", "textblock"], ["grupos", "Security Groups", "textblock"],
      ["endurecimiento", "Endurecimiento", "textblock"],
      ["disponibilidad", "Disponibilidad, zona y respaldos", "textblock"]],
  },
  {
    section: "bitacora", key: "bitacora", title: "Registros de implementación",
    attachment: true, optional: ["evidencia"],
    guidance: "Adjunta una captura o registra su ruta en el repositorio o una URL accesible.",
    fields: [
      ["nombre", "Título de la evidencia"], ["fecha", "Fecha", "date"], ["responsable", "Responsable"],
      ["configuracion", "Configuración o comando aplicado", "textblock"],
      ["descripcion", "Descripción y justificación", "textblock"],
      ["evidencia", "Ruta o URL de la evidencia"], ["referencia", "Tarea o control relacionado", { options: () => [...project.tareas.map(({ nombre }) => nombre), ...controlCodes()] }],
    ],
  },
  {
    section: "validacion", key: "pruebas", title: "Pruebas técnicas",
    attachment: true, optional: ["evidencia"],
    guidance: "Registra los resultados obtenidos al ejecutar las pruebas P1 a P4 y adjunta o referencia cada captura.",
    fields: [
      ["codigo", "ID de prueba", { options: ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"] }], ["nombre", "Objetivo"], ["comando", "Comando ejecutado", "textblock"],
      ["esperado", "Resultado esperado", "textblock"], ["obtenido", "Resultado obtenido", "textblock"],
      ["evidencia", "Ruta o URL de la captura"], ["control", "Control NIST asociado", { options: controlCodes }],
      ["verificacion", "Verificación del control y contraste con NIST", "textblock"],
      ["estado", "Estado", ["aprobada", "fallida"]],
    ],
  },
  {
    section: "validacion", key: "hallazgos", title: "Hallazgos",
    fields: [
      ["nombre", "Hallazgo"], ["tipo", "Clasificación", ["Falla", "Desviación", "Comportamiento esperado", "Riesgo"]],
      ["impacto", "Impacto y corrección", "textblock"], ["requisito", "RF/RNF asociado", { options: requirementCodes }],
      ["control", "Control NIST asociado", { options: controlCodes }],
    ],
  },
  {
    section: "validacion", key: "analisisCIA", title: "Análisis CIA", single: true,
    fields: [["confidencialidad", "Confidencialidad y controles", "textblock"],
      ["integridad", "Integridad y controles", "textblock"], ["disponibilidad", "Disponibilidad y controles", "textblock"]],
  },
  {
    section: "validacion", key: "riesgosResiduales", title: "Riesgos residuales",
    guidance: "Documenta al menos tres riesgos residuales con su impacto.",
    fields: [["nombre", "Riesgo residual"], ["impacto", "Impacto y continuidad", "textblock"]],
  },
  {
    section: "validacion", key: "gobiernoTI", title: "Gobierno TI", single: true,
    fields: [["identidad", "Identidad"], ["acceso", "Acceso"], ["monitoreo", "Monitoreo"],
      ["continuidad", "Continuidad"], ["respaldo", "Respaldo"]],
  },
  {
    section: "validacion", key: "mejoras", title: "Acciones de mejora",
    guidance: "Documenta al menos tres acciones y su control NIST asociado.",
    fields: [["nombre", "Acción"], ["descripcion", "Justificación e impacto", "textblock"], ["control", "Control NIST"]],
  },
  {
    section: "documento", key: "portada", title: "Datos de portada", single: true, optional: ["urlSistema", "urlRepositorio"],
    fields: [["estudiante", "Nombre del estudiante"], ["urlSistema", "URL del sistema", "url"],
      ["urlRepositorio", "URL del repositorio", "url"]],
  },
];

function element(tag, text) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  return node;
}

const captureLimit = 1024 * 1024;
const captureTypes = {
  "image/png": "\x89PNG\r\n\x1a\n",
  "image/jpeg": "\xff\xd8\xff",
};

function validCapture(capture) {
  if (!isRecord(capture) || !hasText(capture.nombre) || typeof capture.datos !== "string"
      || capture.datos.length > Math.ceil(captureLimit / 3) * 4 + 32) return false;
  const match = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/.exec(capture.datos);
  if (!match) return false;
  try {
    const bytes = atob(match[2]);
    return bytes.length <= captureLimit && bytes.startsWith(captureTypes[match[1]]);
  } catch {
    return false;
  }
}

async function readCapture(file) {
  if (!Object.hasOwn(captureTypes, file.type) || file.size > captureLimit) {
    throw new Error("Selecciona una imagen PNG o JPEG de hasta 1 MiB.");
  }
  const datos = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(new Error("No se pudo leer la captura.")));
    reader.readAsDataURL(file);
  });
  const capture = { nombre: file.name, datos };
  if (!validCapture(capture)) throw new Error("El archivo no contiene una captura PNG o JPEG válida.");
  await decodeCapture(capture);
  return capture;
}

async function decodeCapture(capture) {
  const image = new Image();
  image.src = capture.datos;
  try {
    await image.decode();
  } catch {
    throw new Error("No se pudo abrir la captura. Selecciona una imagen PNG o JPEG válida.");
  }
}

function validateReportData(data) {
  for (const { key, title, single, fields, attachment, optional = [] } of reportEditors) {
    const records = single ? (data[key] === undefined ? [] : [data[key]]) : data[key];
    const ids = new Set();
    const codes = new Set();
    for (const record of records) {
      if (!isRecord(record)) throw new Error(`Revisa los datos de «${title}».`);
      if (single && !Object.keys(record).length) continue;
      if (attachment && ((record.captura !== undefined && !validCapture(record.captura))
          || (!record.captura && !hasText(record.evidencia)))) {
        throw new Error(`Adjunta una captura válida o indica una ruta o URL de evidencia en «${title}».`);
      }
      for (const [name, , type] of fields) {
        const value = record[name];
        if (optional.includes(name) && (value === "" || value === undefined
            || (type?.multiple && Array.isArray(value) && !value.length))) continue;
        const valid = (hasText(value) || (type?.multiple && Array.isArray(value)
          && value.length > 0 && value.every(hasText)))
          && (!Array.isArray(type) || type.includes(value))
          && (type !== "date" || isDate(value))
          && (type !== "url" || /^https?:\/\//i.test(value) && URL.canParse(value));
        if (!valid) throw new Error(`Revisa los campos obligatorios y su formato en «${title}».`);
      }
      if (!single) {
        if (!hasText(record.id) || ids.has(record.id)) {
          throw new Error(`Los identificadores de «${title}» deben ser únicos.`);
        }
        ids.add(record.id);
      }
      if (fields.some(([name]) => name === "codigo")) {
        const code = record.codigo.toUpperCase();
        if (codes.has(code)) throw new Error(`Hay códigos repetidos en «${title}».`);
        codes.add(code);
      }
    }
  }
}

function moduleField([name, label, type], required) {
  if (type?.options) return choiceControl(label, [], { multiple: type.multiple, required });
  if (type === "monthlyCost") return monthlyCostControl();
  const wrapper = element("label", label);
  const input = element(Array.isArray(type) ? "select" : type === "textblock" ? "textarea" : "input");
  input.name = name;
  input.required = required;
  if (Array.isArray(type)) {
    for (const option of type) input.append(new Option(option, option));
  } else if (type === "textblock") {
    input.rows = 3;
  } else {
    input.type = type ?? "text";
  }
  wrapper.append(input);
  return { root: wrapper, get: () => input.value.trim(), set: (value) => { input.value = value ?? ""; },
    focus: () => input.focus() };
}

function createReportEditors() {
  return reportEditors.map((config) => {
    const { section, key, title, guidance, fields, single, attachment, optional = [] } = config;
    const container = element("details");
    container.className = "module-editor";
    container.hidden = true;
    container.append(element("summary", title));
    if (guidance) container.append(element("p", guidance));
    const form = element("form");
    form.id = `form-${key}`;
    const grid = element("div");
    grid.className = "fields";
    const controls = new Map(fields.map((field) => [field[0], moduleField(field, !optional.includes(field[0]))]));
    for (const control of controls.values()) grid.append(control.root);
    const optionsFor = (type) => typeof type.options === "function"
      ? type.options(controls.get(type.dependsOn)?.get()) : type.options;
    const loadFields = (record = {}) => {
      for (const [name, , type] of fields) {
        const control = controls.get(name);
        if (type?.options) control.update(optionsFor(type), record[name] ?? "");
        else control.set(record[name]);
      }
    };
    const refreshOptions = () => {
      for (const [name, , type] of fields) {
        if (typeof type?.options === "function") controls.get(name).update(optionsFor(type));
      }
    };
    for (const [name, , type] of fields) {
      if (type?.dependsOn) {
        controls.get(type.dependsOn).root.addEventListener("change", () => {
          const options = optionsFor(type);
          const selected = controls.get(name).get();
          controls.get(name).update(options, selected
            .filter((value) => !knownCloudServices.has(value) || options.includes(value)));
        });
      }
    }
    const file = element("input");
    const removeCapture = element("input");
    const attachmentState = element("p");
    const removeLabel = element("label", "Quitar captura adjunta ");
    if (attachment) {
      const fileLabel = element("label", "Captura PNG o JPEG (hasta 1 MiB)");
      fileLabel.className = "wide-field";
      file.type = "file";
      file.accept = "image/png,image/jpeg";
      fileLabel.append(file);
      removeCapture.type = "checkbox";
      removeLabel.hidden = true;
      removeLabel.append(removeCapture);
      grid.append(fileLabel);
    }
    form.append(grid);
    if (attachment) form.append(attachmentState, removeLabel);
    const submit = element("button", "Guardar");
    submit.type = "submit";
    form.append(submit);
    if (!single) {
      const cancel = element("button", "Cancelar edición");
      cancel.type = "reset";
      cancel.hidden = true;
      form.append(" ", cancel);
      form.addEventListener("reset", () => {
        delete form.dataset.editing;
        cancel.hidden = true;
        attachmentState.textContent = "";
        removeLabel.hidden = true;
        delete form.dataset.attachmentRead;
        queueMicrotask(() => {
          if (project && !form.dataset.editing) loadFields();
        });
      });
    }
    const message = element("p");
    message.setAttribute("role", "status");
    container.append(form, message);
    const records = element("ul");
    if (!single) container.append(records);
    document.getElementById(section).append(container);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (form.dataset.attachmentRead) return;
      const values = Object.fromEntries([...controls].map(([name, control]) => [name, control.get()]));
      const invalid = fields.find(([name]) => !optional.includes(name)
        && (!values[name] || (Array.isArray(values[name]) && !values[name].length)));
      if (invalid) {
        message.textContent = `Completa el campo «${invalid[1]}».`;
        controls.get(invalid[0]).focus?.();
        return;
      }
      const existing = project[key];
      if (single) {
        saveProject({ ...project, [key]: { ...existing, ...values } }, "Registro guardado.", message);
        return;
      }
      const id = form.dataset.editing ?? crypto.randomUUID();
      if (values.codigo && existing.some((record) => record.id !== id
          && record.codigo?.toUpperCase() === values.codigo.toUpperCase())) {
        message.textContent = "Ese código ya está registrado en este módulo.";
        return;
      }
      const current = existing.find((record) => record.id === id);
      const record = { ...current, ...values, id };
      if (attachment && file.files.length) {
        const read = crypto.randomUUID();
        form.dataset.attachmentRead = read;
        try {
          record.captura = await readCapture(file.files[0]);
        } catch (error) {
          if (form.dataset.attachmentRead === read) {
            delete form.dataset.attachmentRead;
            message.textContent = error.message;
          }
          return;
        }
        if (form.dataset.attachmentRead !== read) return;
        delete form.dataset.attachmentRead;
      } else if (attachment && removeCapture.checked) {
        delete record.captura;
      }
      const latest = project[key];
      const next = current
        ? latest.map((item) => item.id === id ? record : item)
        : [...latest, record];
      if (saveProject({ ...project, [key]: next }, "Registro guardado.", message)) form.reset();
    });

    const editAttachment = (record) => {
      file.value = "";
      removeCapture.checked = false;
      delete form.dataset.attachmentRead;
      removeLabel.hidden = !record.captura;
      attachmentState.textContent = record.captura ? `Captura adjunta: ${record.captura.nombre}` : "";
    };
    return { ...config, container, form, records, message, editAttachment, loadFields, refreshOptions,
      focusName: () => controls.get("nombre").focus() };
  });
}

function renderReportEditors(editors, resetForms = false) {
  for (const { key, single, fields, container, form, records, message, attachment, editAttachment, loadFields, refreshOptions, focusName } of editors) {
    container.hidden = false;
    if (resetForms) {
      form.reset();
      message.textContent = "";
      loadFields(single ? project[key] : undefined);
    } else {
      refreshOptions();
    }
    if (single) continue;
    records.replaceChildren();
    if (!project[key].length) records.append(element("li", "Sin registros."));
    for (const record of project[key]) {
      const item = element("li");
      const details = element("details");
      details.append(element("summary", [record.codigo, record.nombre].filter(Boolean).join(" · ")));
      appendFacts(details, record, fields.filter(([name]) => name !== "nombre" && name !== "codigo"));
      if (attachment) appendCapture(details, record.captura);
      item.append(details);
      item.append(recordActions(form, key, record, message, () => {
        loadFields(record);
        if (attachment) editAttachment(record);
        focusName();
      }));
      records.append(item);
    }
  }
  const comparison = document.querySelector("#comparacion-cloud");
  comparison.replaceChildren();
  appendComparison(comparison, project.alternativasCloud);
  document.querySelector("#generar-informe").disabled = false;
}

function appendFacts(parent, source, fields) {
  const entries = fields.filter(([key]) => source?.[key] && (!Array.isArray(source[key]) || source[key].length));
  if (!entries.length) return;
  const list = element("dl");
  for (const [key, title] of entries) {
    const row = element("div");
    row.append(element("dt", title), element("dd", Array.isArray(source[key]) ? source[key].join("\n") : source[key]));
    list.append(row);
  }
  parent.append(list);
}

function appendCapture(parent, capture) {
  if (!capture) return;
  const figure = element("figure");
  figure.className = "evidence-capture";
  const image = element("img");
  image.src = capture.datos;
  image.alt = `Captura de evidencia: ${capture.nombre}`;
  figure.append(image, element("figcaption", capture.nombre));
  parent.append(figure);
}

function appendTable(parent, columns, rows, className = "") {
  if (!rows.length) {
    parent.append(element("p", "Sin registros."));
    return;
  }
  const table = element("table");
  table.className = className;
  const heading = table.createTHead().insertRow();
  for (const column of columns) {
    const cell = element("th", column);
    cell.scope = "col";
    heading.append(cell);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = Array.isArray(value) ? value.join("\n") : value ?? "";
  }
  parent.append(table);
}

function appendComparison(parent, providers) {
  const criteria = reportEditors.find(({ key }) => key === "alternativasCloud")
    .fields.filter(([key]) => key !== "nombre");
  appendTable(parent, ["Criterio", ...providers.map((item) => item.nombre)],
    providers.length ? criteria.map(([key, label]) => [label, ...providers.map((item) => item[key])]) : [],
    "cloud-comparison");
}

function buildReport(data) {
  const article = document.querySelector("#informe-impresion");
  article.replaceChildren();
  const cover = element("header");
  cover.className = "report-cover";
  const projectId = `${data.proyecto.asignatura}-${data.proyecto.numeroLista}`;
  const coverHeading = element("div");
  coverHeading.className = "report-cover-heading";
  const identity = element("p", [projectId, data.proyecto.sede].filter(Boolean).join(" · "));
  coverHeading.append(identity, element("h1", "Informe técnico"));
  cover.append(coverHeading);
  appendFacts(cover, {
    ...data.portada,
    numero: data.proyecto.numeroLista,
    fecha: new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", dateStyle: "long" }).format(new Date()),
  }, [["estudiante", "Estudiante"], ["numero", "Número de lista"], ["fecha", "Fecha de generación"],
    ["urlSistema", "URL del sistema"], ["urlRepositorio", "URL del repositorio"]]);
  const contents = element("ol");
  contents.className = "report-contents";
  cover.append(element("h2", "Contenido"), contents);
  article.append(cover);

  const part = (title) => {
    const section = element("section");
    section.className = "report-section";
    section.id = `informe-seccion-${contents.children.length + 1}`;
    const link = element("a", title);
    link.href = `#${section.id}`;
    const entry = element("li");
    entry.append(link);
    contents.append(entry);
    section.append(element("h2", `${contents.children.length}. ${title}`));
    article.append(section);
    return section;
  };

  const module = (parent, key) => {
    const { title, fields, single, attachment } = reportEditors.find((config) => config.key === key);
    parent.append(element("h3", title));
    if (single) {
      if (data[key] && Object.keys(data[key]).length) appendFacts(parent, data[key], fields);
      else parent.append(element("p", "Sin registros."));
      return;
    }
    if (!data[key].length) parent.append(element("p", "Sin registros."));
    for (const record of data[key]) {
      const entry = element("div");
      if (key === "controles") entry.className = "report-control";
      entry.append(element("h4", [record.codigo, record.nombre].filter(Boolean).join(" · ")));
      appendFacts(entry, record, fields.filter(([field]) => field !== "nombre" && field !== "codigo"));
      if (attachment) appendCapture(entry, record.captura);
      parent.append(entry);
    }
  };

  const planning = part("Planificación y gestión");
  planning.append(element("p", `Avance de tareas: ${planningProgress(data.tareas)}`), element("h3", "Hitos"));
  appendTable(planning, ["Hito", "Descripción", "Inicio", "Término"],
    data.hitos.map((item) => [item.nombre, item.descripcion, item.inicio, item.fecha]));
  planning.append(element("h3", "Cronograma y responsabilidades"));
  const milestones = new Map(data.hitos.map((item) => [item.id, item.nombre]));
  const tasks = new Map(data.tareas.map((item) => [item.id, item.nombre]));
  appendTable(planning, ["Tarea", "Hito", "Responsable y rol", "Fechas", "Dependencia y estado"],
    data.tareas.map((item) => [[item.nombre, item.descripcion].filter(Boolean).join("\n"), milestones.get(item.hitoId),
      `${item.responsable} · ${item.rol}`, `${item.inicio} a ${item.termino}`,
      [tasks.get(item.dependencia), taskStates[item.estado]].filter(Boolean)]));

  const problem = part("Problemática y requerimientos");
  appendFacts(problem, data.problematica, [["contexto", "Contexto"], ["actores", "Actores e impacto"],
    ["procesos", "Procesos afectados"], ["necesidades", "Necesidades"], ["caracteristicas", "Características"],
    ["dependencias", "Dependencias"], ["limitaciones", "Limitaciones"]]);
  appendTable(problem, ["Código", "Nombre", "Categoría", "Descripción"],
    data.requerimientos.map((item) => [item.codigo, item.nombre, item.categoria, item.descripcion]),
    "report-requirements");

  const cloud = part("Alternativas cloud");
  appendComparison(cloud, data.alternativasCloud);
  module(cloud, "seleccionCloud");

  module(part("Controles NIST"), "controles");

  const implementation = part("Implementación");
  module(implementation, "implementacion");
  module(implementation, "bitacora");

  const validation = part("Validación");
  module(validation, "pruebas");
  module(validation, "hallazgos");

  const closure = part("Evaluación final");
  for (const key of ["analisisCIA", "riesgosResiduales", "gobiernoTI", "mejoras"]) module(closure, key);
}

async function generateReport() {
  const button = document.querySelector("#generar-informe");
  const article = document.querySelector("#informe-impresion");
  button.disabled = true;
  try {
    buildReport(project);
    await Promise.allSettled([...article.querySelectorAll("img")].map((image) => image.decode()));
    article.hidden = false;
    window.print();
  } finally {
    article.hidden = true;
    button.disabled = false;
  }
}
