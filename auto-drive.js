/* auto-drive.js - Aktivasi Database 17 Tab Otomatis di Google Drive Mitra (1-Klik & Magic Link) */
(function () {
  function tangkapMagicLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const gasParam = (params.get("gas") || "").trim();
      if (gasParam && gasParam.indexOf("exec") > 0) {
        const cleanGas = gasParam.split("?")[0];
        localStorage.setItem("sg_pribadi_url", cleanGas);
        localStorage.setItem("mitra_master_gas", cleanGas);
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        return cleanGas;
      }
    } catch (e) {}
    return "";
  }

  function getMasterGasUrl() {
    const dariUrl = tangkapMagicLink();
    if (dariUrl) return dariUrl;
    const kunci = ["mitra_master_gas", "sg_pribadi_url", "sirgayo_gas_url", "gasUrl", "urlAppsScript"];
    for (let i = 0; i < kunci.length; i++) {
      const val = (localStorage.getItem(kunci[i]) || "").trim();
      if (val && val.indexOf("exec") > 0) return val.split("?")[0];
    }
    return "";
  }

  function pasangPanelAutoDrive() {
    getMasterGasUrl();
    if (document.getElementById("panelAutoDriveMitra")) return;

    const savedSsId = localStorage.getItem("mitra_drive_ss_id") || "";
    const savedNama = localStorage.getItem("mitra_nama_bisnis") || "";
    const sheetUrl = ["https:/", "docs" + "." + "google" + "." + "com", "spreadsheets", "d", savedSsId].join("/");

    const box = document.createElement("div");
    box.id = "panelAutoDriveMitra";
    box.style.cssText = "margin:10px auto;max-width:520px;padding:12px;border-radius:12px;background:#eff6ff;border:1px solid #93c5fd;font-family:system-ui,sans-serif;font-size:12px;";
    box.innerHTML = savedSsId ? `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <b style="color:#1e40af;">✅ Google Drive Mitra Aktif (${savedNama || "Usaha Mitra"})</b><br>
          <small style="color:#475569;">Database 17 tab tersimpan pribadi di Google Drive Anda.</small>
        </div>
        <a href="${sheetUrl}" target="_blank" style="background:#1d4ed8;color:#fff;text-decoration:none;padding:6px 10px;border-radius:8px;font-weight:700;font-size:11px;white-space:nowrap;">📂 Buka Sheets</a>
      </div>` : `
      <b style="color:#1e3a8a;font-size:13px;">🚀 Aktivasi Otomatis Google Drive Pribadi (1-Klik)</b>
      <p style="margin:4px 0 8px;color:#334155;">Buat database 17 tab langsung di Google Drive akun Anda sendiri tanpa coding:</p>
      <div style="display:flex;gap:6px;">
        <input id="inpNamaUsahaAuto" placeholder="Ketik Nama Usaha Anda..." style="flex:1;padding:8px;border:1px solid #93c5fd;border-radius:8px;font-size:12px;">
        <button type="button" id="btnBuatDrive1Klik" style="background:#1d4ed8;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;">⚡ Aktifkan Drive</button>
      </div>
      <div id="statusAutoDrive" style="margin-top:6px;font-size:11px;color:#1e40af;"></div>`;

    const main = document.querySelector("main, .container, form") || document.body;
    main.parentNode.insertBefore(box, main);

    const btn = document.getElementById("btnBuatDrive1Klik");
    if (btn) {
      btn.onclick = async () => {
        const nama = (document.getElementById("inpNamaUsahaAuto").value || "").trim();
        if (!nama) return alert("Silakan ketik Nama Usaha Anda terlebih dahulu.");
        let masterUrl = getMasterGasUrl();
        if (!masterUrl) {
          masterUrl = (prompt("Tempelkan URL Web App (/exec) Master satu kali saja:") || "").trim().split("?")[0];
          if (!masterUrl) return;
          localStorage.setItem("mitra_master_gas", masterUrl);
        }

        const st = document.getElementById("statusAutoDrive");
        btn.disabled = true;
        btn.textContent = "⏳ Membuat 17 Tab...";
        st.textContent = "Menghubungkan ke Google Drive Anda (izinkan akses jika diminta Google)...";

        try {
          const url = masterUrl + "?action=initMitraDrive&namaBisnis=" + encodeURIComponent(nama);
          const res = await fetch(url);
          const j = await res.json();
          if (j && j.status === "ok" && j.ssId) {
            localStorage.setItem("mitra_drive_ss_id", j.ssId);
            localStorage.setItem("mitra_nama_bisnis", nama);
            localStorage.setItem("sg_pribadi_url", masterUrl + "?ssId=" + j.ssId);
            alert("Berhasil! File '" + j.namaFile + "' (17 tab) telah dibuat otomatis di Google Drive Anda.");
            location.reload();
          } else {
            throw new Error("Gagal membuat file.");
          }
        } catch (err) {
          btn.disabled = false;
          btn.textContent = "⚡ Aktifkan Drive";
          st.innerHTML = "Jika muncul popup izin Google, silakan klik <b>Lanjutkan / Izinkan</b> lalu klik tombol lagi.";
          window.open(masterUrl + "?action=initMitraDrive&namaBisnis=" + encodeURIComponent(nama), "_blank");
        }
      };
    }
  }

  tangkapMagicLink();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasangPanelAutoDrive);
  else pasangPanelAutoDrive();
})();
