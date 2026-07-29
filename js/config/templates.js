// Tanggung jawab: menyimpan dan mengelola template outlet secara lokal tanpa bergantung pada UI.
import { loadLocalJson, saveLocalJson } from "../storage/localStorage.js";

const TEMPLATES_KEY = "outletTemplates";
const ACTIVE_TEMPLATE_KEY = "activeOutletTemplateId";

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `template-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toNonNegativeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function normalizeEmployees(employees = []) {
  if (!Array.isArray(employees)) return [];
  return [...new Set(employees.map((employee) => String(employee).trim()).filter(Boolean))];
}

function normalizeTemplate(template = {}, fallbackName = "Template Outlet") {
  return {
    id: String(template.id || createId()),
    name: String(template.name || fallbackName).trim() || fallbackName,
    outletName: String(template.outletName || "").trim(),
    estimatedMonthlySales: toNonNegativeNumber(template.estimatedMonthlySales),
    dailySalesTarget: toNonNegativeNumber(template.dailySalesTarget),
    monthlySalesTarget: toNonNegativeNumber(template.monthlySalesTarget),
    permanentEmployees: normalizeEmployees(template.permanentEmployees),
    isLocked: typeof template.isLocked === "boolean" ? template.isLocked : false,
  };
}

function saveTemplates(templates) {
  saveLocalJson(TEMPLATES_KEY, templates);
}

export function getTemplates() {
  const storedTemplates = loadLocalJson(TEMPLATES_KEY, []);
  if (!Array.isArray(storedTemplates)) return [];
  return storedTemplates.map((template) => normalizeTemplate(template));
}

export function getActiveTemplateId() {
  return localStorage.getItem(ACTIVE_TEMPLATE_KEY) || "";
}

export function getActiveTemplate() {
  const activeTemplateId = getActiveTemplateId();
  return getTemplates().find((template) => template.id === activeTemplateId) || null;
}

export function createTemplate(template) {
  const normalizedTemplate = normalizeTemplate(template, "Template Baru");
  const templates = getTemplates();
  templates.push(normalizedTemplate);
  saveTemplates(templates);
  return normalizedTemplate;
}

export function updateTemplate(id, changes) {
  const templates = getTemplates();
  const index = templates.findIndex((template) => template.id === id);
  if (index === -1) return null;

  const updatedTemplate = normalizeTemplate({ ...templates[index], ...changes, id }, templates[index].name);
  templates[index] = updatedTemplate;
  saveTemplates(templates);
  return updatedTemplate;
}

export function deleteTemplate(id) {
  const templates = getTemplates();
  const remainingTemplates = templates.filter((template) => template.id !== id);
  if (remainingTemplates.length === templates.length) return false;

  saveTemplates(remainingTemplates);
  if (getActiveTemplateId() === id) {
    localStorage.setItem(ACTIVE_TEMPLATE_KEY, remainingTemplates[0]?.id || "");
  }
  return true;
}

export function duplicateTemplate(id) {
  const sourceTemplate = getTemplates().find((template) => template.id === id);
  if (!sourceTemplate) return null;

  return createTemplate({
    ...sourceTemplate,
    id: createId(),
    name: `${sourceTemplate.name} (Salinan)`,
  });
}

export function setActiveTemplate(id) {
  if (!getTemplates().some((template) => template.id === id)) return false;
  localStorage.setItem(ACTIVE_TEMPLATE_KEY, id);
  return true;
}

// Dipanggil saat integrasi untuk membawa konfigurasi outlet lama ke template pertama.
export function initializeTemplatesFromLegacy(legacyConfig) {
  const templates = getTemplates();
  if (templates.length) return templates;

  const template = createTemplate({
    name: "Template Utama",
    outletName: legacyConfig.outletName,
    estimatedMonthlySales: legacyConfig.estimatedMonthlySales,
    dailySalesTarget: legacyConfig.dailySalesTarget,
    monthlySalesTarget: legacyConfig.monthlySalesTarget,
    permanentEmployees: legacyConfig.permanentEmployees,
  });
  setActiveTemplate(template.id);
  return [template];
}
