import { getActiveKaryawan } from "./employees.js";
import { getPengeluaranText } from "./expenses.js";
import { getOutletConfig } from "../config/outlet.js";
import { format, getNumberValue, getValue } from "../utils/number.js";

export function generate() {
  const outletConfig = getOutletConfig();
  const pengeluaranData = getPengeluaranText();
  const totalSalesLama = getValue("totalSalesLama");
  const totalCULama = getValue("totalCULama");
  const today = new Date();
  const tanggal = today.getDate();
  const bulan = today.getMonth() + 1;
  const tahun = today.getFullYear();
  const salesHariIni = getValue("sales1") + getValue("sales2");
  const cuHariIni = getValue("cu1") + getValue("cu2");
  const totalSalesBaru = totalSalesLama + salesHariIni;
  const totalCUBaru = totalCULama + cuHariIni;
  const avgOmset = Math.round(totalSalesBaru / tanggal);
  const avgCU = (totalCUBaru / tanggal).toFixed(2);
  const avgHarian = Math.round(salesHariIni / (cuHariIni || 1));
  
  // Hitung jumlah hari dalam bulan secara dinamis
  const totalHariDalamBulan = new Date(tahun, bulan, 0).getDate();
  
  // Estimasi Sales Bulanan = AVG Omset × Total Hari dalam Bulan
  const estimatedMonthlySales = avgOmset * totalHariDalamBulan;
  const timBertugas = getActiveKaryawan();
  const timText = timBertugas.length
    ? timBertugas.map((nama, index) => `${index + 1}. ${nama}`).join("\n")
    : "Tidak ada tim yang bertugas";

  const values = {
    gofood: getValue("gf"), grab: getValue("gr"), qris: getValue("qris"),
    qpon: getValue("qpon"), tiktok: getValue("Tt"), shopeefood: getValue("sf"),
    wasteCB: getNumberValue("wasteCB"), wasteCK: getNumberValue("wasteCK"),
    leMineral: getNumberValue("leMineral"), tehPucuk: getNumberValue("tehPucuk"),
    gangnamJumbo: getNumberValue("gangnamJumbo"), gangnamHemat: getNumberValue("gangnamHemat"),
    gangnamDouble: getNumberValue("gangnamDouble"), extraGangnam: getNumberValue("extraGangnam"),
  };

  document.getElementById("result").value = `
_*🐦‍🔥TUTUP KASIR ${outletConfig.outletName}🐦‍🔥*_

*Laporan Sales ${outletConfig.outletName}*
*${tanggal}/${bulan}/${tahun}*
______________________
______________________

 *Laporan Sales Bulanan*

• Estimasi Sales Bulanan: ${format(estimatedMonthlySales)}
• Target Sales Harian: ${format(outletConfig.dailySalesTarget)}
______________________
______________________
*• Target Sales Bulanan:  Rp${format(outletConfig.monthlySalesTarget)}*
*• Total Sales Bulanan : ${format(totalSalesBaru)}*
*• Avg Omset : ${format(avgOmset)}*
*• Total CU : ${format(totalCUBaru)}*
*• Avg CU : ${avgCU}*
______________________
______________________
*Laporan Harian:*
*Sales  : ${format(salesHariIni)}*
*CU     : ${cuHariIni}*
*AVG    : ${format(avgHarian)}*
______________________
______________________
*MENU BARU*
- Gangnam Jumbo : ${values.gangnamJumbo}
- Gangnam Hemat : ${values.gangnamHemat}
- Gangnam double : ${values.gangnamDouble}
- Extra Gangnam : ${values.extraGangnam}
______________________
______________________
*E-commerce :*
*Go-Food : ${format(values.gofood)}*
*Grab : ${format(values.grab)}*
*Qris: ${format(values.qris)}*
*Qpon: ${format(values.qpon)}*
*Tiktok shop: ${format(values.tiktok)}*
*Shopeefood: ${format(values.shopeefood)}*
______________________
______________________
*_Pengeluaran_ :*
${pengeluaranData.text || "- Tidak ada pengeluaran -"}
*Total: ${format(pengeluaranData.total)}*
______________________
______________________
*Ayam Waste*
*CB: ${values.wasteCB}*
*CK: ${values.wasteCK}*
______________________
______________________

*Le mineral*
*Terjual : ${values.leMineral}*

*Teh pucuk*
*Terjual : ${values.tehPucuk}*

tim yang bertugas
${timText}
`;
}
