"use strict";

const main = document.querySelector("main");
const sections = [...main.querySelectorAll("section")];
const links = [...document.querySelectorAll("nav a")];
const statusMessage = document.querySelector("#estado-datos");

function showSection(moveFocus = false) {
  const activeSection = sections.find((section) => `#${section.id}` === location.hash)
    ?? sections[0];

  for (const section of sections) {
    section.hidden = section !== activeSection;
  }

  for (const link of links) {
    if (link.hash === `#${activeSection.id}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  document.title = `${activeSection.querySelector("h1").textContent} · TI3062-04`;
  if (moveFocus) main.focus();
}

function countByStatus(records, status) {
  return records.filter((record) => record.estado === status).length;
}

function renderDashboard({ tareas, controles, pruebas, riesgosResiduales }, completed, progress) {
  const metrics = {
    avance: progress,
    pendientes: countByStatus(tareas, "pendiente"),
    "en-curso": countByStatus(tareas, "en curso"),
    completadas: completed,
    implementados: countByStatus(controles, "implementado"),
    aprobadas: countByStatus(pruebas, "aprobada"),
    fallidas: countByStatus(pruebas, "fallida"),
    riesgos: riesgosResiduales.length,
  };

  for (const [id, value] of Object.entries(metrics)) {
    document.getElementById(id).textContent = value;
  }

  statusMessage.textContent = tareas.length
    ? "Avance calculado a partir de las tareas completadas."
    : "Todavía no hay tareas registradas.";
}

showSection();
window.addEventListener("hashchange", () => {
  if (location.hash !== "#contenido") showSection(true);
});

const storageKey = "ti3062-04:proyecto";
const milestoneForm = document.querySelector("#form-hito");
const taskForm = document.querySelector("#form-tarea");
const problemForm = document.querySelector("#form-problema");
const caseCharacteristics = choiceControl("Características clave", [
  "Registro y consulta de activos", "Datos relacionados", "Control de acceso",
  "Segmentación de red", "Auditoría de operaciones", "Respaldo y restauración",
  "Seguimiento del proyecto", "Generación de informes",
], { multiple: true });
const characteristicsHint = element("p", "Selecciona entre 3 y 5 características. Usa Otro para agregar opciones propias.");
characteristicsHint.className = "field-hint";
caseCharacteristics.root.append(characteristicsHint);
document.querySelector("#opciones-caracteristicas").append(caseCharacteristics.root);
const requirementForm = document.querySelector("#form-requisito");
const dependencyField = taskForm.elements.namedItem("dependencia");
const milestoneField = taskForm.elements.namedItem("hitoId");
const importInput = document.querySelector("#importar");
const exportButton = document.querySelector("#exportar");
const feedback = document.querySelector("#mensaje-proyecto");
const planFeedback = document.querySelector("#mensaje-plan");
const problemFeedback = document.querySelector("#mensaje-problema");
const taskStates = { pendiente: "Pendiente", "en curso": "En curso", completada: "Completada" };
const roles = ["Administración", "Desarrollo", "Auditoría"];
const problemFields = ["contexto", "actores", "procesos", "necesidades", "dependencias", "limitaciones"];
const qualityCategories = ["Seguridad", "Disponibilidad", "Rendimiento"];
const requirementCategories = ["Funcional", ...qualityCategories, "Otro no funcional"];
let project;
const editors = createReportEditors();
document.querySelector("#generar-informe").addEventListener("click", generateReport);

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const hasText = (value) => typeof value === "string" && value.trim().length > 0;

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function validateProject(data) {
  const objects = ["proyecto", "problematica", "analisisCIA", "gobiernoTI"];
  const lists = ["hitos", "tareas", "requerimientos", "alternativasCloud", "controles",
    "bitacora", "pruebas", "hallazgos", "riesgosResiduales", "mejoras"];

  if (!isRecord(data) || !objects.every((key) => isRecord(data[key]))
      || !lists.every((key) => Array.isArray(data[key]) && data[key].every(isRecord))
      || data.proyecto.numeroLista !== "04" || data.proyecto.asignatura !== "TI3062") {
    throw new Error("El archivo debe contener un proyecto completo de TI3062-04.");
  }

  for (const key of ["hitos", "tareas", "requerimientos"]) {
    const ids = data[key].map((record) => record.id);
    if (!ids.every(hasText) || new Set(ids).size !== ids.length
        || !data[key].every((record) => hasText(record.nombre))) {
      throw new Error("Cada hito, tarea y requerimiento requiere un nombre y un identificador único por lista.");
    }
  }

  for (const milestone of data.hitos) {
    const legacy = !Object.hasOwn(milestone, "inicio") && !Object.hasOwn(milestone, "descripcion");
    if (!isDate(milestone.fecha) || (!legacy && (!hasText(milestone.descripcion)
        || !isDate(milestone.inicio) || milestone.fecha < milestone.inicio))) {
      throw new Error("Revisa la descripción y las fechas de inicio y término de los hitos.");
    }
  }

  const milestoneIds = new Set(data.hitos.map((milestone) => milestone.id));
  const tasksById = new Map(data.tareas.map((task) => [task.id, task]));
  for (const task of data.tareas) {
    const legacy = !Object.hasOwn(task, "hitoId") && !Object.hasOwn(task, "descripcion");
    if (!legacy && (!hasText(task.descripcion) || !milestoneIds.has(task.hitoId))) {
      throw new Error("Cada tarea nueva o editada requiere una descripción y un hito existente.");
    }
    if (!hasText(task.responsable) || !roles.includes(task.rol)
        || typeof task.estado !== "string" || !Object.hasOwn(taskStates, task.estado)
        || !isDate(task.inicio) || !isDate(task.termino) || task.termino < task.inicio) {
      throw new Error("Revisa el responsable, el rol, el estado y las fechas de las tareas.");
    }

    let dependency = task.dependencia;
    const visited = new Set([task.id]);
    while (dependency !== "") {
      if (!tasksById.has(dependency) || visited.has(dependency)) {
        throw new Error("La dependencia debe apuntar a otra tarea existente y no formar un ciclo.");
      }
      visited.add(dependency);
      dependency = tasksById.get(dependency).dependencia;
    }
  }

  const problem = data.problematica;
  if (Object.keys(problem).length && (!problemFields.every((field) => hasText(problem[field]))
      || !Array.isArray(problem.caracteristicas) || !problem.caracteristicas.every(hasText)
      || problem.caracteristicas.length < 3 || problem.caracteristicas.length > 5)) {
    throw new Error("Completa los campos de la problemática y registra entre 3 y 5 características clave.");
  }

  const codes = new Set();
  for (const requirement of data.requerimientos) {
    const { codigo, categoria, descripcion } = requirement;
    if (typeof codigo !== "string" || !/^RN?F-[0-9]{2}$/.test(codigo)
        || !requirementCategories.includes(categoria) || !hasText(descripcion)
        || (categoria === "Funcional") !== codigo.startsWith("RF-")) {
      throw new Error("Cada requerimiento necesita una descripción y un código RF o RNF acorde a su categoría.");
    }
    if (codes.has(codigo)) throw new Error(`El código ${codigo} ya está registrado.`);
    codes.add(codigo);
  }
  validateReportData(data);
  return data;
}

function refreshDependencies() {
  const previous = dependencyField.value;
  const candidates = project.tareas.filter((task) => task.id !== taskForm.dataset.editing);
  dependencyField.replaceChildren(new Option("Sin dependencia", ""),
    ...candidates.map((task) => new Option(task.nombre, task.id)));
  if (candidates.some((task) => task.id === previous)) dependencyField.value = previous;
}

function refreshMilestones() {
  const previous = milestoneField.value;
  milestoneField.replaceChildren(new Option("Selecciona un hito", ""),
    ...project.hitos.map((milestone) => new Option(milestone.nombre, milestone.id)));
  if (project.hitos.some((milestone) => milestone.id === previous)) milestoneField.value = previous;
}

function recordActions(form, key, record, messageArea = planFeedback, onEdit) {
  const group = document.createElement("span");
  group.className = "record-actions";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.textContent = "Editar";
  edit.setAttribute("aria-label", `Editar ${record.nombre}`);
  edit.addEventListener("click", () => {
    form.dataset.editing = record.id;
    if (form === taskForm) refreshDependencies();
    for (const field of new FormData(form).keys()) {
      const input = form.elements.namedItem(field);
      if (input.type !== "file" && input.type !== "checkbox") input.value = record[field] ?? "";
    }
    onEdit?.();
    form.querySelector('[type="reset"]').hidden = false;
    form.elements.namedItem("nombre")?.focus();
  });
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Eliminar";
  remove.setAttribute("aria-label", `Eliminar ${record.nombre}`);
  remove.addEventListener("click", () => {
    if (key === "tareas" && project.tareas.some((task) => task.dependencia === record.id)) {
      planFeedback.textContent = "Cambia primero las dependencias de las tareas que usan este registro.";
      return;
    }
    if (key === "hitos" && project.tareas.some((task) => task.hitoId === record.id)) {
      planFeedback.textContent = "Reasigna primero las tareas vinculadas a este hito.";
      return;
    }
    if (!window.confirm(`¿Eliminar «${record.nombre}»?`)) return;
    if (saveProject({ ...project, [key]: project[key].filter((item) => item.id !== record.id) },
      "Registro eliminado.", messageArea) && form.dataset.editing === record.id) form.reset();
  });
  group.append(edit, remove);
  return group;
}

function renderPlan(progress) {
  document.querySelector("#total-hitos").textContent = project.hitos.length;
  document.querySelector("#total-tareas").textContent = project.tareas.length;
  document.querySelector("#avance-plan").textContent = progress;
  const milestoneList = document.querySelector("#lista-hitos");
  milestoneList.replaceChildren();
  for (const milestone of project.hitos) {
    const item = document.createElement("li");
    const dates = milestone.inicio ? `${milestone.inicio} a ${milestone.fecha}` : milestone.fecha;
    item.append(`${milestone.nombre} · ${dates}`, recordActions(milestoneForm, "hitos", milestone));
    if (milestone.descripcion) {
      const description = document.createElement("p");
      description.textContent = milestone.descripcion;
      item.append(description);
    }
    milestoneList.append(item);
  }

  const taskList = document.querySelector("#lista-tareas");
  taskList.replaceChildren();
  if (!project.tareas.length) {
    const cell = taskList.insertRow().insertCell();
    cell.colSpan = 10;
    cell.textContent = "Todavía no hay tareas registradas.";
  }

  const taskNames = new Map(project.tareas.map((task) => [task.id, task.nombre]));
  const milestoneNames = new Map(project.hitos.map((milestone) => [milestone.id, milestone.nombre]));
  const orderedTasks = [...project.tareas].sort((first, second) =>
    first.inicio.localeCompare(second.inicio) || first.termino.localeCompare(second.termino)
    || first.nombre.localeCompare(second.nombre, "es"));
  for (const task of orderedTasks) {
    const row = taskList.insertRow();
    const values = [task.nombre, task.descripcion ?? "—", milestoneNames.get(task.hitoId) ?? "Sin hito",
      task.responsable, task.rol, task.inicio, task.termino,
      taskNames.get(task.dependencia) ?? "Sin dependencia", taskStates[task.estado]];
    for (const value of values) row.insertCell().textContent = value;
    row.insertCell().append(recordActions(taskForm, "tareas", task));
  }
  refreshDependencies();
  refreshMilestones();
}

function renderProblem() {
  const requirements = project.requerimientos;
  const functional = requirements.filter((item) => item.categoria === "Funcional").length;
  const missing = qualityCategories.filter((category) => !requirements.some((item) => item.categoria === category));
  document.querySelector("#resumen-requisitos").textContent =
    `${functional} RF y ${requirements.length - functional} RNF (mínimo 4 de cada tipo).`
    + (missing.length ? ` Categorías RNF pendientes: ${missing.join(", ")}.` : "");

  const rows = document.querySelector("#lista-requisitos");
  rows.replaceChildren();
  if (!requirements.length) {
    const cell = rows.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = "Todavía no hay requerimientos registrados.";
  }
  const ordered = [...requirements].sort((first, second) => first.codigo.localeCompare(second.codigo));
  for (const requirement of ordered) {
    const row = rows.insertRow();
    for (const field of ["codigo", "nombre", "categoria", "descripcion"]) {
      row.insertCell().textContent = requirement[field];
    }
    row.insertCell().append(recordActions(requirementForm, "requerimientos", requirement, problemFeedback));
  }
}

function loadProblemForm() {
  for (const field of problemFields) {
    problemForm.elements.namedItem(field).value = project.problematica[field] ?? "";
  }
  caseCharacteristics.set(project.problematica.caracteristicas ?? []);
}

function planningProgress(tasks, completed = countByStatus(tasks, "completada")) {
  return `${tasks.length ? Math.round(completed * 100 / tasks.length) : 0}%`;
}

function renderProject(resetForms = false) {
  const completed = countByStatus(project.tareas, "completada");
  const progress = planningProgress(project.tareas, completed);
  renderDashboard(project, completed, progress);
  renderPlan(progress);
  renderProblem();
  renderReportEditors(editors, resetForms);
  document.querySelector("#editor-plan").hidden = false;
  document.querySelector("#editor-problema").hidden = false;
  exportButton.disabled = false;
}

function saveProject(next, message, feedback = planFeedback, resetForms = false) {
  try {
    validateProject(next);
  } catch (error) {
    feedback.textContent = error.message;
    return false;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    feedback.textContent = "El navegador no pudo guardar los cambios. Los datos anteriores siguen cargados.";
    return false;
  }
  project = next;
  renderProject(resetForms);
  feedback.textContent = message;
  return true;
}

for (const [form, key, messageArea] of [
  [milestoneForm, "hitos", planFeedback],
  [taskForm, "tareas", planFeedback],
  [requirementForm, "requerimientos", problemFeedback],
]) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const editing = form.dataset.editing;
    const fields = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(fields)) fields[key] = fields[key].trim();
    const previous = project[key].find((item) => item.id === editing);
    const record = { ...previous, ...fields, id: editing ?? crypto.randomUUID() };
    const records = editing
      ? project[key].map((item) => item.id === editing ? record : item)
      : [...project[key], record];
    if (saveProject({ ...project, [key]: records }, "Registro guardado en este navegador.", messageArea)) form.reset();
  });
  form.addEventListener("reset", () => {
    delete form.dataset.editing;
    form.querySelector('[type="reset"]').hidden = true;
    if (form === taskForm) refreshDependencies();
  });
}

problemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(problemForm));
  for (const field of problemFields) fields[field] = fields[field].trim();
  fields.caracteristicas = caseCharacteristics.get();
  if (saveProject({ ...project, problematica: { ...project.problematica, ...fields } },
    "Problemática guardada en este navegador.", problemFeedback)) loadProblemForm();
});

exportButton.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(project, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "proyecto-04.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

importInput.addEventListener("change", async () => {
  const [file] = importInput.files;
  if (!file) return;
  importInput.disabled = true;
  try {
    let imported;
    try {
      imported = JSON.parse(await file.text());
    } catch {
      throw new Error("El archivo seleccionado no contiene JSON válido.");
    }
    validateProject(imported);
    for (const record of [...imported.bitacora, ...imported.pruebas]) {
      if (record.captura) await decodeCapture(record.captura);
    }
    if (project && !window.confirm("¿Reemplazar los datos actuales por los del archivo?")) {
      feedback.textContent = "Importación cancelada.";
      return;
    }
    if (saveProject(imported, "Proyecto importado y guardado en este navegador.", feedback, true)) {
      milestoneForm.reset();
      taskForm.reset();
      requirementForm.reset();
      loadProblemForm();
      planFeedback.textContent = "";
      problemFeedback.textContent = "";
    }
  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    importInput.value = "";
    importInput.disabled = false;
  }
});

async function loadProject() {
  try {
    let saved;
    try {
      saved = localStorage.getItem(storageKey);
    } catch {
      feedback.textContent = "El navegador no permite acceder al almacenamiento local.";
    }

    if (saved !== null && saved !== undefined) {
      project = validateProject(JSON.parse(saved));
    } else {
      const response = await fetch("data/proyecto-04.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      project = validateProject(await response.json());
    }
    renderProject(true);
    loadProblemForm();
  } catch {
    statusMessage.textContent = location.protocol === "file:"
      ? "Abre el sistema desde un servidor HTTP local para cargar los indicadores."
      : "No se pudieron cargar los datos. Puedes recuperar el proyecto importando un JSON válido en Datos del proyecto.";
    planFeedback.textContent = statusMessage.textContent;
    problemFeedback.textContent = statusMessage.textContent;
  } finally {
    importInput.disabled = false;
  }
}

loadProject();
