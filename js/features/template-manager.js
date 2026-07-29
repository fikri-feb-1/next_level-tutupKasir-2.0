// Tanggung jawab: menghubungkan Template Manager dengan penyimpanan template dan tampilan aplikasi.
import {
  createTemplate, deleteTemplate, duplicateTemplate, getActiveTemplateId,
  getTemplates, setActiveTemplate, updateTemplate,
} from "../config/templates.js";
import { getOutletConfig } from "../config/config.js";
import { renderKaryawanChecklist } from "../employee/employee.js";
import { showToast } from "./clipboard.js";
import { format } from "../utils/number.js";

function getDialog() {
  return document.getElementById("templateManagerDialog");
}

function getForm() {
  return document.getElementById("templateForm");
}

function parseNumber(value) {
  const normalized = String(value).replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  return Number(normalized) || 0;
}

function getFormData() {
  const form = getForm();
  return {
    name: form.elements.templateName.value.trim(),
    outletName: form.elements.outletName.value.trim(),
    estimatedMonthlySales: parseNumber(form.elements.estimatedMonthlySales.value),
    dailySalesTarget: parseNumber(form.elements.dailySalesTarget.value),
    monthlySalesTarget: parseNumber(form.elements.monthlySalesTarget.value),
    permanentEmployees: form.elements.permanentEmployees.value.split("\n").map((name) => name.trim()).filter(Boolean),
  };
}

// ─── Lock / Unlock ────────────────────────────────────────────────────────────

function setFormLocked(locked) {
  const form = getForm();
  if (!form) return;

  const fields = form.querySelectorAll(
    ".template-form-fields input, .template-form-fields textarea",
  );
  fields.forEach((el) => {
    el.readOnly = locked;
    el.setAttribute("aria-readonly", String(locked));
  });

  const submitBtn = form.querySelector(".template-actions-save");
  const editBtn = form.querySelector(".template-actions-edit");
  if (submitBtn) submitBtn.hidden = locked;
  if (editBtn) editBtn.hidden = !locked;

  form.dataset.locked = locked ? "true" : "false";
}

export function unlockTemplateForm() {
  const form = getForm();
  if (!form) return;
  const templateId = form.elements.templateId?.value;
  const isActive = templateId === getActiveTemplateId();

  const message = isActive
    ? "Edit template yang sedang aktif? Perubahan langsung berlaku saat laporan dibuat."
    : "Edit konfigurasi template ini?";

  if (!confirm(message)) return;
  setFormLocked(false);
  document.getElementById("templateName")?.focus();
}

// ─── Form ─────────────────────────────────────────────────────────────────────

function fillForm(template, isNew = false) {
  const form = getForm();
  const source = template || getOutletConfig();
  form.reset();
  form.elements.templateId.value = isNew ? "" : source.id || "";
  form.elements.templateName.value = isNew ? "" : source.name || "";
  form.elements.outletName.value = source.outletName || "";
  form.elements.estimatedMonthlySales.value = format(source.estimatedMonthlySales || 0);
  form.elements.dailySalesTarget.value = format(source.dailySalesTarget || 0);
  form.elements.monthlySalesTarget.value = format(source.monthlySalesTarget || 0);
  form.elements.permanentEmployees.value = (source.permanentEmployees || []).join("\n");
  document.getElementById("templateFormTitle").textContent = isNew ? "Template Baru" : "Edit Template";

  // Terapkan lock sesuai status template, template baru selalu unlocked
  const shouldLock = !isNew && (template?.isLocked ?? false);
  setFormLocked(shouldLock);
}

// ─── Card ─────────────────────────────────────────────────────────────────────

function createTemplateCard(template) {
  const active = template.id === getActiveTemplateId();
  const card = document.createElement("article");
  card.className = `template-card${active ? " is-active" : ""}`;

  const heading = document.createElement("div");
  heading.className = "template-card-heading";
  const name = document.createElement("h3");
  name.textContent = template.name;
  const badge = document.createElement("span");
  badge.className = "template-status";
  badge.textContent = active ? "Aktif" : "Pilih";
  heading.append(name, badge);

  const outlet = document.createElement("p");
  outlet.className = "template-outlet";
  outlet.textContent = template.outletName || "Nama outlet belum diisi";

  const summary = document.createElement("dl");
  summary.className = "template-summary";
  [
    ["Karyawan", `${template.permanentEmployees.length} orang`],
    ["Target/bulan", format(template.monthlySalesTarget)],
    ["Estimasi/bulan", format(template.estimatedMonthlySales)],
  ].forEach(([label, value]) => {
    const item = document.createElement("div");
    const key = document.createElement("dt");
    const detail = document.createElement("dd");
    key.textContent = label;
    detail.textContent = value;
    item.append(key, detail);
    summary.appendChild(item);
  });

  const actions = document.createElement("div");
  actions.className = "template-card-actions";
  actions.append(
    createActionButton(active ? "Dipakai" : "Pilih", "secondary-btn", () => selectTemplate(template.id)),
    createActionButton("Edit", "secondary-btn", () => editTemplate(template.id)),
    createActionButton("Duplikat", "secondary-btn", () => duplicateTemplateFromManager(template.id)),
    createActionButton("Hapus", "danger-btn", () => removeTemplate(template.id)),
  );
  card.append(heading, outlet, summary, actions);
  return card;
}

