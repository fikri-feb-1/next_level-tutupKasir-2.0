// Tanggung jawab: menyediakan akses JSON Local Storage yang aman untuk data aplikasi offline.
export function loadLocalJson(key, fallbackValue) {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export function saveLocalJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function removeLocalValue(key) {
  localStorage.removeItem(key);
}

export function hasLocalValue(key) {
  return localStorage.getItem(key) !== null;
}
