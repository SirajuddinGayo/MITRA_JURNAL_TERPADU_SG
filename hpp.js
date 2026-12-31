/* hpp.js - Manajemen Resep Produk, HPP & Harga Bahan Dinamis (Versi Bersih Mitra) */
(function () {
  const LS_B = "sirgayo_bahan_baku", LS_R = "sirgayo_resep_sheet";
  const rp = n => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");

  function getGasUrl() {
    for (const k of ["sg_pribadi_url", "sirgayo_gas_url", "gasUrl", "urlAppsScript"]) {
      const v = localStorage.getItem(k);
      if (v && v.startsWith("https:")) return v.trim();
    }
    for (let i = 0; i < localStorage.length; i++) {
      const v = localStorage.getItem(localStorage.key(i)) || "";
      if (v.startsWith("https:") && v.includes("script.google")) return v.trim();
    }
    return "";
  }

  function getBahan() {
    try { const d = JSON.parse(localStorage.getItem(LS_B) || "null"); if (Array.isArray(d)) return d; } catch (e) {}
    return [];
  }

  function getResep() {
    try { const d = JSON.parse(localStorage.getItem(LS_R) || "null"); if (Array.isArray(d)) return d; } catch (e) {}
    return [];
  }

  async function postGas(payload) {
    const url = getGasUrl();
    if (!url) return alert("⚠️ URL Google Apps Script belum terhubung. Atur di ⚙️ Pengaturan Mitra.");
    try {
      await fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) });
      alert("✅ Berhasil disimpan & disinkronkan ke Google Sheets!");
    } catch (e) {
      alert("⚠️ Tersimpan di lokal, gagal kirim ke cloud (cek koneksi internet).");
    }
  }

  function renderTabelHpp() {
    const box = document.getElementById("boxBom");
    if (!box) return;
    const bahan = getBahan(), resep = getResep();
    const mapHarga = {};
    bahan.forEach(b => mapHarga[String(b.kode || b.Kode_Bahan || "").toUpperCase()] = Number(b.harga || b.Harga_Beli_Satuan) || 0);

    const grup = {};
    resep.forEach(r => {
      const p = String(r.Nama_Produk || r.produk || "").trim();
      if (!p) return;
      if (!grup[p]) grup[p] = { hargaJual: Number(r.Harga_Jual_Acuan || r.hargaJual) || 0, channel: r.Channel || r.channel || "Umum", items: [] };
      grup[p].items.push({
        kode: String(r.Kode_Bahan || r.kode || "").trim(),
        nama: String(r.Nama_Bahan || r.nama || "").trim(),
        takaran: Number(r.Takaran_Per_Unit || r.takaran) || 0,
        satuan: String(r.Satuan || r.satuan || "").trim()
      });
    });

    const produkList = Object.keys(grup);
    if (!produkList.length) {
      box.innerHTML = `<p style="font-size:12px;color:#64748b;margin:0;">Belum ada data Resep Produk / BOM di Google Sheets mitra. Tambahkan data pada sheet <b>Bahan_Baku</b> dan <b>Resep_Produk</b> lalu muat ulang halaman.</p>`;
      return;
    }

    box.innerHTML = `<table><tr><th>Produk / Menu</th><th class="num">HPP Modal</th><th class="num">Harga Jual & Laba</th></tr>` +
      produkList.map(p => {
        const g = grup[p];
        const hpp = g.items.reduce((s, it) => s + (it.takaran * (mapHarga[it.kode.toUpperCase()] || 0)), 0);
        const laba = g.hargaJual - hpp;
        const pct = g.hargaJual > 0 ? Math.round((laba / g.hargaJual) * 100) : 0;
        return `<tr><td><b>${p}</b><br><small style="color:#64748b">${g.channel} • ${g.items.length} bahan</small></td><td class="num">${rp(hpp)}</td><td class="num"><b>${rp(g.hargaJual)}</b><br><small style="color:${laba >= 0 ? '#15803d' : '#dc2626'}">Laba ${rp(laba)} (${pct}%)</small></td></tr>`;
      }).join("") + `</table>`;
  }

  window.renderStokDanBom = function () { renderTabelHpp(); };
  setInterval(renderTabelHpp, 1500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderTabelHpp);
  else renderTabelHpp();
})();