function createActionButton(label, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function renderTemplateList() {
  const list = document.getElementById("templateList");
  if (!list) return;
  list.innerHTML = "";
  getTemplates().forEach((template) => list.appendChild(createTemplateCard(template)));
}

export function openTemplateManager() {
  const dialog = getDialog();
  if (!dialog) return;
  renderTemplateList();
  const activeTemplate = getTemplates().find((t) => t.id === getActiveTemplateId());
  fillForm(activeTemplate || getTemplates()[0] || null);
  if (!dialog.open) dialog.showModal();
  document.getElementById("templateName")?.focus();
}

export function closeTemplateManager() {
  getDialog()?.close();
}

export function startNewTemplate() {
  if (!getDialog()?.open) openTemplateManager();
  fillForm(getOutletConfig(), true);
  document.getElementById("templateName")?.focus();
}

export function editTemplate(id) {
  const template = getTemplates().find((item) => item.id === id);
  if (!template) return;
  // Edit dari card selalu buka form dalam mode unlocked + konfirmasi jika aktif
  const isActive = id === getActiveTemplateId();
  if (isActive) {
    if (!confirm("Edit template yang sedang aktif? Perubahan langsung berlaku saat laporan dibuat.")) return;
  }
  fillForm({ ...template, isLocked: false });
  document.getElementById("templateName")?.focus();
}

export function saveTemplate(event) {
  event.preventDefault();
  const form = getForm();
  const templateId = form.elements.templateId.value;
  const data = getFormData();
  if (!data.name || !data.outletName || !data.permanentEmployees.length) {
    showToast("Isi nama template, nama outlet, dan minimal satu karyawan.", "warning");
    return;
  }

  const duplicateName = getTemplates().some(
    (item) => item.name.toLowerCase() === data.name.toLowerCase() && item.id !== templateId,
  );
  if (duplicateName) {
    showToast("Nama template sudah digunakan.", "warning");
    document.getElementById("templateName")?.focus();
    return;
  }

  // Simpan dengan isLocked: true agar form terkunci setelah save
  const savedData = { ...data, isLocked: true };
  const template = templateId ? updateTemplate(templateId, savedData) : createTemplate(savedData);
  if (!template) return;
  setActiveTemplate(template.id);
  renderKaryawanChecklist();
  window.saveDraft?.();
  renderTemplateList();
  fillForm(template);
  showToast(templateId ? "Template diperbarui." : "Template dibuat dan dipilih.");
}

export function selectTemplate(id) {
  if (!setActiveTemplate(id)) return;
  renderKaryawanChecklist();
  window.saveDraft?.();
  renderTemplateList();
  const template = getTemplates().find((item) => item.id === id);
  if (template) fillForm(template);
  showToast("Template aktif diganti.");
}

export function duplicateTemplateFromManager(id) {
  const template = duplicateTemplate(id);
  if (!template) return;
  renderTemplateList();
  // Duplikat selalu dibuka dalam mode edit (unlocked)
  fillForm({ ...template, isLocked: false });
  document.getElementById("templateName")?.focus();
  showToast("Template berhasil diduplikasi. Ubah nama lalu simpan.");
}

export function removeTemplate(id) {
  if (getTemplates().length <= 1) {
    showToast("Minimal satu template harus tersedia.", "warning");
    return;
  }
  if (!confirm("Hapus template ini?")) return;
  if (!deleteTemplate(id)) return;
  renderKaryawanChecklist();
  window.saveDraft?.();
  renderTemplateList();
  const activeTemplate = getTemplates().find((t) => t.id === getActiveTemplateId());
  fillForm(activeTemplate || getTemplates()[0] || null);
  showToast("Template dihapus.");
}

export function formatTemplateNumber(element) {
  const rawValue = element.value.replace(/[^\d,]/g, "");
  const [whole = "", decimal] = rawValue.split(",");
  if (!whole && decimal === undefined) {
    element.value = "";
    return;
  }

  const formattedWhole = new Intl.NumberFormat("id-ID").format(Number(whole) || 0);
  element.value = decimal === undefined ? formattedWhole : `${formattedWhole},${decimal.slice(0, 2)}`;
}

export function initializeTemplateManager() {
  const form = getForm();
  if (!form || form.dataset.initialized) return;
  form.addEventListener("submit", saveTemplate);
  form.dataset.initialized = "true";

  // Expose renderTemplateList ke window agar template-io.js bisa memanggil tanpa circular import
  window.renderTemplateList = renderTemplateList;
}
