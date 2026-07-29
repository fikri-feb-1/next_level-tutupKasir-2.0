export async function copyText() {
  const textarea = document.getElementById("result");
  const laporanText = textarea.value;

  if (!laporanText || !laporanText.trim()) {
    showToast("⚠️ Tidak ada laporan untuk di copy!", "warning");
    return;
  }

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(laporanText);
      showToast("✅ Laporan berhasil disalin ke clipboard!", "success");
      textarea.style.backgroundColor = "#e6f7e6";
      setTimeout(() => { textarea.style.backgroundColor = "#fefce8"; }, 500);
      return;
    } catch (error) {
      console.error("Clipboard failed:", error);
    }
  }

  fallbackCopy(textarea);
}

function fallbackCopy(textarea) {
  textarea.select();
  textarea.setSelectionRange(0, 99999);
  try {
    const success = document.execCommand("copy");
    showToast(
      success ? "✅ Laporan disalin!" : "❌ Gagal menyalin, silakan copy manual",
      success ? "success" : "error",
    );
  } catch (error) {
    showToast("❌ Gagal menyalin: " + error.message, "error");
  }
  textarea.blur();
}

export function showToast(message, type = "success") {
  document.querySelector(".toast-notification")?.remove();
  const toast = document.createElement("div");
  toast.className = `toast-notification toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
    background: ${type === "success" ? "#10b981" : type === "warning" ? "#f59e0b" : "#ef4444"};
    color: white; padding: 12px 20px; border-radius: 50px; font-size: 14px;
    font-weight: 500; z-index: 10000; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    max-width: 90%; white-space: normal; text-align: center;
    font-family: system-ui, -apple-system, sans-serif; pointer-events: none;
    animation: slideUp 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

export function injectToastStyles() {
  const style = document.createElement("style");
  style.textContent = "@keyframes slideUp { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }";
  document.head.appendChild(style);
}
