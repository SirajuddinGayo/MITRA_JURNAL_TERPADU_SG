/* setup-mitra.js Bagian 1 - Konfigurasi Bisnis, Branding & Unit Usaha Dinamis */
window.MITRA_CFG = {
  LS_KEY: "mitra_jurnal_cfg_v1",
  get: function () {
    try {
      const d = JSON.parse(localStorage.getItem(this.LS_KEY) || "null");
      if (d && Array.isArray(d.units) && d.units.length) return d;
    } catch (e) {}
    return {
      namaBisnis: localStorage.getItem("mitra_nama_bisnis") || "",
      gasUrl: localStorage.getItem("sg_pribadi_url") || localStorage.getItem("gasUrl") || "",
      units: ["Usaha-1", "Usaha-2", "Proyek", "Pribadi"]
    };
  },
  save: function (cfg) {
    localStorage.setItem(this.LS_KEY, JSON.stringify(cfg));
    localStorage.setItem("mitra_nama_bisnis", cfg.namaBisnis || "");
    if (cfg.gasUrl) {
      localStorage.setItem("sg_pribadi_url", cfg.gasUrl);
      localStorage.setItem("sirgayo_gas_url", cfg.gasUrl);
      localStorage.setItem("gasUrl", cfg.gasUrl);
    }
  },
  inisial: function (nama) {
    const p = (nama || "Jurnal Mitra").trim().split(/\s+/);
    return (p.length >= 2 ? p[0][0] + p[1][0] : (p[0] || "JM").slice(0, 2)).toUpperCase();
  },
  terapkanUI: function () {
    const cfg = this.get();
    const label = cfg.namaBisnis || "Mitra";
    const ini = this.inisial(cfg.namaBisnis);

    if (/SirGayo/i.test(document.title)) document.title = document.title.replace(/SirGayo/gi, label);
    document.querySelectorAll("h1, h2").forEach(el => {
      if (/SirGayo/i.test(el.textContent)) el.textContent = el.textContent.replace(/SirGayo/gi, label);
      if (/Coffee, Marinasi, Deplafon/i.test(el.textContent)) el.textContent = "Master BOM & HPP Produk";
    });

    const logo = document.getElementById("appLogo");
    if (logo && logo.dataset.ini !== ini) {
      const c = document.createElement("canvas");
      c.width = 128; c.height = 128;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#0f766e"; ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "bold 42px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(ini, 64, 66);
      logo.src = c.toDataURL("image/png");
      logo.dataset.ini = ini;
    }

    const ov = document.getElementById("sgWelcomeOverlay");
    if (ov) {
      const h2 = ov.querySelector("h2");
      const badge = ov.querySelector("div > div > div");
      if (h2 && /SirGayo/i.test(h2.textContent)) h2.textContent = "Sistem Terpadu " + label;
      if (badge && badge.textContent.trim() === "SG") badge.textContent = ini;
      ov.querySelectorAll("p").forEach(p => {
        if (/SirGayo/i.test(p.textContent)) p.innerHTML = p.innerHTML.replace(/SirGayo/gi, label);
      });
    }
  }
};


