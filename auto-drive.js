/* auto-drive.js - Panel 3 Pilihan Aktivasi Ramah UMKM (Langsung Pakai, File Excel, & Cloud WA) */
(function () {
  const WA_ADMIN = "6281233456699";

  function tangkapMagicLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const gasParam = (params.get("gas") || "").trim();
      if (gasParam && gasParam.indexOf("exec") > 0) {
        localStorage.setItem("sg_pribadi_url", gasParam);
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
    if (document.getElementById("panelAutoDriveMitra")) return;

    const savedUrl = (localStorage.getItem("sg_pribadi_url") || "").trim();
    const sudahTutup = localStorage.getItem("mitra_skip_banner") === "1";
    if ((savedUrl && savedUrl.indexOf("exec") > 0) || sudahTutup) return;

    const waBase = ["https:/", "wa" + "." + "me", WA_ADMIN].join("/");
    const pesanWa = encodeURIComponent("Halo Admin Mitra, mohon bantu buatkan Cloud Google Drive untuk usaha saya. Email Gmail saya: ");

    const box = document.createElement("div");
    box.id = "panelAutoDriveMitra";
    box.style.cssText = "margin:10px auto;max-width:520px;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;font-family:system-ui,sans-serif;font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,0.05);";
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <b style="color:#0f172a;font-size:13px;">👋 Selamat Datang! Pilih Cara Pakai Ternyaman:</b>
        <button type="button" id="btnTutupPilihanMitra" style="border:none;background:#e2e8f0;color:#475569;border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <button type="button" id="btnModeLangsung" style="text-align:left;padding:8px 10px;border-radius:8px;border:1px solid #86efac;background:#f0fdf4;color:#166534;font-size:11.5px;font-weight:700;cursor:pointer;">
          ⚡ 1. Langsung Pakai Sekarang (0 Detik — Tersimpan di HP & Bisa Ekspor CSV)
        </button>
        <a href="./Template_Jurnal_17_Tab.xlsx" download style="text-decoration:none;display:block;padding:8px 10px;border-radius:8px;border:1px solid #93c5fd;background:#eff6ff;color:#1e40af;font-size:11.5px;font-weight:700;">
          📥 2. Unduh File Template Excel 17 Tab (.xlsx) ke HP Anda
        </a>
        <a href="${waBase}?text=${pesanWa}" target="_blank" style="text-decoration:none;display:block;padding:8px 10px;border-radius:8px;border:1px solid #fde047;background:#fefce8;color:#854d0e;font-size:11.5px;font-weight:700;">
          ☁️ 3. Minta Aktivasi Cloud Google Drive Otomatis (Kirim Email via WA)
        </a>
      </div>
    `;

    const main = document.querySelector("main, .container, form") || document.body;
    main.parentNode.insertBefore(box, main);

    const tutup = () => {
      localStorage.setItem("mitra_skip_banner", "1");
      box.remove();
    };
    document.getElementById("btnTutupPilihanMitra").onclick = tutup;
    document.getElementById("btnModeLangsung").onclick = tutup;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasangPanelPilihanMitra);
  else pasangPanelPilihanMitra();
})();
