/* navigasi-terpadu.js - Menu Terpadu Ringkas Khusus Layar Laporan */
(function () {
  function rapikanMenuTerpadu() {
    ["btnPusatOpsMitra", "btnKaMitra", "btnKpiMitra"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });

    const isLaporan = location.pathname.toLowerCase().indexOf("laporan") >= 0 || document.title.toLowerCase().indexOf("laporan") >= 0;
    if (!isLaporan) return;
    if (document.getElementById("wrapMenuTerpadu")) return;

    const wrap = document.createElement("div");
    wrap.id = "wrapMenuTerpadu";
    wrap.style.cssText = "position:fixed;top:10px;right:10px;z-index:99995;font-family:system-ui,sans-serif;";
    wrap.innerHTML = `
      <button type="button" id="btnToggleMenuTerpadu" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:11.5px;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.2);">☰ Menu Terpadu</button>
      <div id="dropMenuTerpadu" style="display:none;margin-top:5px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 10px 25px rgba(0,0,0,.2);overflow:hidden;min-width:175px;">
        <button type="button" id="mItemOps" style="display:block;width:100%;text-align:left;padding:9px 12px;border:none;border-bottom:1px solid #f1f5f9;background:#fff;font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">⚡ Pusat Operasional</button>
        <button type="button" id="mItemKa" style="display:block;width:100%;text-align:left;padding:9px 12px;border:none;border-bottom:1px solid #f1f5f9;background:#fff;font-size:12px;font-weight:700;color:#0f766e;cursor:pointer;">💰 Dana Terkunci & Aset</button>
        <button type="button" id="mItemKpi" style="display:block;width:100%;text-align:left;padding:9px 12px;border:none;background:#fff;font-size:12px;font-weight:700;color:#1d4ed8;cursor:pointer;">🏆 KPI & Audit Tim</button>
      </div>`;
    document.body.appendChild(wrap);

    const drop = document.getElementById("dropMenuTerpadu");
    document.getElementById("btnToggleMenuTerpadu").onclick = () => {
      drop.style.display = drop.style.display === "none" ? "block" : "none";
    };
    document.getElementById("mItemOps").onclick = () => {
      drop.style.display = "none";
      if (window.MITRA_OPS) window.MITRA_OPS.bukaModalOperasional("pesanan");
    };
    document.getElementById("mItemKa").onclick = () => {
      drop.style.display = "none";
      if (window.MITRA_KA) window.MITRA_KA.bukaModalKa("dana");
    };
    document.getElementById("mItemKpi").onclick = () => {
      drop.style.display = "none";
      if (window.MITRA_KPI) window.MITRA_KPI.bukaModalKpi("rekap");
    };
  }

  setInterval(rapikanMenuTerpadu, 800);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rapikanMenuTerpadu);
  else rapikanMenuTerpadu();
})();
