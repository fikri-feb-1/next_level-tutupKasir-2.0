// Tanggung jawab: merender karyawan tetap dari konfigurasi dan menggabungkannya dengan karyawan bantuan yang aktif.
import { getOutletConfig } from "../config/config.js";
import { getActiveKaryawanBantuan } from "./bantuan.js";

export function renderKaryawanChecklist(selectedEmployees) {
  const container = document.getElementById("karyawanContainer");
  if (!container) return;

  const employees = getOutletConfig().permanentEmployees;
  const selected = selectedEmployees ? new Set(selectedEmployees) : null;
  container.innerHTML = employees.map(
    (nama, index) => `
      <div class="karyawan-item">
        <input type="checkbox" id="karyawan_${index}" value="${nama}" ${!selected || selected.has(nama) ? "checked" : ""}>
        <label for="karyawan_${index}">${nama}</label>
      </div>
    `,
  ).join("");
}

export function getActiveKaryawan() {
  const activeEmployees = [];
  getOutletConfig().permanentEmployees.forEach((_, index) => {
    const checkbox = document.getElementById(`karyawan_${index}`);
    if (checkbox?.checked) activeEmployees.push(checkbox.value);
  });

  getActiveKaryawanBantuan().forEach((name) => {
    if (!activeEmployees.includes(name)) activeEmployees.push(name);
  });
  return activeEmployees;
}
