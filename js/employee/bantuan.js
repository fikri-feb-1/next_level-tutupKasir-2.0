// Tanggung jawab: mengelola karyawan bantuan yang hanya menjadi bagian dari draft laporan harian.
import { getOutletConfig } from "../config/config.js";

function createBantuanItem(name, isActive = true) {
  const item = document.createElement("div");
  item.className = "karyawan-item karyawan-bantuan-item";
  item.innerHTML = `
    <label>
      <input type="checkbox" value="${name}" ${isActive ? "checked" : ""}>
      <span>${name}</span>
    </label>
    <button type="button" class="delete-bantuan" onclick="hapusKaryawanBantuan(this)" aria-label="Hapus ${name}" title="Hapus ${name}">×</button>
  `;
  return item;
}

export function getKaryawanBantuan() {
  return [...document.querySelectorAll("#karyawanBantuanList .karyawan-bantuan-item input")].map((input) => ({
    name: input.value,
    active: input.checked,
  }));
}

export function getActiveKaryawanBantuan() {
  return [...document.querySelectorAll("#karyawanBantuanList input:checked")].map((input) => input.value);
}

export function loadKaryawanBantuan(employees = []) {
  const container = document.getElementById("karyawanBantuanList");
  if (!container) return;

  container.innerHTML = "";
  employees.forEach(({ name, active = true }) => {
    const trimmedName = String(name).trim();
    if (trimmedName) container.appendChild(createBantuanItem(trimmedName, active));
  });
}

export function addKaryawanBantuan() {
  const input = document.getElementById("karyawanBantuanName");
  const name = input?.value.trim();
  if (!name) return;

  const permanentEmployees = getOutletConfig().permanentEmployees;
  const existingEmployees = getKaryawanBantuan().map((employee) => employee.name.toLowerCase());
  if (permanentEmployees.some((employee) => employee.toLowerCase() === name.toLowerCase()) || existingEmployees.includes(name.toLowerCase())) {
    input.value = "";
    return;
  }

  document.getElementById("karyawanBantuanList")?.appendChild(createBantuanItem(name));
  input.value = "";
  window.saveDraft?.();
}

export function hapusKaryawanBantuan(button) {
  button.closest(".karyawan-bantuan-item")?.remove();
  window.saveDraft?.();
}

export function clearKaryawanBantuan() {
  loadKaryawanBantuan();
  const input = document.getElementById("karyawanBantuanName");
  if (input) input.value = "";
}
