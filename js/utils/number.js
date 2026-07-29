export function format(value) {
  return value.toLocaleString("id-ID");
}

export function getValue(id) {
  const element = document.getElementById(id);
  if (!element) return 0;

  const rawValue = element.value.replace(/\./g, "").replace(/\D/g, "");
  return parseInt(rawValue, 10) || 0;
}

export function getNumberValue(id) {
  return getValue(id);
}

export function formatRupiahInput(element) {
  const value = element.value.replace(/\D/g, "");
  if (!value) {
    element.value = "";
    return;
  }

  element.value = new Intl.NumberFormat("id-ID").format(value);
}

export function formatNumberInput(element) {
  const value = element.value.replace(/\D/g, "");
  if (!value) {
    element.value = "";
    return;
  }

  element.value = new Intl.NumberFormat("id-ID").format(parseInt(value, 10));
}
