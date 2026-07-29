// Tanggung jawab: export dan import koleksi template outlet sebagai file JSON.
import {
  createTemplate, getActiveTemplateId, getTemplates, setActiveTemplate, updateTemplate,
} from "../config/templates.js";
import { showToast } from "./clipboard.js";

function buildExportFilename() {
  const date = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const dateStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `templates-${dateStr}.json`;
}

export function exportTemplates() {
  const templates = getTemplates();
  if (!templates.length) {
    showToast("Tidak ada template untuk diekspor.", "warning");
    return;
  }

  const payload = JSON.stringify({ version: 1, templates }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = buildExportFilename();
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);

  showToast(`${templates.length} template diekspor.`);
}

function isValidTemplateShape(item) {
  return (
    item &&
    typeof item === "object" &&
    typeof item.name === "string" &&
    item.name.trim().length > 0
  );
}

function mergeImportedTemplates(incoming) {
  const existing = getTemplates();
  const existingById = new Map(existing.map((t) => [t.id, t]));
  let added = 0;
  let updated = 0;

  incoming.forEach((raw) => {
    if (!isValidTemplateShape(raw)) return;
    if (raw.id && existingById.has(raw.id)) {
      updateTemplate(raw.id, { ...raw, isLocked: false });
      updated++;
    } else {
      createTemplate({ ...raw, isLocked: false });
      added++;
    }
  });

  return { added, updated };
}

export function importTemplates(fileInput) {
  const file = fileInput?.files?.[0];
  if (!file) return;

  // Reset input agar file yang sama bisa diimpor ulang
  fileInput.value = "";

  const reader = new FileReader();
  reader.onload = (event) => {
    let parsed;
    try {
      parsed = JSON.parse(event.target.result);
    } catch {
      showToast("File tidak valid. Pastikan format JSON benar.", "warning");
      return;
    }

    // Dukung dua format: array langsung atau {version, templates}
    const incoming = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.templates)
        ? parsed.templates
        : null;

    if (!incoming || !incoming.length) {
      showToast("Tidak ada template ditemukan di file.", "warning");
      return;
    }

    if (!confirm(`Import ${incoming.length} template? Template dengan ID yang sama akan diperbarui.`)) return;

    const { added, updated } = mergeImportedTemplates(incoming);

    // Pastikan ada active template yang valid
    const allTemplates = getTemplates();
    const activeId = getActiveTemplateId();
    if (!allTemplates.some((t) => t.id === activeId) && allTemplates.length) {
      setActiveTemplate(allTemplates[0].id);
    }

    // Trigger re-render via window agar tidak perlu import circular
    window.renderTemplateList?.();
    window.renderKaryawanChecklist?.();

    const parts = [];
    if (added) parts.push(`${added} ditambahkan`);
    if (updated) parts.push(`${updated} diperbarui`);
    showToast(`Import selesai: ${parts.join(", ")}.`);
  };

  reader.readAsText(file);
}
