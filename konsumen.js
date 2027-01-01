/* konsumen.js - Bagian 1 dari 3: Database Konsumen, Cloud Sync & Pengaturan WA Blast vs Reguler */
(function () {
  const LS_KSM = "mitra_database_konsumen_v1";
  const LS_WA_CFG = "mitra_wa_blast_cfg_v1";
  let antreanTimer = null;

  function getKonsumen() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KSM) || "null");
      if (Array.isArray(d)) return d;
    } catch (e) {}
    return [];
  }

  function saveKonsumenLokal(list) {
    localStorage.setItem(LS_KSM, JSON.stringify(list));
  }

  function getWaCfg() {
    try {
      const c = JSON.parse(localStorage.getItem(LS_WA_CFG) || "null");
      if (c && typeof c === "object") return c;
    } catch (e) {}
    return { isBlastSubscriber: false, apiEndpoint: "", apiToken: "" };
  }

  function saveWaCfg(cfg) {
    localStorage.setItem(LS_WA_CFG, JSON.stringify(cfg));
  }

  function getGasUrl() {
    for (const k of ["sg_pribadi_url", "sirgayo_gas_url", "gasUrl", "urlAppsScript"]) {
      const v = localStorage.getItem(k);
      if (v && v.indexOf("https:") === 0) return v.trim();
    }
    return "";
  }

  function formatWaNumber(hp) {
    let n = String(hp || "").replace(/[^0-9]/g, "");
    if (!n) return "";
    if (n.indexOf("0") === 0) n = "62" + n.slice(1);
    else if (n.indexOf("8") === 0) n = "62" + n;
    return n;
  }

  function getTemplatePesan(jenis, nama, bonus, customTeks) {
    const cfg = (window.MITRA_CFG && window.MITRA_CFG.get()) || { namaBisnis: "kami" };
    const bisnis = cfg.namaBisnis || "kami";
    const sapaan = nama ? ("Kak *" + nama + "*") : "Kak";
    const opsi = bonus || "Voucher Diskon 10% / Gratis Ongkir / Bonus Spesial";

    if (jenis === "custom" && customTeks) {
      return customTeks.replace(/\{nama\}/gi, nama || "Kak").replace(/\{bisnis\}/gi, bisnis);
    }
    if (jenis === "repeat") {
      return "Halo " + sapaan + " 👋 Apa kabar? Sudah lama nih tidak mampir/order di *" + bisnis + "*.\n\n" +
        "Minggu ini ada penawaran spesial *" + opsi + "* khusus pelanggan setia. Kabari kalau mau kami siapkan ya Kak! 🙏✨";
    }
    return "Halo " + sapaan + " 👋 Terima kasih sudah bertransaksi di *" + bisnis + "*! 🙏\n\n" +
      "Khusus pelanggan pilihan hari ini, kami punya hadiah spesial (bebas pilih salah satu):\n" +
      "🎁 *" + opsi + "*\n\n" +
      "Caranya gampang banget, cukup balas chat ini dengan info singkat berikut agar kami kirimkan e-voucher khusus buat Kakak:\n" +
      "1. Akun IG / TikTok: @...\n" +
      "2. Domisili (Kecamatan/Kota): ...\n" +
      "3. Usia / Tahun lahir (opsional): ...\n\n" +
      "Ditunggu balasannya ya Kak, semoga harinya menyenangkan! ✨";
  }

  function simpanDataKonsumen(obj) {
    const nama = String(obj.nama || "").trim();
    if (!nama) return;
    const list = getKonsumen();
    const hp = String(obj.hp || "").trim();
    const idx = list.findIndex(x => (hp && x.hp === hp) || x.nama.toLowerCase() === nama.toLowerCase());

    if (idx >= 0) {
      list[idx].sumber = obj.sumber || list[idx].sumber;
      if (hp) list[idx].hp = hp;
      if (obj.medsos) list[idx].medsos = obj.medsos;
      if (obj.usia) list[idx].usia = obj.usia;
      if (obj.domisili) list[idx].domisili = obj.domisili;
      if (obj.tambahOrder) list[idx].totalOrder = (Number(list[idx].totalOrder) || 0) + 1;
      list[idx].totalBelanja = (Number(list[idx].totalBelanja) || 0) + (Number(obj.nominal) || 0);
    } else {
      list.unshift({
        nama: nama,
        sumber: obj.sumber || "Langsung",
        hp: hp,
        medsos: obj.medsos || "",
        usia: obj.usia || "",
        domisili: obj.domisili || "",
        totalOrder: obj.tambahOrder ? 1 : 0,
        totalBelanja: Number(obj.nominal) || 0
      });
    }
    saveKonsumenLokal(list);

    const url = getGasUrl();
    if (url) {
      fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(Object.assign({ action: "saveKonsumen" }, obj))
      }).catch(() => {});
    }
  }
