# Current Task

Task:
Tahap 5, 6, dan 7 — SELESAI

Status:
COMPLETED

Ringkasan implementasi:

Tahap 5 — Export/Import JSON
- [x] Export semua template sebagai file JSON (download otomatis)
- [x] Import dari file JSON dengan merge by ID
- [x] Konfirmasi sebelum import
- [x] File baru: js/features/template-io.js

Tahap 6 — Lock Configuration
- [x] Field `isLocked` di skema template
- [x] Form terkunci otomatis setelah Simpan Template
- [x] Tombol "Edit Template" untuk unlock dengan konfirmasi ringan
- [x] Konfirmasi ekstra jika template yang diedit adalah template aktif

Tahap 7 — UI/UX Polish
- [x] Toolbar Quick Actions: Baru, Export, Import
- [x] Lock state styling (field read-only abu-abu)
- [x] Import label thumb-friendly (tap satu tangan)
- [x] Responsive 360-430px untuk toolbar
- [x] Semua animasi <200ms dipertahankan

File yang diubah:
- js/features/template-io.js (BARU)
- js/config/templates.js
- js/features/template-manager.js
- home.js
- home.html
- home.css

Do Not:
- Jangan refactor fitur Tahap 1-4 yang sudah stabil
- Jangan ubah logika generate laporan
- Jangan ubah format storage yang sudah ada
- Jangan ubah ID HTML yang sudah ada

Langkah selanjutnya:
Tidak ada tahap berikutnya yang terdefinisi.
Lanjutkan sesuai instruksi baru dari user.