/* setup-mitra.js Bagian 2 - Manajemen Unit Usaha Dinamis & Layar Setup Mitra */
(function () {
  const M = window.MITRA_CFG;
  if (!M) return;

  function bangunUnitDinamis() {
    const units = M.get().units;

    const barIdx = document.getElementById("barPilEntitas");
    if (barIdx) {
      const akt = window.filterEntitasAtas || "Semua";
      const sig = units.join("|") + "::" + akt;
      if (barIdx.dataset.sig !== sig) {
        barIdx.dataset.sig = sig;
        barIdx.innerHTML = `<button type="button" class="pil-ent ${akt === "Semua" ? "aktif" : ""}" data-ent="Semua" onclick="pilihEntitasCepat('Semua')">Semua Usaha</button>` +
          units.map(u => `<button type="button" class="pil-ent ${akt === u ? "aktif" : ""}" data-ent="${u}" onclick="pilihEntitasCepat('${u.replace(/'/g, "\\'")}')">${u}</button>`).join("");
      }
    }

    const selEnt = document.getElementById("inpEntitas");
    if (selEnt) {
      const sig = units.join("|");
      if (selEnt.dataset.sig !== sig) {
        const lama = selEnt.value;
        selEnt.dataset.sig = sig;
        selEnt.innerHTML = units.map(u => `<option value="${u}">${u}</option>`).join("");
        if (units.includes(lama)) selEnt.value = lama;
      }
    }

    const boxSub = document.getElementById("boxSubProyek");
    const barProyek = document.getElementById("barPilProyek");
    const selProyek = document.getElementById("selProyekCepat");
    const isProyek = /proyek/i.test((selEnt && selEnt.value) || window.filterEntitasAtas || "");
    if (boxSub) boxSub.style.display = isProyek ? "block" : "none";
    if (barProyek && selProyek) {
      const isFilterProyek = /proyek/i.test(window.filterEntitasAtas || "");
      barProyek.style.display = isFilterProyek ? "block" : "none";
      const lbl = barProyek.querySelector("label");
      if (lbl) lbl.textContent = "Pilih / Ketik Sub-Proyek (Proyek-1, Proyek-2, dst.):";
      if (isFilterProyek && typeof dbTx !== "undefined") {
        const setP = new Set(["Proyek-1", "Proyek-2"]);
        dbTx.forEach(t => {
          if (/proyek/i.test(t.entitas || "")) {
            const m = String(t.keterangan || "").match(/^\[([^\]]+)\]/);
            if (m && m[1]) setP.add(m[1].trim());
          }
        });
        const curV = selProyek.value;
        selProyek.innerHTML = `<option value="">-- Semua Sub-Proyek --</option>` +
          Array.from(setP).map(p => `<option value="${p}">${p}</option>`).join("");
        if (curV) selProyek.value = curV;
      }
    }

    const filterLap = document.getElementById("filterEntitas");
    if (filterLap) {
      const cur = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
      const sig = units.join("|") + "::" + cur;
      if (filterLap.dataset.sig !== sig) {
        filterLap.dataset.sig = sig;
        filterLap.innerHTML = `<button class="pil ${cur === "ALL" ? "aktif" : ""}" data-ent="ALL">Semua Usaha</button>` +
          units.map(u => `<button class="pil ${cur === u ? "aktif" : ""}" data-ent="${u}">${u}</button>`).join("");
        filterLap.querySelectorAll(".pil").forEach(btn => {
          btn.onclick = () => {
            filterLap.querySelectorAll(".pil").forEach(b => b.classList.remove("aktif"));
            btn.classList.add("aktif");
            window.entitasAktif = btn.dataset.ent;
            if (typeof hitungLaporan === "function") hitungLaporan();
            if (typeof renderStokDanBom === "function") renderStokDanBom();
          };
        });
      }
    }

    const tabsGudang = document.getElementById("tabs");
    if (tabsGudang && !tabsGudang.dataset.mitraClean) {
      tabsGudang.dataset.mitraClean = "1";
      const bisnisUnits = units.filter(u => !/^pribadi$/i.test(u));
      tabsGudang.innerHTML = `<button class="pil aktif" data-u="ALL">Semua Bahan</button>` +
        bisnisUnits.map(u => `<button class="pil" data-u="ALL">${u}</button>`).join("");
    }
  }

  window.bukaSetupMitra = function () {
    const lama = document.getElementById("modalSetupMitra");
    if (lama) lama.remove();
    const cfg = M.get();
    let tempUnits = [...cfg.units];

    const ov = document.createElement("div");
    ov.id = "modalSetupMitra";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:99998;display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;font-family:system-ui,sans-serif;";
    ov.innerHTML = `<div style="background:#fff;border-radius:16px;padding:18px;width:100%;max-width:440px;box-shadow:0 20px 40px rgba(0,0,0,.3);">
      <h3 style="margin:0 0 6px;color:#0f766e;font-size:16px;">⚙️ Pengaturan Aplikasi Mitra</h3>
      <p style="margin:0 0 12px;font-size:12px;color:#475569;">Atur nama bisnis, koneksi Google Drive/Sheets mitra, dan unit usaha.</p>
      <div style="margin-bottom:10px;">
        <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:4px;">1. Nama Bisnis Mitra</label>
        <input type="text" id="mNamaBisnis" value="${cfg.namaBisnis}" placeholder="Contoh: Berkah Jaya Group" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;">
      </div>
      <div style="margin-bottom:10px;">
        <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:4px;">2. URL Web App Google Apps Script Mitra</label>
        <input type="text" id="mGasUrl" value="${cfg.gasUrl}" placeholder="https://google.com" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;">
      </div>
      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:4px;">3. Daftar Unit Usaha & Proyek</label>
        <div id="mUnitList" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;"></div>
        <div style="display:flex;gap:6px;">
          <input type="text" id="mUnitBaru" placeholder="Tambah unit (mis. Usaha-3)" style="flex:1;padding:8px;border:1px solid #94a3b8;border-radius:8px;font-size:12px;">
          <button type="button" id="mBtnAddUnit" style="padding:8px 12px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">+ Tambah</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" id="mBtnSimpan" style="flex:1;padding:10px;background:#0f766e;color:#fff;border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;">💾 Simpan Pengaturan</button>
        <button type="button" id="mBtnTutup" style="padding:10px 14px;background:#e2e8f0;color:#334155;border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;">Tutup</button>
      </div>
    </div>`;
    document.body.appendChild(ov);

    function renderChips() {
      const box = document.getElementById("mUnitList");
      box.innerHTML = tempUnits.map((u, i) => `<span style="display:inline-flex;align-items:center;gap:5px;background:#f0fdfa;border:1px solid #0f766e;color:#0f766e;padding:4px 9px;border-radius:99px;font-size:12px;font-weight:700;">${u}${tempUnits.length > 1 ? `<button type="button" data-del="${i}" style="border:none;background:none;color:#dc2626;font-weight:800;cursor:pointer;padding:0 2px;">✕</button>` : ""}</span>`).join("");
      box.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = () => { tempUnits.splice(Number(b.dataset.del), 1); renderChips(); };
      });
    }
    renderChips();

    document.getElementById("mBtnAddUnit").onclick = () => {
      const inp = document.getElementById("mUnitBaru");
      const val = inp.value.trim();
      if (val && !tempUnits.includes(val)) { tempUnits.push(val); renderChips(); }
      inp.value = "";
    };
    document.getElementById("mBtnSimpan").onclick = () => {
      const baru = {
        namaBisnis: document.getElementById("mNamaBisnis").value.trim(),
        gasUrl: document.getElementById("mGasUrl").value.trim(),
        units: tempUnits.length ? tempUnits : ["Usaha-1", "Proyek", "Pribadi"]
      };
      M.save(baru);
      if (typeof window.gasUrl !== "undefined") window.gasUrl = baru.gasUrl;
      ov.remove();
      M.terapkanUI();
      bangunUnitDinamis();
      if (baru.gasUrl && typeof tarikMasterData === "function") tarikMasterData();
      alert("✅ Pengaturan Mitra berhasil disimpan!");
    };
    document.getElementById("mBtnTutup").onclick = () => ov.remove();
  };

  window.bukaPengaturan = window.bukaSetupMitra;
  window.openSettings = window.bukaSetupMitra;

  function jalankan() {
    M.terapkanUI();
    bangunUnitDinamis();
    const cfg = M.get();
    if (!cfg.namaBisnis && !cfg.gasUrl && !sessionStorage.getItem("mitra_prompted")) {
      sessionStorage.setItem("mitra_prompted", "1");
      setTimeout(window.bukaSetupMitra, 400);
    }
  }

  setInterval(() => { M.terapkanUI(); bangunUnitDinamis(); }, 500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", jalankan);
  else jalankan();
})();
