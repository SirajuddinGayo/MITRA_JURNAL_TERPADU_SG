/* keuangan-aset.js - Bagian 1 dari 2: Dana Terkunci (Pajak/Zakat), Aset Tetap & Pemasok */
(function () {
  const LS_KA = "mitra_keuangan_aset_v1";

  function getKaData() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KA) || "null");
      if (d && typeof d === "object") return d;
    } catch (e) {}
    return {
      danaTerkunci: { pajakPct: 0.5, zakatPct: 2.5, cadanganPct: 10 },
      aset: [],
      supplier: [],
      jurnal: []
    };
  }

  function saveKaData(d) {
    localStorage.setItem(LS_KA, JSON.stringify(d));
  }

  function getGasUrl() {
    for (const k of ["sg_pribadi_url", "sirgayo_gas_url", "gasUrl", "urlAppsScript"]) {
      const v = localStorage.getItem(k);
      if (v && v.indexOf("https:") === 0) return v.trim();
    }
    return "";
  }

  function postCloud(payload) {
    const url = getGasUrl();
    if (!url) return;
    fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }

  async function tarikKaCloud() {
    const url = getGasUrl();
    if (!url) return;
    try {
      const res = await fetch(url + (url.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now());
      const j = await res.json();
      if (j && j.status === "ok") {
        const cur = getKaData();
        if (j.pengaturan && j.pengaturan.DANA_TERKUNCI) {
          try { cur.danaTerkunci = JSON.parse(j.pengaturan.DANA_TERKUNCI); } catch (e) {}
        }
        cur.aset = Array.isArray(j.aset) ? j.aset : cur.aset;
        cur.supplier = Array.isArray(j.supplier) ? j.supplier : cur.supplier;
        cur.jurnal = Array.isArray(j.jurnal) ? j.jurnal : cur.jurnal;
        saveKaData(cur);
      }
    } catch (e) {}
  }

  function hitungRingkasanDana(d) {
    let omzet = 0;
    let biaya = 0;
    (d.jurnal || []).forEach(r => {
      const nom = Number(r.Nominal) || 0;
      const jns = String(r.Jenis || "").toLowerCase();
      if (jns.indexOf("masuk") >= 0 || jns.indexOf("jual") >= 0 || jns.indexOf("pendapatan") >= 0) omzet += nom;
      else if (jns.indexOf("keluar") >= 0 || jns.indexOf("beban") >= 0 || jns.indexOf("beli") >= 0) biaya += nom;
    });
    const labaKotor = Math.max(0, omzet - biaya);
    const cfg = d.danaTerkunci || { pajakPct: 0.5, zakatPct: 2.5, cadanganPct: 10 };
    const danaPajak = Math.round(omzet * ((Number(cfg.pajakPct) || 0) / 100));
    const danaZakat = Math.round(labaKotor * ((Number(cfg.zakatPct) || 0) / 100));
    const danaCadangan = Math.round(labaKotor * ((Number(cfg.cadanganPct) || 0) / 100));
    const totalTerkunci = danaPajak + danaZakat + danaCadangan;
    const saldoSiapPakai = (omzet - biaya) - totalTerkunci;
    return { omzet, biaya, labaKotor, danaPajak, danaZakat, danaCadangan, totalTerkunci, saldoSiapPakai };
  }
/* keuangan-aset.js - Bagian 2A: Tombol & Tab Dana Terkunci + Aset */
  function formatWa(hp) {
    let n = String(hp || "").replace(/[^0-9]/g, "");
    if (!n) return "";
    if (n.indexOf("0") === 0) n = "62" + n.slice(1);
    else if (n.indexOf("8") === 0) n = "62" + n;
    return n;
  }

  function pasangTombolKa() {
    if (document.getElementById("btnKaMitra")) return;
    const btn = document.createElement("button");
    btn.id = "btnKaMitra";
    btn.type = "button";
    btn.textContent = "💰 Dana Terkunci & Aset";
    btn.style.cssText = "position:fixed;bottom:54px;left:14px;z-index:99990;background:#0f766e;color:#fff;border:1px solid #14b8a6;border-radius:999px;padding:8px 14px;font-size:11.5px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;font-family:system-ui,sans-serif;";
    btn.onclick = () => bukaModalKa("dana");
    document.body.appendChild(btn);
  }

  function bukaModalKa(tabAwal) {
    const lama = document.getElementById("modalKaMitra");
    if (lama) lama.remove();
    const d = getKaData();

    const m = document.createElement("div");
    m.id = "modalKaMitra";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.78);z-index:100005;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,sans-serif;";
    m.innerHTML = `
      <div style="background:#fff;border-radius:16px;padding:16px;width:100%;max-width:460px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">
          <h3 style="margin:0;font-size:15px;color:#0f172a;">💰 Dana Terkunci, Aset & Pemasok</h3>
          <button type="button" id="btnTutupKa" style="border:none;background:#f1f5f9;padding:4px 9px;border-radius:7px;font-weight:700;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:5px;margin-bottom:10px;">
          <button type="button" class="tabKaBtn" data-t="dana" style="flex:1;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;">🔒 Pajak & Zakat</button>
          <button type="button" class="tabKaBtn" data-t="aset" style="flex:1;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;">🏢 Aset & Susut</button>
          <button type="button" class="tabKaBtn" data-t="supplier" style="flex:1;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;">🚚 Pemasok WA</button>
        </div>
        <div id="kontenTabKa"></div>
      </div>`;
    document.body.appendChild(m);
    document.getElementById("btnTutupKa").onclick = () => m.remove();

    function renderTab(t) {
      const box = document.getElementById("kontenTabKa");
      document.querySelectorAll(".tabKaBtn").forEach(b => {
        b.style.background = b.dataset.t === t ? "#0f766e" : "#f8fafc";
        b.style.color = b.dataset.t === t ? "#fff" : "#0f172a";
      });

      if (t === "dana") {
        const r = hitungRingkasanDana(d);
        const cfg = d.danaTerkunci || { pajakPct: 0.5, zakatPct: 2.5, cadanganPct: 10 };
        box.innerHTML = `
          <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:10px;margin-bottom:10px;font-size:12px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Total Omzet Tercatat:</span><b>Rp ${r.omzet.toLocaleString("id-ID")}</b></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;color:#b45309;"><span>🔒 Dana Terkunci (Pajak+Zakat+Cadangan):</span><b>- Rp ${r.totalTerkunci.toLocaleString("id-ID")}</b></div>
            <div style="display:flex;justify-content:space-between;padding-top:6px;border-top:1px dashed #86efac;font-size:13.5px;color:#15803d;"><span>✅ Saldo Bersih Siap Pakai:</span><b>Rp ${r.saldoSiapPakai.toLocaleString("id-ID")}</b></div>
          </div>
          <div style="font-size:11.5px;color:#334155;margin-bottom:8px;">
            Pajak: <b>Rp ${r.danaPajak.toLocaleString("id-ID")}</b> | Zakat: <b>Rp ${r.danaZakat.toLocaleString("id-ID")}</b> | Cadangan: <b>Rp ${r.danaCadangan.toLocaleString("id-ID")}</b>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-bottom:6px;">
            <div><label style="font-size:10.5px;font-weight:700;">Pajak (%)</label><input id="kaPajak" type="number" step="0.1" value="${cfg.pajakPct}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"></div>
            <div><label style="font-size:10.5px;font-weight:700;">Zakat (%)</label><input id="kaZakat" type="number" step="0.1" value="${cfg.zakatPct}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"></div>
            <div><label style="font-size:10.5px;font-weight:700;">Cadangan (%)</label><input id="kaCad" type="number" step="0.5" value="${cfg.cadanganPct}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"></div>
          </div>
          <button type="button" id="btnSimpanDanaCfg" style="width:100%;padding:8px;background:#0f766e;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">💾 Simpan Persentase Dana Terkunci</button>`;
        document.getElementById("btnSimpanDanaCfg").onclick = () => {
          d.danaTerkunci = { pajakPct: Number(document.getElementById("kaPajak").value) || 0, zakatPct: Number(document.getElementById("kaZakat").value) || 0, cadanganPct: Number(document.getElementById("kaCad").value) || 0 };
          saveKaData(d); renderTab("dana");
          postCloud({ action: "savePengaturan", kunci: "DANA_TERKUNCI", nilai: JSON.stringify(d.danaTerkunci) });
        };
      }

      if (t === "aset") {
        box.innerHTML = `
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:9px;padding:9px;margin-bottom:8px;">
            <b style="font-size:12px;">+ Tambah Inventaris Aset Tetap</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px;">
              <input id="astNama" placeholder="Nama Aset (mis: Mesin Kopi)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="astHarga" type="number" placeholder="Harga Beli (Rp)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="astUmur" type="number" value="36" placeholder="Umur (Bulan)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="astSisa" type="number" value="0" placeholder="Nilai Sisa (Rp)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <button type="button" id="btnAddAset" style="margin-top:6px;width:100%;padding:7px;background:#1d4ed8;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">Simpan Aset & Hitung Penyusutan</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;">
            ${(d.aset || []).map(a => {
              const susut = Math.round(((Number(a.Harga_Beli) || 0) - (Number(a.Nilai_Sisa) || 0)) / Math.max(1, Number(a.Umur_Bulan) || 36));
              return `<div style="border:1px solid #cbd5e1;padding:7px;border-radius:7px;font-size:11.5px;"><b>🏢 ${a.Nama_Aset}</b> • Beli: Rp ${Number(a.Harga_Beli || 0).toLocaleString("id-ID")}<br><span style="color:#b45309;">Susut: <b>Rp ${susut.toLocaleString("id-ID")}/bln</b> (${a.Umur_Bulan} bln)</span></div>`;
            }).join("") || "<small>Belum ada data aset tetap.</small>"}
          </div>`;
        document.getElementById("btnAddAset").onclick = () => {
          const nama = document.getElementById("astNama").value.trim();
          const hargaBeli = Number(document.getElementById("astHarga").value) || 0;
          if (!nama || !hargaBeli) return alert("Isi nama & harga aset.");
          const umurBulan = Number(document.getElementById("astUmur").value) || 36;
          const nilaiSisa = Number(document.getElementById("astSisa").value) || 0;
          d.aset.push({ Nama_Aset: nama, Harga_Beli: hargaBeli, Umur_Bulan: umurBulan, Nilai_Sisa: nilaiSisa });
          saveKaData(d); renderTab("aset");
          postCloud({ action: "saveAset", nama, hargaBeli, umurBulan, nilaiSisa });
        };
      }
/* keuangan-aset.js - Bagian 2B: Tab Pemasok WA & Inisialisasi Penutup */
      if (t === "supplier") {
        box.innerHTML = `
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:9px;padding:9px;margin-bottom:8px;">
            <b style="font-size:12px;">+ Tambah Pemasok (Supplier)</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px;">
              <input id="supNama" placeholder="Nama Pemasok / Toko" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="supHp" placeholder="No. HP/WA Pemasok" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="supKat" placeholder="Barang Utama" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="supHrg" placeholder="Catatan Harga Terakhir" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <button type="button" id="btnAddSup" style="margin-top:6px;width:100%;padding:7px;background:#16a34a;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">Simpan Pemasok</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;">
            ${(d.supplier || []).map(s => `
              <div style="border:1px solid #cbd5e1;padding:7px;border-radius:7px;font-size:11.5px;display:flex;justify-content:space-between;align-items:center;">
                <div><b>🚚 ${s.Nama_Supplier}</b><br><small>${s.Kategori_Barang || "-"} • ${s.Harga_Terakhir || ""}</small></div>
                <button type="button" class="btnOrderSup" data-n="${s.Nama_Supplier}" data-h="${s.No_HP}" data-b="${s.Kategori_Barang}" style="background:#16a34a;color:#fff;border:none;border-radius:6px;padding:5px 8px;font-size:11px;font-weight:700;cursor:pointer;">📲 Order WA</button>
              </div>`).join("") || "<small>Belum ada data pemasok.</small>"}
          </div>`;
        document.getElementById("btnAddSup").onclick = () => {
          const nama = document.getElementById("supNama").value.trim();
          const hp = document.getElementById("supHp").value.trim();
          if (!nama || !hp) return alert("Isi nama & no WA pemasok.");
          const baru = { Nama_Supplier: nama, No_HP: hp, Kategori_Barang: document.getElementById("supKat").value, Harga_Terakhir: document.getElementById("supHrg").value };
          d.supplier.push(baru); saveKaData(d); renderTab("supplier");
          postCloud({ action: "saveSupplier", nama, hp, kategori: baru.Kategori_Barang, harga: baru.Harga_Terakhir });
        };
        document.querySelectorAll(".btnOrderSup").forEach(b => b.onclick = () => {
          const wa = formatWa(b.dataset.h);
          if (!wa) return alert("Nomor WA pemasok kosong.");
          const brg = prompt("Barang & jumlah yang ingin dipesan ulang:", b.dataset.b || "");
          if (brg) {
            const baseWa = "https" + "://wa.me/";
            window.open(baseWa + wa + "?text=" + encodeURIComponent("Halo *" + b.dataset.n + "* 🙏\nKami ingin melakukan *Order Ulang*:\n📦 " + brg + "\n\nMohon info total & jadwal pengirimannya ya. Terima kasih!"), "_blank");
          }
        });
      }
    }

    document.querySelectorAll(".tabKaBtn").forEach(b => b.onclick = () => renderTab(b.dataset.t));
    renderTab(tabAwal || "dana");
  }

  window.MITRA_KA = { bukaModalKa, tarikKaCloud };
  function initKa() { pasangTombolKa(); tarikKaCloud(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initKa);
  else initKa();
})();
