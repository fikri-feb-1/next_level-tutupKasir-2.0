# Verifikasi Calculation Estimasi Sales

## Formula
```javascript
const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
const estimatedMonthlySales = avgOmset * totalHariDalamBulan;
```

## Verifikasi Logic Jumlah Hari

### Test: Bulan Agustus 2026
```javascript
const tahun = 2026;
const bulan = 8; // Agustus (bulan + 1 karena getMonth() return 0-11)
const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
// Result: 31 hari ✅
```

### Test: Bulan Februari 2026 (Non-Kabisat)
```javascript
const tahun = 2026;
const bulan = 2; // Februari
const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
// Result: 28 hari ✅
```

### Test: Bulan Februari 2028 (Kabisat)
```javascript
const tahun = 2028;
const bulan = 2; // Februari
const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
// Result: 29 hari ✅
```

### Test: Bulan April 2026
```javascript
const tahun = 2026;
const bulan = 4; // April
const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
// Result: 30 hari ✅
```

## Verifikasi Calculation Estimasi Sales

### Scenario 1: Tanggal 15 Agustus 2026
**Input:**
- Total Sales Lama: Rp 100.000.000
- Sales Hari Ini: Rp 5.000.000
- Tanggal: 15

**Calculation:**
```javascript
const totalSalesBaru = 100000000 + 5000000; // 105.000.000
const avgOmset = Math.round(105000000 / 15); // 7.000.000
const totalHariDalamBulan = 31; // Agustus
const estimatedMonthlySales = 7000000 * 31; // 217.000.000
```

**Expected Output:**
- AVG Omset: Rp 7.000.000
- Estimasi Sales Bulanan: Rp 217.000.000

---

### Scenario 2: Tanggal 28 Februari 2026
**Input:**
- Total Sales Lama: Rp 126.000.000
- Sales Hari Ini: Rp 4.500.000
- Tanggal: 28

**Calculation:**
```javascript
const totalSalesBaru = 126000000 + 4500000; // 130.500.000
const avgOmset = Math.round(130500000 / 28); // 4.660.714
const totalHariDalamBulan = 28; // Februari 2026 (non-kabisat)
const estimatedMonthlySales = 4660714 * 28; // 130.500.000 (approx)
```

**Expected Output:**
- AVG Omset: Rp 4.660.714
- Estimasi Sales Bulanan: Rp 130.500.000 (approx)

---

### Scenario 3: Tanggal 1 Januari 2026 (Awal Bulan)
**Input:**
- Total Sales Lama: Rp 0
- Sales Hari Ini: Rp 5.000.000
- Tanggal: 1

**Calculation:**
```javascript
const totalSalesBaru = 0 + 5000000; // 5.000.000
const avgOmset = Math.round(5000000 / 1); // 5.000.000
const totalHariDalamBulan = 31; // Januari
const estimatedMonthlySales = 5000000 * 31; // 155.000.000
```

**Expected Output:**
- AVG Omset: Rp 5.000.000
- Estimasi Sales Bulanan: Rp 155.000.000

---

### Scenario 4: AVG Omset = 0
**Input:**
- Total Sales Lama: Rp 0
- Sales Hari Ini: Rp 0
- Tanggal: 15

**Calculation:**
```javascript
const totalSalesBaru = 0 + 0; // 0
const avgOmset = Math.round(0 / 15); // 0
const totalHariDalamBulan = 31; // Agustus
const estimatedMonthlySales = 0 * 31; // 0
```

**Expected Output:**
- AVG Omset: Rp 0
- Estimasi Sales Bulanan: Rp 0

**Status:** ✅ Tidak error, menampilkan Rp 0

---

## Validasi Formula `new Date(tahun, bulan, 0).getDate()`

### Penjelasan:
- `new Date(tahun, bulan, 0)` membuat Date object dengan hari ke-0
- Hari ke-0 dari bulan berikutnya = hari terakhir bulan sekarang
- `.getDate()` mengembalikan angka hari (1-31)

