/* auto-drive.js - Setup Awal Nama Usaha & 2 Pilihan Penyimpanan Mitra */
(function () {
  const WA_ADMIN = "6281233456699";

  function tangkapMagicLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const gasParam = (params.get("gas") || "").trim();
      if (gasParam && gasParam.indexOf("exec") > 0) {
        localStorage.setItem("sg_pribadi_url", gasParam);
        localStorage.setItem("mitra_mode_simpan", "drive");
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        return gasParam;
      }
    } catch (e) {}
    return "";
  }

  function pasangPanelPilihanMitra() {
    tangkapMagicLink();
    const namaTersimpan = localStorage.getItem("mitra_nama_bisnis") || "";
    if (namaTersimpan) {
      const h1 = document.querySelector("header h1");
      if (h1) h1.textContent = namaTersimpan;
    }

    if (document.getElementById("panelAutoDriveMitra")) return;
    const savedUrl = (localStorage.getItem("sg_pribadi_url") || "").trim();
    const modeSimpan = localStorage.getItem("mitra_mode_simpan") || "";
    if ((savedUrl && savedUrl.indexOf("exec") > 0) || modeSimpan === "hp") return;

    const waBase = ["https:/", "wa" + "." + "me", WA_ADMIN].join("/");

    const box = document.createElement("div");
    box.id = "panelAutoDriveMitra";
    box.style.cssText = "margin:10px auto;max-width:520px;padding:14px;border-radius:12px;background:#ffffff;border:2px solid #1e3a8a;font-family:system-ui,sans-serif;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.08);";
    box.innerHTML = `
      <b style="color:#1e3a8a;font-size:14px;display:block;margin-bottom:6px;">🏪 Pengaturan Awal Usaha Mitra</b>
      <div style="margin-bottom:10px;">
        <label style="font-size:11.5px;font-weight:700;color:#334155;display:block;margin-bottom:4px;">1. Isi Nama Usaha Anda:</label>
        <input id="inpNamaUsahaMitra" value="${namaTersimpan}" placeholder="Contoh: Warung Kopi Berkah / Toko Maju" style="width:100%;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;font-weight:600;">
      </div>
      <label style="font-size:11.5px;font-weight:700;color:#334155;display:block;margin-bottom:6px;">2. Pilih Metode Penyimpanan Data:</label>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="padding:10px;border-radius:9px;border:1px solid #fca5a5;background:#fef2f2;">
          <button type="button" id="btnPilihSimpanHP" style="width:100%;text-align:left;background:#dc2626;color:#fff;border:none;border-radius:7px;padding:8px 10px;font-size:12px;font-weight:800;cursor:pointer;">
            📱 Pilihan 1: Simpan di HP Saja (Langsung Pakai)
          </button>
          <div style="margin-top:5px;font-size:11px;color:#991b1b;line-height:1.4;">
            ⚠️ <b>Catatan & Risiko:</b> Data hanya tersimpan di memori browser HP ini. Jika HP tereset, hilang, rusak, atau data browser terhapus, <b>seluruh catatan akan hilang permanen</b> (wajib rutin tekan tombol <b>📥 CSV</b> untuk cadangan manual).
          </div>
        </div>
        <div style="padding:10px;border-radius:9px;border:1px solid #86efac;background:#f0fdf4;">
          <button type="button" id="btnPilihSimpanDrive" style="width:100%;text-align:left;background:#16a34a;color:#fff;border:none;border-radius:7px;padding:8px 10px;font-size:12px;font-weight:800;cursor:pointer;">
            ☁️ Pilihan 2: Simpan Aman di Google Drive (Rekomendasi)
          </button>
          <div style="margin-top:5px;font-size:11px;color:#166534;line-height:1.4;">
            ✅ Data tersimpan otomatis & aman di Google Drive pribadi Anda. Klik tombol hijau di atas untuk terhubung ke <b>WA Admin (081233456699)</b> guna panduan pembuatan template di Drive Anda.
          </div>
        </div>
      </div>
    `;

    const main = document.querySelector("main, .container, form") || document.body;
    main.parentNode.insertBefore(box, main);

    const simpanNama = () => {
      const nama = (document.getElementById("inpNamaUsahaMitra").value || "").trim();
      if (!nama) {
        alert("Silakan isi Nama Usaha Anda terlebih dahulu.");
        return "";
      }
      localStorage.setItem("mitra_nama_bisnis", nama);
      const h1 = document.querySelector("header h1");
      if (h1) h1.textContent = nama;
      return nama;
    };

    document.getElementById("btnPilihSimpanHP").onclick = () => {
      const nama = simpanNama();
      if (!nama) return;
      if (confirm("Anda memilih Simpan di HP Saja.\n\nPastikan Anda rutin melakukan cadangan (Ekspor CSV) karena data tidak tersimpan di Google Drive. Lanjutkan?")) {
        localStorage.setItem("mitra_mode_simpan", "hp");
        box.remove();
      }
    };

    document.getElementById("btnPilihSimpanDrive").onclick = () => {
      const nama = simpanNama();
      if (!nama) return;
      const teksWa = "Halo Admin (081233456699) 👋\nSaya mitra baru aplikasi *Jurnal Usaha Terpadu*.\n\n🏪 Nama Usaha: *" + nama + "*\n☁️ Pilihan Simpan: *Google Drive Pribadi*\n\nMohon dipandu step-by-step untuk membuat Google Sheet template di Google Drive saya. Terima kasih!";
      window.open(waBase + "?text=" + encodeURIComponent(teksWa), "_blank");
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasangPanelPilihanMitra);
  else pasangPanelPilihanMitra();
})();
