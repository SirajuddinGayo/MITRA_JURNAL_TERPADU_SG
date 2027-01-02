/* auto-drive.js - Panduan & Pintasan Salin Template 17 Tab (Cara B - BYOD Murni) */
(function () {
  const TEMPLATE_ID = "1qQ0DhaNWHqvyfl8dur30UfG0COtRFjdAoFzW0D2r6i4";

  function pasangPanduanTemplate() {
    if (document.getElementById("panelAutoDriveMitra")) return;
    const savedUrl = (localStorage.getItem("sg_pribadi_url") || "").trim();
    if (savedUrl && savedUrl.indexOf("exec") > 0) return;

    const copyLink = ["https:/", "docs" + "." + "google" + "." + "com", "spreadsheets", "d", TEMPLATE_ID, "copy"].join("/");
    const box = document.createElement("div");
    box.id = "panelAutoDriveMitra";
    box.style.cssText = "margin:10px auto;max-width:520px;padding:12px;border-radius:12px;background:#f0fdf4;border:1px solid #86efac;font-family:system-ui,sans-serif;font-size:12px;";
    box.innerHTML = `
      <b style="color:#166534;font-size:13px;">🔒 Setup Database Pribadi (100% Milik Anda)</b>
      <ol style="margin:6px 0 8px;padding-left:18px;color:#334155;line-height:1.5;">
        <li>Klik tombol di bawah untuk menyalin <b>Template 17 Tab</b> ke Google Drive Anda.</li>
        <li>Buka menu <b>Ekstensi → Apps Script → Terapkan (Web App)</b> & salin URL-nya.</li>
        <li>Tempel URL tersebut di ikon roda gigi (<b>⚙</b>) di bawah ini.</li>
      </ol>
      <a href="${copyLink}" target="_blank" style="display:inline-block;background:#16a34a;color:#fff;text-decoration:none;padding:8px 14px;border-radius:8px;font-weight:800;font-size:12px;">📋 Salin Template ke Google Drive Saya</a>
    `;

    const main = document.querySelector("main, .container, form") || document.body;
    main.parentNode.insertBefore(box, main);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasangPanduanTemplate);
  else pasangPanduanTemplate();
})();
