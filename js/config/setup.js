// Tanggung jawab: mengelola tampilan, penguncian, dan penyimpanan form konfigurasi outlet.
import { DEFAULT_OUTLET_CONFIG, getOutletConfig, resetOutletConfig, saveOutletConfig } from "./config.js";
import { format } from "../utils/format.js";
import { showToast } from "../features/clipboard.js";
import { renderKaryawanChecklist } from "../employee/employee.js";

function getSettingsForm() {
  return document.getElementById("outletSettingsForm");
}

function setSettingsEditable(isEditable) {
  const form = getSettingsForm();
  if (!form) return;

  form.querySelectorAll("input, textarea").forEach((element) => {
    element.readOnly = !isEditable;
    element.setAttribute("aria-readonly", String(!isEditable));
  });
  const unlockContainer = document.getElementById("unlockSettingsContainer");
  const editActions = document.getElementById("settingsEditActions");
  if (unlockContainer) unlockContainer.hidden = isEditable;
  if (editActions) editActions.hidden = !isEditable;
}

function fillSettingsForm(config) {
  const form = getSettingsForm();
  if (!form) return;

  form.elements.outletName.value = config.outletName;
  form.elements.estimatedMonthlySales.value = format(config.estimatedMonthlySales);
  form.elements.dailySalesTarget.value = format(config.dailySalesTarget);
  form.elements.monthlySalesTarget.value = format(config.monthlySalesTarget);
  form.elements.permanentEmployees.value = config.permanentEmployees.join("\n");
}

function getConfigNumberValue(id) {
  const value = document.getElementById(id)?.value || "";
  const normalized = value.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  return Number(normalized) || 0;
}

export function openOutletSettings() {
  const dialog = document.getElementById("outletSettingsDialog");
  if (!dialog) return;
  const config = getOutletConfig();
  fillSettingsForm(config);
  setSettingsEditable(!config.isLocked);
  dialog.showModal();
}

export function closeOutletSettings() {
  document.getElementById("outletSettingsDialog")?.close();
}

export function unlockOutletSettings() {
  if (!confirm("Buka pengaturan dan izinkan perubahan konfigurasi outlet?")) return;
  setSettingsEditable(true);
}

export function saveOutletSettings(event) {
  event.preventDefault();
  const form = getSettingsForm();
  if (!form) return;

  const employees = form.elements.permanentEmployees.value.split("\n").map((employee) => employee.trim()).filter(Boolean);
  if (!employees.length) {
    showToast("Masukkan minimal satu nama karyawan.");
    return;
  }

  const activeEmployees = [...document.querySelectorAll("#karyawanContainer input:checked")].map((input) => input.value);
  saveOutletConfig({
    outletName: form.elements.outletName.value,
    estimatedMonthlySales: getConfigNumberValue("configEstimatedMonthlySales"),
    dailySalesTarget: getConfigNumberValue("configDailySalesTarget"),
    monthlySalesTarget: getConfigNumberValue("configMonthlySalesTarget"),
    permanentEmployees: employees,
  });
  renderKaryawanChecklist(activeEmployees);
  closeOutletSettings();
  showToast("Konfigurasi outlet disimpan.");
}

export function restoreDefaultOutletSettings() {
  resetOutletConfig();
  fillSettingsForm(DEFAULT_OUTLET_CONFIG);
  renderKaryawanChecklist();
  setSettingsEditable(true);
  showToast("Konfigurasi dikembalikan ke nilai awal.");
}

export function formatOutletConfigNumber(element) {
  const rawValue = element.value.replace(/[^\d,]/g, "");
  const [whole = "", decimal] = rawValue.split(",");
  if (!whole && decimal === undefined) {
    element.value = "";
    return;
  }

  const formattedWhole = new Intl.NumberFormat("id-ID").format(Number(whole) || 0);
  element.value = decimal === undefined ? formattedWhole : `${formattedWhole},${decimal.slice(0, 2)}`;
}
