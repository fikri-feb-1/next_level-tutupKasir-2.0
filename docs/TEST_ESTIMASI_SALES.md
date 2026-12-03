# Test Case: Estimasi Sales Otomatis

## Deskripsi
Fitur Estimasi Sales telah diubah dari input manual menjadi perhitungan otomatis berdasarkan formula:
**Estimasi Sales = AVG Omset × Total Hari dalam Bulan**

## Formula Calculation
```javascript
const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
const estimatedMonthlySales = avgOmset * totalHariDalamBulan;
```

## Test Cases

### Test Case 1: Agustus 2026 (31 hari)
- **AVG Omset**: Rp 5.000.000
- **Total Hari**: 31
- **Expected Estimasi Sales**: Rp 155.000.000
- **Calculation**: 5.000.000 × 31 = 155.000.000

### Test Case 2: Februari 2026 (28 hari - bukan tahun kabisat)
- **AVG Omset**: Rp 5.000.000
- **Total Hari**: 28
- **Expected Estimasi Sales**: Rp 140.000.000
- **Calculation**: 5.000.000 × 28 = 140.000.000

### Test Case 3: Februari 2028 (29 hari - tahun kabisat)
- **AVG Omset**: Rp 5.000.000
- **Total Hari**: 29
- **Expected Estimasi Sales**: Rp 145.000.000
- **Calculation**: 5.000.000 × 29 = 145.000.000

### Test Case 4: April 2026 (30 hari)
- **AVG Omset**: Rp 4.500.000
- **Total Hari**: 30
- **Expected Estimasi Sales**: Rp 135.000.000
- **Calculation**: 4.500.000 × 30 = 135.000.000

### Test Case 5: AVG Omset = 0
- **AVG Omset**: Rp 0
- **Total Hari**: 31
- **Expected Estimasi Sales**: Rp 0
- **Calculation**: 0 × 31 = 0
- **Behavior**: Tidak menyebabkan error, menampilkan Rp 0

### Test Case 6: Data Lama (Backward Compatibility)
- **Scenario**: Template lama yang masih memiliki property `estimatedMonthlySales` di localStorage
- **Expected Behavior**: 
  - Property tetap ada di config untuk backward compatibility
  - Nilai TIDAK digunakan dalam laporan
  - Laporan menggunakan hasil calculation otomatis
  - Tidak ada error saat load data lama

## Verifikasi Bulan-bulan

| Bulan | Jumlah Hari |
|-------|-------------|
| Januari | 31 |
| Februari (non-kabisat) | 28 |
| Februari (kabisat) | 29 |
| Maret | 31 |
| April | 30 |
| Mei | 31 |
| Juni | 30 |
| Juli | 31 |
| Agustus | 31 |
| September | 30 |
| Oktober | 31 |
| November | 30 |
| Desember | 31 |

## Tahun Kabisat
Tahun kabisat terjadi jika:
- Tahun habis dibagi 4 DAN
- (Tahun tidak habis dibagi 100 ATAU tahun habis dibagi 400)

Contoh:
- 2024: Kabisat (habis dibagi 4)
- 2026: Bukan kabisat
- 2028: Kabisat (habis dibagi 4)
- 2100: Bukan kabisat (habis dibagi 100, tidak habis dibagi 400)

## Manual Testing Steps

1. **Buka aplikasi**
2. **Isi data transaksi**
   - Total Sales Lama: 100.000.000
   - Sales Hari Ini: 5.000.000
   - Tanggal: 15 Agustus 2026
3. **Generate Laporan**
4. **Verifikasi hasil**:
   - AVG Omset = (100.000.000 + 5.000.000) / 15 = 7.000.000
   - Total Hari Agustus = 31
   - Estimasi Sales = 7.000.000 × 31 = 217.000.000
5. **Periksa Pengaturan & Template**:
   - Field "Estimasi Sales Bulanan" tidak ada
   - Hanya ada "Target Sales Harian" dan "Target Sales Bulanan"
6. **Periksa Template Lama**:
   - Buka template yang sudah ada
   - Tidak error saat load
   - Edit dan save tanpa masalah

## Status
✅ Implementasi selesai
✅ Input manual dihapus dari Settings
✅ Input manual dihapus dari Template
✅ Backward compatibility terjaga