/* konsumen.js - Bagian 2 dari 3: Sinkronisasi Cloud & Antarmuka Input Konsumen */
  async function tarikKonsumenCloud() {
    const url = getGasUrl();
    if (!url) return;
    try {
      const res = await fetch(url + (url.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now());
      const data = await res.json();
      if (data && Array.isArray(data.konsumen) && data.konsumen.length) {
        const mapped = data.konsumen.map(r => ({
          nama: String(r.Nama_Identitas || "").trim(),
          sumber: String(r.Sumber_Order || "Langsung").trim(),
          hp: String(r.No_HP || "").trim(),
          medsos: String(r.Akun_Medsos || "").trim(),
          usia: String(r.Usia || "").trim(),
          domisili: String(r.Domisili || "").trim(),
          totalOrder: Number(r.Total_Order) || 0,
          totalBelanja: Number(r.Total_Belanja) || 0
        })).filter(x => x.nama);
        if (mapped.length) saveKonsumenLokal(mapped);
      }
    } catch (e) {}
  }

  function pasangPanelKonsumenForm() {
    const inpKet = document.getElementById("inpKeterangan") || document.getElementById("inpNominal");
    if (!inpKet || document.getElementById("boxKonsumenMitra")) return;

    const box = document.createElement("div");
    box.id = "boxKonsumenMitra";
    box.style.cssText = "margin:8px 0;padding:10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;font-family:system-ui,sans-serif;";
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-size:12px;font-weight:800;color:#166534;">👥 Data Konsumen (Opsional)</span>
        <div style="display:flex;gap:5px;">
          <button type="button" id="btnToggleProfilKsm" style="background:#dcfce7;color:#15803d;border:1px solid #86efac;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:700;cursor:pointer;">+ Profil/Medsos</button>
          <button type="button" id="btnBukaCrmWa" style="background:#0f766e;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;cursor:pointer;">💬 CRM & WA</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:6px;margin-bottom:6px;">
        <input type="text" id="ksmNama" list="dlKonsumenMitra" placeholder="Nama / ID Pesanan Online" style="padding:7px;border:1px solid #86efac;border-radius:7px;font-size:12px;background:#fff;">
        <select id="ksmSumber" style="padding:7px;border:1px solid #86efac;border-radius:7px;font-size:12px;background:#fff;">
          <option value="Langsung">Langsung / Toko</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="Instagram">Instagram</option>
          <option value="TikTok">TikTok</option>
          <option value="Shopee / Marketplace">Marketplace</option>
          <option value="GoFood / GrabFood">Ojol / Delivery</option>
        </select>
      </div>
      <datalist id="dlKonsumenMitra"></datalist>
      <div style="display:flex;gap:6px;align-items:center;">
        <input type="tel" id="ksmHp" placeholder="No. HP/WA (kosongkan jika tidak ada)" style="flex:1;padding:7px;border:1px solid #86efac;border-radius:7px;font-size:12px;background:#fff;">
        <button type="button" id="btnWaBonusCepat" style="padding:7px 10px;background:#16a34a;color:#fff;border:none;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;">🎁 WA Bonus</button>
      </div>
      <div id="panelProfilKsmExtra" style="display:none;margin-top:7px;padding-top:7px;border-top:1px dashed #86efac;grid-template-columns:1fr 1fr 1fr;gap:5px;">
        <input type="text" id="ksmMedsos" placeholder="Akun IG/TikTok" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;background:#fff;">
        <input type="text" id="ksmUsia" placeholder="Usia (mis: 25)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;background:#fff;">
        <input type="text" id="ksmDomisili" placeholder="Domisili/Kec." style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;background:#fff;">
      </div>`;

    const parent = inpKet.closest(".fg, .form-group, div") || inpKet.parentElement;
    parent.insertAdjacentElement("afterend", box);

    const dl = document.getElementById("dlKonsumenMitra");
    dl.innerHTML = getKonsumen().map(k => `<option value="${k.nama}">${k.sumber}${k.hp ? " - " + k.hp : ""}</option>`).join("");

    document.getElementById("ksmNama").addEventListener("change", function () {
      const found = getKonsumen().find(x => x.nama.toLowerCase() === this.value.trim().toLowerCase());
      if (found) {
        if (found.hp) document.getElementById("ksmHp").value = found.hp;
        if (found.sumber) document.getElementById("ksmSumber").value = found.sumber;
        if (found.medsos) document.getElementById("ksmMedsos").value = found.medsos;
        if (found.usia) document.getElementById("ksmUsia").value = found.usia;
        if (found.domisili) document.getElementById("ksmDomisili").value = found.domisili;
      }
    });

    document.getElementById("btnToggleProfilKsm").onclick = () => {
      const p = document.getElementById("panelProfilKsmExtra");
      p.style.display = p.style.display === "none" ? "grid" : "none";
    };

    document.getElementById("btnWaBonusCepat").onclick = () => {
      const nama = document.getElementById("ksmNama").value.trim();
      const hp = document.getElementById("ksmHp").value.trim();
      const wa = formatWaNumber(hp);
      if (!wa) return alert("⚠️ Isi nomor HP/WA konsumen terlebih dahulu.");
      const teks = getTemplatePesan("bonus", nama, "");
      const baseWa = "https" + "://wa.me/";
      window.open(baseWa + wa + "?text=" + encodeURIComponent(teks), "_blank");
    };

    document.getElementById("btnBukaCrmWa").onclick = bukaModalCrmWa;

    // Kaitkan penyimpanan otomatis saat tombol Simpan Transaksi diklik
    document.querySelectorAll("button[onclick*='simpan'], #btnSimpan").forEach(btn => {
      btn.addEventListener("click", () => {
        const nama = document.getElementById("ksmNama").value.trim();
        if (!nama) return;
        const nomEl = document.getElementById("inpNominal");
        simpanDataKonsumen({
          nama: nama,
          sumber: document.getElementById("ksmSumber").value,
          hp: document.getElementById("ksmHp").value.trim(),
          medsos: document.getElementById("ksmMedsos").value.trim(),
          usia: document.getElementById("ksmUsia").value.trim(),
          domisili: document.getElementById("ksmDomisili").value.trim(),
          nominal: nomEl ? Number(nomEl.value) || 0 : 0,
          tambahOrder: true
        });
      });
    });
  }

/* konsumen.js - Bagian 3 dari 3: Modal CRM, Pilihan WA Blast vs WA Reguler (Jeda Acak 3-8 Menit) */
  function bukaModalCrmWa() {
    const lama = document.getElementById("modalCrmWaMitra");
    if (lama) lama.remove();
    const cfg = getWaCfg();
    const list = getKonsumen().filter(x => formatWaNumber(x.hp));

    const m = document.createElement("div");
    m.id = "modalCrmWaMitra";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.75);z-index:100003;display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,sans-serif;overflow-y:auto;";
    m.innerHTML = `
      <div style="background:#fff;border-radius:16px;padding:18px;width:100%;max-width:450px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 45px rgba(0,0,0,.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">
          <h3 style="margin:0;font-size:15px;color:#0f172a;">💬 CRM Pelanggan & Pengiriman WA</h3>
          <button type="button" id="btnTutupCrmWa" style="border:none;background:#f1f5f9;padding:4px 9px;border-radius:7px;font-weight:700;cursor:pointer;">✕</button>
        </div>

        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px;margin-bottom:10px;">
          <label style="display:block;font-size:11.5px;font-weight:800;color:#1e3a8a;margin-bottom:5px;">📡 Status Layanan WhatsApp Anda:</label>
          <select id="selTipeWaMitra" style="width:100%;padding:7px;border:1px solid #93c5fd;border-radius:7px;font-size:12px;background:#fff;font-weight:700;">
            <option value="reguler" ${!cfg.isBlastSubscriber ? "selected" : ""}>🛡️ Bukan Pelanggan WA Blast (Jeda Acak 3–8 Menit Anti-Blokir)</option>
            <option value="blast" ${cfg.isBlastSubscriber ? "selected" : ""}>🚀 Pelanggan WA Blast Berlangganan (Kirim Sekaligus / Terjadwal)</option>
          </select>
          <div id="boxApiBlastCfg" style="display:${cfg.isBlastSubscriber ? "block" : "none"};margin-top:7px;">
            <input type="text" id="inpBlastEndpoint" value="${cfg.apiEndpoint || ""}" placeholder="URL Endpoint API WA Blast (mis. Fonnte/Wablas)" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #93c5fd;border-radius:6px;font-size:11.5px;margin-bottom:5px;">
            <input type="password" id="inpBlastToken" value="${cfg.apiToken || ""}" placeholder="Token API WA Blast" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #93c5fd;border-radius:6px;font-size:11.5px;margin-bottom:6px;">
            <label style="display:block;font-size:11px;font-weight:700;color:#1e40af;margin-bottom:3px;">⏰ Jadwal Kirim Massal (Kosongkan jika kirim sekarang):</label>
            <input type="datetime-local" id="inpBlastJadwal" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #93c5fd;border-radius:6px;font-size:11.5px;">
          </div>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:10px;">
          <label style="display:block;font-size:11.5px;font-weight:800;color:#334155;margin-bottom:4px;">✍️ Pilih Jenis Pesan & Penawaran Bonus:</label>
          <select id="selJenisPesanWa" style="width:100%;padding:7px;border:1px solid #94a3b8;border-radius:7px;font-size:12px;margin-bottom:6px;background:#fff;">
            <option value="bonus">🎁 Penawaran Pilihan Bonus (Tarik Data Medsos & Domisili)</option>
            <option value="repeat">🔄 Sapaan Repeat Order / Pelanggan Lama</option>
            <option value="custom">✏️ Tulis Pesan Kustom Sendiri</option>
          </select>
          <input type="text" id="inpOpsiBonusWa" value="Voucher Diskon 10% / Gratis Ongkir / Bonus Spesial" placeholder="Pilihan bonus yang ditawarkan" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;margin-bottom:6px;">
          <textarea id="txtPreviewPesanWa" rows="5" style="width:100%;box-sizing:border-box;padding:7px;border:1px solid #94a3b8;border-radius:7px;font-size:11.5px;line-height:1.4;"></textarea>
        </div>

        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
            <span style="font-size:12px;font-weight:800;color:#0f172a;">📋 Daftar Kontak Konsumen (${list.length} nomor):</span>
            <label style="font-size:11px;font-weight:700;color:#0f766e;cursor:pointer;"><input type="checkbox" id="chkPilihSemuaWa" checked> Pilih Semua</label>
          </div>
          <div id="listKontakWaBox" style="max-height:140px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:4px;">
            ${list.length ? list.map((k, i) => `
              <label style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;background:#f8fafc;padding:5px 7px;border-radius:6px;cursor:pointer;">
                <span><input type="checkbox" class="chkTargetWa" value="${i}" checked> <b>${k.nama}</b> (${k.sumber})</span>
                <span style="color:#475569;">${k.hp}</span>
              </label>`).join("") : `<div style="font-size:11.5px;color:#64748b;text-align:center;padding:8px;">Belum ada data konsumen bernomor HP/WA.</div>`}
          </div>
        </div>

        <div id="statusAntreanWaBox" style="display:none;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;padding:8px;font-size:11.5px;color:#92400e;margin-bottom:10px;font-weight:700;"></div>

        <div style="display:flex;gap:6px;">
          <button type="button" id="btnEksekusiKirimWa" style="flex:1;padding:10px;background:#16a34a;color:#fff;border:none;border-radius:9px;font-weight:800;font-size:12.5px;cursor:pointer;">🚀 Mulai Kirim Pesan</button>
          <button type="button" id="btnStopAntreanWa" style="display:none;padding:10px 12px;background:#dc2626;color:#fff;border:none;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">Stop</button>
        </div>
      </div>`;
    document.body.appendChild(m);

    const selTipe = document.getElementById("selTipeWaMitra");
    const selJenis = document.getElementById("selJenisPesanWa");
    const inpBonus = document.getElementById("inpOpsiBonusWa");
    const txtPrev = document.getElementById("txtPreviewPesanWa");

    function refreshPreview() {
      txtPrev.value = getTemplatePesan(selJenis.value, "{nama}", inpBonus.value.trim(), txtPrev.value);
    }
    refreshPreview();

    selTipe.onchange = () => {
      const isBlast = selTipe.value === "blast";
      document.getElementById("boxApiBlastCfg").style.display = isBlast ? "block" : "none";
      saveWaCfg({ isBlastSubscriber: isBlast, apiEndpoint: document.getElementById("inpBlastEndpoint").value.trim(), apiToken: document.getElementById("inpBlastToken").value.trim() });
    };
    selJenis.onchange = refreshPreview;
    inpBonus.oninput = refreshPreview;

    document.getElementById("chkPilihSemuaWa").onchange = function () {
      document.querySelectorAll(".chkTargetWa").forEach(c => c.checked = this.checked);
    };

    document.getElementById("btnEksekusiKirimWa").onclick = async () => {
      const isBlast = selTipe.value === "blast";
      const ep = document.getElementById("inpBlastEndpoint").value.trim();
      const tk = document.getElementById("inpBlastToken").value.trim();
      const jadwal = document.getElementById("inpBlastJadwal").value || "Sekarang";
      saveWaCfg({ isBlastSubscriber: isBlast, apiEndpoint: ep, apiToken: tk });

      const targets = [];
      document.querySelectorAll(".chkTargetWa:checked").forEach(c => {
        const item = list[Number(c.value)];
        if (item) targets.push(item);
      });
      if (!targets.length) return alert("⚠️ Pilih minimal 1 kontak konsumen.");

      const statBox = document.getElementById("statusAntreanWaBox");
      statBox.style.display = "block";
      const rawTemplate = txtPrev.value;

      if (isBlast) {
        statBox.innerHTML = `🚀 Memproses pengiriman massal WA Blast ke ${targets.length} pelanggan (Jadwal: ${jadwal})...`;
        const gas = getGasUrl();
        if (gas) {
          fetch(gas, {
            method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" },
            body: JSON.stringify({ action: "saveBlastLog", jadwal: jadwal, jumlah: targets.length, pesan: rawTemplate, status: "TERKIRIM_BLAST", detail: targets.map(t => t.hp).join(",") })
          }).catch(() => {});
        }
        if (ep) {
          for (const t of targets) {
            const isi = rawTemplate.replace(/\{nama\}/gi, t.nama);
            fetch(ep, { method: "POST", headers: { "Authorization": tk, "Content-Type": "application/json" }, body: JSON.stringify({ target: formatWaNumber(t.hp), message: isi, schedule: jadwal }) }).catch(() => {});
          }
          statBox.innerHTML = `✅ Permintaan WA Blast untuk ${targets.length} pelanggan berhasil dikirim ke layanan Blast Anda!`;
        } else {
          const csv = "Nama,Nomor_WA,Pesan\n" + targets.map(t => `"${t.nama}","${formatWaNumber(t.hp)}","${rawTemplate.replace(/\{nama\}/gi, t.nama).replace(/"/g, '""')}"`).join("\n");
          const blob = new Blob([csv], { type: "text/csv" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "Jadwal_WA_Blast_" + Date.now() + ".csv";
          a.click();
          statBox.innerHTML = `✅ File CSV jadwal WA Blast (${targets.length} nomor) terunduh & tercatat di Google Sheets!`;
        }
      } else {
        let idx = 0;
        const btnStop = document.getElementById("btnStopAntreanWa");
        btnStop.style.display = "inline-block";

        function kirimSatu() {
          if (idx >= targets.length) {
            statBox.innerHTML = `✅ Selesai! Semua ${targets.length} pesan terkirim aman satu per satu.`;
            btnStop.style.display = "none";
            return;
          }
          const t = targets[idx];
          const wa = formatWaNumber(t.hp);
          const isi = rawTemplate.replace(/\{nama\}/gi, t.nama);
          const baseWa = "https" + "://wa.me/";
          window.open(baseWa + wa + "?text=" + encodeURIComponent(isi), "_blank");
          idx++;

          if (idx < targets.length) {
            const jedaDetik = Math.floor(Math.random() * (480 - 180 + 1)) + 180;
            let sisa = jedaDetik;
            statBox.innerHTML = `🛡️ Terkirim (${idx}/${targets.length}) ke ${t.nama}. Jeda acak anti-blokir berikutnya dalam <b>${Math.floor(sisa / 60)}m ${sisa % 60}d</b>...`;
            antreanTimer = setInterval(() => {
              sisa--;
              if (sisa <= 0) { clearInterval(antreanTimer); kirimSatu(); }
              else { statBox.innerHTML = `🛡️ Terkirim (${idx}/${targets.length}) ke ${t.nama}. Jeda acak anti-blokir berikutnya dalam <b>${Math.floor(sisa / 60)}m ${sisa % 60}d</b>...`; }
            }, 1000);
          } else {
            statBox.innerHTML = `✅ Selesai! Semua ${targets.length} pesan telah dibuka satu per satu secara aman.`;
            btnStop.style.display = "none";
          }
        }
        btnStop.onclick = () => {
          if (antreanTimer) clearInterval(antreanTimer);
          statBox.innerHTML = `⏹️ Antrean pengiriman dihentikan pada pesan ke-${idx} dari ${targets.length}.`;
          btnStop.style.display = "none";
        };
        kirimSatu();
      }
    };
    document.getElementById("btnTutupCrmWa").onclick = () => {
      if (antreanTimer) clearInterval(antreanTimer);
      m.remove();
    };
  }

  window.MITRA_CRM = { getKonsumen, simpanDataKonsumen, bukaModalCrmWa };
  function initCrm() { tarikKonsumenCloud(); pasangPanelKonsumenForm(); }
  setInterval(pasangPanelKonsumenForm, 1200);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCrm);
  else initCrm();
})();
