import { clearKaryawanBantuan, getKaryawanBantuan, loadKaryawanBantuan, renderKaryawanChecklist } from "./employees.js";
import { tambahPengeluaran, hitungTotal, toggleModeLainLain } from "./expenses.js";

const DRAFT_KEY = "laporanDraft";

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

export function saveDraft() {
  const data = {};
  const pengeluaran = [];

  document.querySelectorAll(".container input, .container textarea, .container select").forEach((element) => {
    if (!element.id) return;
    data[element.id] = element.type === "checkbox" ? element.checked : element.value;
  });

  document.querySelectorAll("#pengeluaranList .pengeluaran-item").forEach((row) => {
    pengeluaran.push({
      jenis: row.querySelector("select").value,
      jumlah: row.querySelector(".jumlah")?.value || "",
      harga: row.querySelector(".harga")?.value || "",
      customNama: row.querySelector(".custom-nama")?.value || "",
      customHarga: row.querySelector(".custom-harga")?.value || "",
    });
  });

  data.pengeluaran = pengeluaran;
  data.karyawanBantuan = getKaryawanBantuan();
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
}

export function loadDraft() {
  const draft = localStorage.getItem(DRAFT_KEY);
  if (!draft) return;

  const data = JSON.parse(draft);
  const list = document.getElementById("pengeluaranList");
  loadKaryawanBantuan(Array.isArray(data.karyawanBantuan) ? data.karyawanBantuan : []);

  if (Array.isArray(data.pengeluaran)) {
    list.innerHTML = "";
    data.pengeluaran.forEach((item) => {
      tambahPengeluaran(false);
      const row = document.querySelector("#pengeluaranList .pengeluaran-item:last-child");
      const select = row.querySelector("select");

      select.value = item.jenis;
      toggleModeLainLain(select, false);
      row.querySelector(".jumlah").value = item.jumlah;
      row.querySelector(".harga").value = item.harga;
      row.querySelector(".custom-nama").value = item.customNama;
      row.querySelector(".custom-harga").value = item.customHarga;
    });
    
    // Remove empty state if pengeluaran exist
    const emptyState = list.querySelector(".pengeluaran-empty");
    if (emptyState && data.pengeluaran.length > 0) {
      emptyState.remove();
    }
  } else if (!document.querySelectorAll("#pengeluaranList .pengeluaran-item").length) {
    tambahPengeluaran(false);
  }

  Object.entries(data).forEach(([id, value]) => {
    if (id === "pengeluaran" || id === "karyawanBantuan") return;
    const element = document.getElementById(id);
    if (!element) return;
    element.type === "checkbox" ? (element.checked = value) : (element.value = value);
  });
}

export function resetForm() {
  const list = document.getElementById("pengeluaranList");
  const total = document.getElementById("totalPengeluaran");
  const result = document.getElementById("result");

  if (result) result.value = "";
  document.querySelectorAll(".container input, .container textarea, .container select").forEach((element) => {
    if (!element.id) return;
    if (element.type === "checkbox") element.checked = true;
    else if (element.tagName === "TEXTAREA") element.value = "";
    else if (element.tagName === "SELECT") element.value = element.options[0]?.value || "";
    else element.value = "";
  });

  if (list) list.innerHTML = "";
  if (total) total.innerText = "0";
  renderKaryawanChecklist();
  clearKaryawanBantuan();
  if (list) tambahPengeluaran(false);
  hitungTotal();
}

export function newDraft() {
  if (!confirm("Hapus seluruh draft dan mulai laporan baru?")) return;
  clearDraft();
  resetForm();
}
