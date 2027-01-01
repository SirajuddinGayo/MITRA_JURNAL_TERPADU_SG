/* kpi-karyawan.js - Bagian 1 dari 2: Pemantauan Kinerja Karyawan & Audit Blok Kerja */
(function () {
  const LS_KPI = "mitra_kpi_karyawan_v1";

  function getKpiData() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KPI) || "null");
      if (d && typeof d === "object") return d;
    } catch (e) {}
    return { kinerja: [], blockchain: [], komentar: [], pesanan: [] };
  }

  function saveKpiData(d) {
    localStorage.setItem(LS_KPI, JSON.stringify(d));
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

  async function tarikKpiCloud() {
    const url = getGasUrl();
    if (!url) return;
    try {
      const res = await fetch(url + (url.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now());
      const j = await res.json();
      if (j && j.status === "ok") {
        const cur = getKpiData();
        cur.kinerja = Array.isArray(j.kinerja) ? j.kinerja : cur.kinerja;
        cur.blockchain = Array.isArray(j.blockchain) ? j.blockchain : cur.blockchain;
        cur.komentar = Array.isArray(j.komentar) ? j.komentar : cur.komentar;
        cur.pesanan = Array.isArray(j.pesanan) ? j.pesanan : cur.pesanan;
        saveKpiData(cur);
      }
    } catch (e) {}
  }

  function rekapPerKaryawan(d) {
    const map = {};
    const ensure = (nama) => {
      const key = String(nama || "Staf").trim() || "Staf";
      if (!map[key]) map[key] = { nama: key, jmlInput: 0, omzetInput: 0, jmlBlok: 0, jmlOrder: 0, rataRespon: 0, totalRespon: 0, skorList: [] };
      return map[key];
    };

    (d.kinerja || []).forEach(k => {
      const item = ensure(k.Nama_Karyawan);
      item.jmlInput += 1;
      item.omzetInput += Number(k.Nilai_Transaksi) || 0;
      if (k.Skor_KPI !== "" && k.Skor_KPI !== undefined) item.skorList.push(Number(k.Skor_KPI) || 100);
    });

    (d.blockchain || []).forEach(b => {
      const item = ensure(b.Penginput);
      item.jmlBlok += 1;
    });

    (d.pesanan || []).forEach(p => {
      if (p.Eksekutor) {
        const item = ensure(p.Eksekutor);
        item.jmlOrder += 1;
        item.totalRespon += Number(p.Waktu_Respon_Menit) || 0;
      }
    });

    return Object.values(map).map(x => {
      x.rataRespon = x.jmlOrder ? Math.round((x.totalRespon / x.jmlOrder) * 10) / 10 : 0;
      x.skorRata = x.skorList.length ? Math.round(x.skorList.reduce((a, b) => a + b, 0) / x.skorList.length) : 100;
      return x;
    });
  }
/* kpi-karyawan.js - Bagian 2 dari 2: Tombol, Modal Rekap KPI, Audit Blockchain & Penilaian Owner */
  function pasangTombolKpi() {
    if (document.getElementById("btnKpiMitra")) return;
    const btn = document.createElement("button");
    btn.id = "btnKpiMitra";
    btn.type = "button";
    btn.textContent = "🏆 KPI & Audit Tim";
    btn.style.cssText = "position:fixed;bottom:92px;left:14px;z-index:99990;background:#1d4ed8;color:#fff;border:1px solid #60a5fa;border-radius:999px;padding:8px 14px;font-size:11.5px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;font-family:system-ui,sans-serif;";
    btn.onclick = () => bukaModalKpi("rekap");
    document.body.appendChild(btn);
  }

  function bukaModalKpi(tabAwal) {
    const lama = document.getElementById("modalKpiMitra");
    if (lama) lama.remove();
    const d = getKpiData();
       const auth = (window.MITRA_AUTH && typeof window.MITRA_AUTH.getAuth === "function" ? window.MITRA_AUTH.getAuth() : { role: (localStorage.getItem("mitra_active_role") || "OWNER"), isOwner: true });


    const m = document.createElement("div");
    m.id = "modalKpiMitra";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.78);z-index:100006;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,sans-serif;";
    m.innerHTML = `
      <div style="background:#fff;border-radius:16px;padding:16px;width:100%;max-width:460px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">
          <h3 style="margin:0;font-size:15px;color:#0f172a;">🏆 KPI & Pemantauan Karyawan</h3>
          <button type="button" id="btnTutupKpi" style="border:none;background:#f1f5f9;padding:4px 9px;border-radius:7px;font-weight:700;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:5px;margin-bottom:10px;">
          <button type="button" class="tabKpiBtn" data-t="rekap" style="flex:1;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;">📊 Rapor & Skor KPI</button>
          <button type="button" class="tabKpiBtn" data-t="audit" style="flex:1;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;">🔗 Jejak Blockchain Tim</button>
        </div>
        <div id="kontenTabKpi"></div>
      </div>`;
    document.body.appendChild(m);
    document.getElementById("btnTutupKpi").onclick = () => m.remove();

    function renderTab(t) {
      const box = document.getElementById("kontenTabKpi");
      document.querySelectorAll(".tabKpiBtn").forEach(b => {
        b.style.background = b.dataset.t === t ? "#1d4ed8" : "#f8fafc";
        b.style.color = b.dataset.t === t ? "#fff" : "#0f172a";
      });

      if (t === "rekap") {
        const list = rekapPerKaryawan(d);
        box.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
            ${list.map(k => `
              <div style="border:1px solid #cbd5e1;background:#f8fafc;padding:8px;border-radius:8px;font-size:11.5px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <b>👤 ${k.nama}</b>
                  <span style="background:#dbeafe;color:#1e40af;padding:2px 7px;border-radius:99px;font-weight:800;">Skor KPI: ${k.skorRata}</span>
                </div>
                <div style="color:#475569;margin-top:4px;">
                  🧾 Input Trx: <b>${k.jmlInput}x</b> (Rp ${k.omzetInput.toLocaleString("id-ID")}) | 🔗 Blok Kerja: <b>${k.jmlBlok}</b> | ⚡ Order: <b>${k.jmlOrder}x</b> (${k.rataRespon} mnt)
                </div>
              </div>`).join("") || "<small>Belum ada aktivitas karyawan tercatat.</small>"}
          </div>
          ${auth.isOwner ? `
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:9px;padding:9px;">
            <b style="font-size:12px;color:#1e3a8a;">✍️ Beri Penilaian KPI / Teguran / Bonus (Owner)</b>
            <div style="display:grid;grid-template-columns:1.3fr 0.7fr;gap:5px;margin-top:5px;">
              <input id="kpiNamaStaf" placeholder="Nama Karyawan / Role" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="kpiSkorVal" type="number" value="95" min="0" max="100" placeholder="Skor (0-100)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <input id="kpiCatatan" placeholder="Catatan evaluasi kinerja / apresiasi..." style="width:100%;box-sizing:border-box;margin-top:5px;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            <button type="button" id="btnSimpanKpiOwner" style="margin-top:6px;width:100%;padding:7px;background:#1d4ed8;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">💾 Simpan Penilaian KPI</button>
          </div>` : `<div style="font-size:11px;color:#64748b;text-align:center;">Login sebagai <b>OWNER</b> untuk memberikan skor evaluasi KPI.</div>`}`;

        const btnSave = document.getElementById("btnSimpanKpiOwner");
        if (btnSave) {
          btnSave.onclick = () => {
            const nama = document.getElementById("kpiNamaStaf").value.trim();
            if (!nama) return alert("Isi nama karyawan.");
            const skor = Number(document.getElementById("kpiSkorVal").value) || 100;
            const catatan = document.getElementById("kpiCatatan").value.trim();
            d.kinerja.push({ Nama_Karyawan: nama, Bagian: "Evaluasi Owner", Jenis_Aktivitas: "Penilaian KPI", Nilai_Transaksi: 0, Skor_KPI: skor, Catatan_Owner: catatan });
            saveKpiData(d); renderTab("rekap");
            postCloud({ action: "saveKinerja", nama, bagian: "Evaluasi Owner", aktivitas: "Penilaian KPI", nilai: 0, skor, catatan });
          };
        }
      }

      if (t === "audit") {
        box.innerHTML = `
          <div style="font-size:11px;color:#475569;margin-bottom:6px;">Rantai log kerja berurutan terkunci kriptografi SHA-256 (tidak dapat diubah sepihak):</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${(d.blockchain || []).slice().reverse().map(b => `
              <div style="border-left:3px solid #1d4ed8;background:#f8fafc;padding:7px;border-radius:6px;font-size:11.5px;">
                <div style="display:flex;justify-content:space-between;"><b>#${b.Index_Blok} • ${b.Penginput} (${b.Bagian_Divisi})</b><small>${b.Tipe_Log || ""}</small></div>
                <div style="margin:3px 0;">${b.Isi_Laporan}</div>
                <div style="font-size:10px;color:#64748b;word-break:break-all;">Prev: ${String(b.Prev_Hash || "GENESIS").slice(0, 14)}... → Hash: ${String(b.Block_Hash || "").slice(0, 14)}...</div>
              </div>`).join("") || "<small>Belum ada jejak blok kerja.</small>"}
          </div>`;
      }
    }

    document.querySelectorAll(".tabKpiBtn").forEach(b => b.onclick = () => renderTab(b.dataset.t));
    renderTab(tabAwal || "rekap");
  }

  window.MITRA_KPI = { bukaModalKpi, tarikKpiCloud };
  function initKpi() { pasangTombolKpi(); tarikKpiCloud(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initKpi);
  else initKpi();
})();
