// Tanggung jawab: menjalankan inisialisasi aplikasi tanpa mengubah alur fitur laporan yang ada.
import { injectToastStyles } from "./features/clipboard.js";
import { loadDraft } from "./features/draft.js";
import { renderKaryawanChecklist } from "./employee/employee.js";
import { hitungTotal, tambahPengeluaran } from "./features/expenses.js";
import { initializeOutletTemplates, getOutletConfig } from "./config/config.js";
import { initializeTemplateManager } from "./features/template-manager.js";

export function initializeApp() {
  initializeOutletTemplates();
  initializeTemplateManager();
  renderKaryawanChecklist();
  if (!document.querySelectorAll("#pengeluaranList .pengeluaran-item").length) {
    tambahPengeluaran(false);
  }
  loadDraft();
  hitungTotal();
  injectToastStyles();
  
  // Update header outlet name
  const outletConfig = getOutletConfig();
  const headerOutletName = document.getElementById("headerOutletName");
  if (headerOutletName && outletConfig?.outletName) {
    headerOutletName.textContent = outletConfig.outletName;
  }
}