### Contoh:
```javascript
new Date(2026, 8, 0).getDate()  // 31 (hari terakhir Agustus)
new Date(2026, 2, 0).getDate()  // 28 (hari terakhir Februari 2026)
new Date(2028, 2, 0).getDate()  // 29 (hari terakhir Februari 2028 - kabisat)
new Date(2026, 4, 0).getDate()  // 30 (hari terakhir April)
```

### Verifikasi Tahun Kabisat:
JavaScript Date API otomatis menangani tahun kabisat.

**Tahun Kabisat:** Habis dibagi 4 DAN (tidak habis dibagi 100 ATAU habis dibagi 400)

| Tahun | Kabisat? | Februari |
|-------|----------|----------|
| 2024 | Ya | 29 hari |
| 2026 | Tidak | 28 hari |
| 2028 | Ya | 29 hari |
| 2100 | Tidak | 28 hari (habis dibagi 100, tidak habis 400) |
| 2000 | Ya | 29 hari (habis dibagi 400) |

---

## Edge Cases

### 1. Transition Bulan
**Scenario:** Laporan dibuat saat pergantian bulan
- **Behavior:** Menggunakan tanggal sistem saat generate
- **Impact:** Estimasi Sales mengikuti bulan baru
- **Status:** ✅ Expected behavior

### 2. Leap Second
**Scenario:** Sistem memiliki leap second adjustment
- **Behavior:** Date API menangani secara internal
- **Impact:** Tidak mempengaruhi jumlah hari
- **Status:** ✅ Safe

### 3. Timezone
**Scenario:** User di timezone berbeda
- **Behavior:** `new Date()` menggunakan local time
- **Impact:** Tidak mempengaruhi jumlah hari dalam bulan
- **Status:** ✅ Safe

### 4. Year 2100 (Non-Kabisat Meskipun Habis Dibagi 4)
**Scenario:** Februari 2100
- **Calculation:** `new Date(2100, 2, 0).getDate()` = 28
- **Reason:** 2100 habis dibagi 100 tapi tidak habis dibagi 400
- **Status:** ✅ JavaScript Date API handle correctly

---

## Integration Points

### File: `report.js`
**Function:** `generate()`
**Line:** ~20-27

**Dependencies:**
- `today = new Date()` - Sumber tanggal/bulan/tahun
- `tanggal` - Untuk AVG Omset calculation
- `totalSalesBaru` - Untuk AVG Omset calculation
- `avgOmset` - Input untuk Estimasi Sales

**Output:**
- `estimatedMonthlySales` - Digunakan di template laporan

---

## Regression Testing

### Areas to Test:
1. ✅ Generate laporan normal
2. ✅ Generate laporan dengan AVG Omset = 0
3. ✅ Generate laporan di berbagai bulan
4. ✅ Buka Settings (tidak ada field Estimasi Sales)
5. ✅ Buka Template (tidak ada field Estimasi Sales)
6. ✅ Save Settings (tidak error)
7. ✅ Save Template (tidak error)
8. ✅ Load template lama (backward compatibility)
9. ✅ Format Rupiah tetap bekerja
10. ✅ Laporan structure tetap sama

---

## Performance Impact

### Calculation Complexity:
- `new Date(tahun, bulan, 0).getDate()` → O(1)
- `avgOmset * totalHariDalamBulan` → O(1)
- **Total:** O(1) - Constant time, no performance impact

### Memory Impact:
- 2 additional variables (`totalHariDalamBulan`, `estimatedMonthlySales`)
- **Impact:** Negligible (~8-16 bytes)

---

## Kesimpulan

✅ **Formula sudah benar**
✅ **Logic calculation valid**
✅ **Edge cases tertangani**
✅ **Backward compatibility aman**
✅ **No performance impact**
✅ **Ready for production**
