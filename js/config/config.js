// Tanggung jawab: menyimpan, memuat, dan menormalkan konfigurasi outlet di Local Storage.
import { hasLocalValue, loadLocalJson, removeLocalValue, saveLocalJson } from "../storage/localStorage.js";
import {
  getActiveTemplate, initializeTemplatesFromLegacy, updateTemplate,
} from "./templates.js";

const OUTLET_CONFIG_KEY = "outletConfiguration";

export const DEFAULT_OUTLET_CONFIG = Object.freeze({
  outletName: "Geprekin S Parman,Ngawi",
  estimatedMonthlySales: 144648157.5,
  dailySalesTarget: 3862142,
  monthlySalesTarget: 142178820.5,
  permanentEmployees: ["Esa", "Fikri", "Gata", "Iqbal", "Aldi", "Rizky"],
});

function toNonNegativeNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function normalizeEmployees(employees) {
  if (!Array.isArray(employees)) return [...DEFAULT_OUTLET_CONFIG.permanentEmployees];
  const uniqueEmployees = [...new Set(employees.map((employee) => String(employee).trim()).filter(Boolean))];
  return uniqueEmployees.length ? uniqueEmployees : [...DEFAULT_OUTLET_CONFIG.permanentEmployees];
}

function normalizeConfig(config = {}, isStoredConfig = false) {
  return {
    // reportName and employees are retained only as a migration path from the previous configuration shape.
    outletName: String(config.outletName || config.reportName || DEFAULT_OUTLET_CONFIG.outletName).trim(),
    estimatedMonthlySales: toNonNegativeNumber(config.estimatedMonthlySales, DEFAULT_OUTLET_CONFIG.estimatedMonthlySales),
    dailySalesTarget: toNonNegativeNumber(config.dailySalesTarget, DEFAULT_OUTLET_CONFIG.dailySalesTarget),
    monthlySalesTarget: toNonNegativeNumber(config.monthlySalesTarget, DEFAULT_OUTLET_CONFIG.monthlySalesTarget),
    permanentEmployees: normalizeEmployees(config.permanentEmployees || config.employees),
    isLocked: typeof config.isLocked === "boolean" ? config.isLocked : isStoredConfig,
  };
}

function getLegacyOutletConfig() {
  return normalizeConfig(loadLocalJson(OUTLET_CONFIG_KEY, {}), hasLocalValue(OUTLET_CONFIG_KEY));
}

function getTemplateConfig(template, legacyConfig) {
  return normalizeConfig({
    ...template,
    // Penguncian lama dipertahankan sampai sistem lock template tersedia.
    isLocked: legacyConfig.isLocked,
  }, legacyConfig.isLocked);
}

export function initializeOutletTemplates() {
  return initializeTemplatesFromLegacy(getLegacyOutletConfig());
}

export function getOutletConfig() {
  const legacyConfig = getLegacyOutletConfig();
  const template = getActiveTemplate() || initializeOutletTemplates()[0];
  return template ? getTemplateConfig(template, legacyConfig) : legacyConfig;
}

export function saveOutletConfig(config) {
  const normalizedConfig = normalizeConfig({ ...config, isLocked: true }, true);
  const template = getActiveTemplate() || initializeOutletTemplates()[0];
  if (template) {
    updateTemplate(template.id, normalizedConfig);
  }

  // Tetap simpan bentuk lama agar pengguna lama dan status lock tidak kehilangan data.
  saveLocalJson(OUTLET_CONFIG_KEY, normalizedConfig);
  return normalizedConfig;
}

export function resetOutletConfig() {
  const template = getActiveTemplate() || initializeOutletTemplates()[0];
  if (template) {
    updateTemplate(template.id, DEFAULT_OUTLET_CONFIG);
  }
  removeLocalValue(OUTLET_CONFIG_KEY);
  return getOutletConfig();
}
