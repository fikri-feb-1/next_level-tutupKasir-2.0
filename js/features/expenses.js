import { format, formatRupiahInput } from "../utils/number.js";

export function tambahPengeluaran(saveDraftFlag = true) {
  const container = document.getElementById("pengeluaranList");
  if (!container) return;

  // Remove empty state on first add
  const emptyState = container.querySelector(".pengeluaran-empty");
  if (emptyState) {
    emptyState.remove();
  }

  const item = document.createElement("div");
  item.classList.add("pengeluaran-item");
  item.innerHTML = `
    <select onchange="toggleModeLainLain(this)">
      <option value="Galon" data-type="pcs">Galon</option>
      <option value="Rinso" data-type="pcs">Rinso</option>
      <option value="Gas LPG" data-type="pcs">Gas LPG</option>
      <option value="Tisu" data-type="pcs">Tisu</option>
      <option value="Listrik" data-type="nonpcs">Listrik</option>
      <option value="Air PDAM" data-type="nonpcs">Air PDAM</option>
      <option value="Wifi" data-type="nonpcs">Wifi</option>
      <option value="Lain-lain" data-type="custom">Lain-lain</option>
    </select>
    <div class="lainlain-group" style="display:none">
      <input type="text" class="custom-nama" placeholder="Nama pengeluaran (contoh: General Cleaning)">
      <input type="text" class="custom-harga" placeholder="Harga" oninput="formatRupiahInput(this); hitungTotal()">
    </div>
    <div class="normal-group">
      <div class="item-row">
        <input type="text" class="jumlah" value="1" placeholder="Jml" oninput="hitungTotal()" style="text-align:center">
        <input type="text" class="harga" placeholder="Harga" oninput="formatRupiahInput(this); hitungTotal()">
        <button type="button" class="delete-item" onclick="hapusPengeluaran(this)">✕</button>
      </div>
    </div>
  `;

  container.appendChild(item);
  if (saveDraftFlag) window.saveDraft();
}

export function hapusPengeluaran(button) {
  button.closest(".pengeluaran-item")?.remove();
  hitungTotal();
  window.saveDraft();
}

export function toggleModeLainLain(select, saveDraftFlag = true) {
  const row = select.closest(".pengeluaran-item");
  if (!row) return;

  const customGroup = row.querySelector(".lainlain-group");
  const normalGroup = row.querySelector(".normal-group");
  const selectedOption = select.options[select.selectedIndex];
  const type = selectedOption.dataset.type;
  const isCustom = select.value.toLowerCase() === "lain-lain";
  const quantity = normalGroup.querySelector(".jumlah");

  customGroup.style.display = isCustom ? "block" : "none";
  normalGroup.style.display = isCustom ? "none" : "block";

  if (isCustom) {
    quantity.value = "1";
    normalGroup.querySelector(".harga").value = "";
  } else {
    customGroup.querySelector(".custom-nama").value = "";
    customGroup.querySelector(".custom-harga").value = "";
    quantity.disabled = type === "nonpcs";
    if (quantity.disabled) quantity.value = "1";
  }

  hitungTotal();
  if (saveDraftFlag) window.saveDraft();
}

export function hitungTotal() {
  let total = 0;

  document.querySelectorAll("#pengeluaranList .pengeluaran-item").forEach((row) => {
    const isCustom = row.querySelector("select")?.value.toLowerCase() === "lain-lain";
    const priceInput = row.querySelector(isCustom ? ".custom-harga" : ".normal-group .harga");
    total += parseInt(priceInput?.value.replace(/\./g, ""), 10) || 0;
  });

  document.getElementById("totalPengeluaran").innerText = format(total);
}

export function getPengeluaranText() {
  let text = "";
  let total = 0;

  document.querySelectorAll("#pengeluaranList .pengeluaran-item").forEach((row) => {
    const select = row.querySelector("select");
    const isCustom = select?.value.toLowerCase() === "lain-lain";
    const type = select?.options[select.selectedIndex]?.dataset.type;

    if (isCustom) {
      const name = row.querySelector(".custom-nama")?.value.trim();
      const price = parseInt(row.querySelector(".custom-harga")?.value.replace(/\./g, ""), 10) || 0;
      if (price > 0) {
        total += price;
        text += ` ${name || "Lain-lain"} ${format(price)}\n`;
      }
      return;
    }

    const name = select?.value || "";
    const quantity = parseInt(row.querySelector(".normal-group .jumlah")?.value, 10) || 0;
    const price = parseInt(row.querySelector(".normal-group .harga")?.value.replace(/\./g, ""), 10) || 0;
    if (!price) return;

    total += price;
    text += type === "nonpcs" || quantity <= 0
      ? ` ${name} ${format(price)}\n`
      : ` ${name} ${quantity} pcs ${format(price)}\n`;
  });

  hitungTotal();
  return { text, total };
}

export { formatRupiahInput };
