import { copyText, showToast } from "./js/features/clipboard.js";
import { clearDraft, newDraft, resetForm, saveDraft } from "./js/features/draft.js";
import {
  addKaryawanBantuan, getActiveKaryawan, hapusKaryawanBantuan,
  renderKaryawanChecklist,
} from "./js/features/employees.js";
import { getPengeluaranText, hapusPengeluaran, hitungTotal, tambahPengeluaran, toggleModeLainLain } from "./js/features/expenses.js";
import { generate } from "./js/features/report.js";
import {
  closeOutletSettings, formatOutletConfigNumber, openOutletSettings,
  restoreDefaultOutletSettings, saveOutletSettings, unlockOutletSettings,
} from "./js/features/outlet-settings.js";
import { formatNumberInput, formatRupiahInput, getNumberValue, getValue } from "./js/utils/number.js";
import { initializeApp } from "./js/app.js";
import {
  closeTemplateManager, duplicateTemplateFromManager, editTemplate, formatTemplateNumber,
  openTemplateManager, removeTemplate, saveTemplate, selectTemplate, startNewTemplate,
  unlockTemplateForm,
} from "./js/features/template-manager.js";
import { exportTemplates, importTemplates } from "./js/features/template-io.js";

Object.assign(window, {
  copyText, clearDraft, formatNumberInput, formatRupiahInput, generate,
  addKaryawanBantuan, getActiveKaryawan, getNumberValue, getPengeluaranText, getValue,
  hapusKaryawanBantuan, hapusPengeluaran, hitungTotal, newDraft, resetForm, renderKaryawanChecklist,
  saveDraft, showToast, tambahPengeluaran, toggleModeLainLain,
  closeOutletSettings, formatOutletConfigNumber, openOutletSettings,
  restoreDefaultOutletSettings, saveOutletSettings, unlockOutletSettings,
  closeTemplateManager, duplicateTemplateFromManager, editTemplate, formatTemplateNumber,
  openTemplateManager, removeTemplate, saveTemplate, selectTemplate, startNewTemplate,
  unlockTemplateForm, exportTemplates, importTemplates,
});

document.addEventListener("input", saveDraft);
document.addEventListener("change", saveDraft);
window.addEventListener("beforeunload", saveDraft);
window.addEventListener("pagehide", saveDraft);
window.addEventListener("load", initializeApp, { once: true });
