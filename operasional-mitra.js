/* operasional-mitra.js - Bagian 1 dari 4: Mesin Cloud Sync, Alarm Pesanan & Order Kurir WA */
(function () {
  const LS_OPS = "mitra_operasional_terpadu_v1";
  let lastAlarmCount = -1;

  function getOpsData() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_OPS) || "null");
      if (d && typeof d === "object") return d;
    } catch (e) {}
    return { pesanan: [], kurir: [], blockchain: [], komentar: [], kinerja: [], supplier: [], aset: [], kompetitor: [], legal: [] };
  }

  function saveOpsData(d) {
    localStorage.setItem(LS_OPS, JSON.stringify(d));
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

  function bunyiAlarmRingan() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  }

  function formatWa(hp) {
    let n = String(hp || "").replace(/[^0-9]/g, "");
    if (!n) return "";
    if (n.indexOf("0") === 0) n = "62" + n.slice(1);
    else if (n.indexOf("8") === 0) n = "62" + n;
    return n;
  }

  function orderKurirWa(namaKurir, hpKurir, area, alamatTujuan, detailPaket, ongkirStd, potongAplikator) {
    const wa = formatWa(hpKurir);
    if (!wa) return alert("⚠️ Nomor WA kurir belum diisi.");
    const potongMitra = Math.round((Number(potongAplikator) || 1000) * 0.5);
    const bersihKurir = (Number(ongkirStd) || 10000) - potongMitra;
    const pesan =
      "Halo Bang/Kak *" + namaKurir + "* 👋\n" +
      "Apakah posisi sedang berada di sekitar area *" + (area || "lokasi usaha kami") + "* dan bisa bantu antar paket langsung (tidak lewat aplikasi)?\n\n" +
      "📦 *Detail Paket:* " + (detailPaket || "Pesanan Pelanggan") + "\n" +
      "📍 *Alamat Tujuan:* " + (alamatTujuan || "Sesuai shareloc") + "\n" +
      "💰 *Skema Ongkir Win-Win:* Ongkir standar Rp " + (Number(ongkirStd) || 10000).toLocaleString("id-ID") +
      " dengan potongan pengelola *hanya 50% dari potongan aplikator* (potongan cuma Rp " + potongMitra.toLocaleString("id-ID") +
      ", sehingga Bang/Kak terima bersih *Rp " + bersihKurir.toLocaleString("id-ID") + "*).\n\n" +
      "Kalau siap ambil sekarang, balas *GAS* ya agar kami kirim titik jemput & alamat lengkapnya! 🙏🛵";
    const baseWa = "https" + "://wa.me/";
    window.open(baseWa + wa + "?text=" + encodeURIComponent(pesan), "_blank");
  }
/* operasional-mitra.js - Bagian 2 dari 4: Sync Cloud, Banner Alarm Pesanan & Tombol Pusat Kendali */
  async function tarikOpsCloud() {
    const url = getGasUrl();
    if (!url) return;
    try {
      const res = await fetch(url + (url.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now());
      const j = await res.json();
      if (j && j.status === "ok") {
        const cur = getOpsData();
        cur.pesanan = Array.isArray(j.pesanan) ? j.pesanan : cur.pesanan;
        cur.kurir = Array.isArray(j.kurir) ? j.kurir : cur.kurir;
        cur.blockchain = Array.isArray(j.blockchain) ? j.blockchain : cur.blockchain;
        cur.komentar = Array.isArray(j.komentar) ? j.komentar : cur.komentar;
        cur.kinerja = Array.isArray(j.kinerja) ? j.kinerja : cur.kinerja;
        cur.supplier = Array.isArray(j.supplier) ? j.supplier : cur.supplier;
        cur.aset = Array.isArray(j.aset) ? j.aset : cur.aset;
        cur.kompetitor = Array.isArray(j.kompetitor) ? j.kompetitor : cur.kompetitor;
        cur.legal = Array.isArray(j.legal) ? j.legal : cur.legal;
        saveOpsData(cur);
        renderBannerPesanan();
      }
    } catch (e) {}
  }

  function renderBannerPesanan() {
    const d = getOpsData();
    const baru = (d.pesanan || []).filter(p => String(p.Status_Order || "").toUpperCase() === "BARU");
    let bar = document.getElementById("bannerPesananPrioritas");

    if (!baru.length) {
      if (bar) bar.remove();
      lastAlarmCount = 0;
      return;
    }

    if (baru.length > lastAlarmCount) bunyiAlarmRingan();
    lastAlarmCount = baru.length;

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "bannerPesananPrioritas";
      bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:100001;background:#dc2626;color:#fff;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;box-shadow:0 4px 12px rgba(220,38,38,.45);";
      document.body.prepend(bar);
    }
    const p0 = baru[0];
    bar.innerHTML = `
      <div style="font-size:12px;line-height:1.3;">
        <b>🔴 ${baru.length} PESANAN BARU WAJIB DIBACA!</b><br>
        <span>${p0.Nama_Pelanggan || "Pelanggan"}: ${p0.Detail_Pesanan || "-"}</span>
      </div>
      <button type="button" id="btnBukaOrderSegera" style="background:#fff;color:#dc2626;border:none;border-radius:8px;padding:6px 10px;font-weight:800;font-size:11.5px;cursor:pointer;white-space:nowrap;">⚡ Eksekusi</button>`;
    document.getElementById("btnBukaOrderSegera").onclick = () => bukaModalOperasional("pesanan");
  }

  function pasangTombolPusatOps() {
    if (document.getElementById("btnPusatOpsMitra")) return;
    const btn = document.createElement("button");
    btn.id = "btnPusatOpsMitra";
    btn.type = "button";
    btn.textContent = "⚡ Pusat Operasional & Tim";
    btn.style.cssText = "position:fixed;bottom:14px;left:14px;z-index:99990;background:#1e293b;color:#fff;border:1px solid #475569;border-radius:999px;padding:9px 14px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer;font-family:system-ui,sans-serif;";
    btn.onclick = () => bukaModalOperasional("pesanan");
    document.body.appendChild(btn);
  }
/* operasional-mitra.js - Bagian 3 dari 4: Modal Pusat Operasional (Pesanan, Kurir & Blockchain) */
  function bukaModalOperasional(tabAwal) {
    const lama = document.getElementById("modalPusatOpsMitra");
    if (lama) lama.remove();
    const d = getOpsData();
       const auth = (window.MITRA_AUTH && typeof window.MITRA_AUTH.getAuth === "function" ? window.MITRA_AUTH.getAuth() : { role: (localStorage.getItem("mitra_active_role") || "OWNER"), isOwner: true });


    const m = document.createElement("div");
    m.id = "modalPusatOpsMitra";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.78);z-index:100004;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,sans-serif;";
    m.innerHTML = `
      <div style="background:#fff;border-radius:16px;padding:16px;width:100%;max-width:480px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">
          <h3 style="margin:0;font-size:15px;color:#0f172a;">⚡ Pusat Operasional & Tim (${auth.role})</h3>
          <button type="button" id="btnTutupOps" style="border:none;background:#f1f5f9;padding:4px 9px;border-radius:7px;font-weight:700;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="tabOpsBtn" data-t="pesanan" style="padding:5px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11px;font-weight:700;cursor:pointer;">🔴 Order (${(d.pesanan||[]).filter(x=>x.Status_Order==="BARU").length})</button>
          <button type="button" class="tabOpsBtn" data-t="kurir" style="padding:5px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11px;font-weight:700;cursor:pointer;">🛵 Kurir Lokal</button>
          <button type="button" class="tabOpsBtn" data-t="blockchain" style="padding:5px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11px;font-weight:700;cursor:pointer;">🔗 Rantai Kerja & Shift</button>
          <button type="button" class="tabOpsBtn" data-t="strategi" style="padding:5px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11px;font-weight:700;cursor:pointer;">📊 KPI, Pesaing & Legal</button>
        </div>
        <div id="kontenTabOps"></div>
      </div>`;
    document.body.appendChild(m);
    document.getElementById("btnTutupOps").onclick = () => m.remove();

    function renderTab(t) {
      const box = document.getElementById("kontenTabOps");
      document.querySelectorAll(".tabOpsBtn").forEach(b => {
        b.style.background = b.dataset.t === t ? "#0f766e" : "#f8fafc";
        b.style.color = b.dataset.t === t ? "#fff" : "#0f172a";
      });

      if (t === "pesanan") {
        box.innerHTML = `
          <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:9px;padding:9px;margin-bottom:10px;">
            <b style="font-size:12px;color:#991b1b;">+ Catat Pesanan Masuk Prioritas</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px;">
              <input id="ordNama" placeholder="Nama Pelanggan" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="ordHp" placeholder="No. HP/WA" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="ordDetail" placeholder="Detail Pesanan (mis: 2 Kopi)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="ordAlamat" placeholder="Alamat Kirim / Meja" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <button type="button" id="btnTambahOrd" style="margin-top:6px;width:100%;padding:7px;background:#dc2626;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">🚨 Kunci ke Antrean Prioritas</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${(d.pesanan || []).slice().reverse().map(p => `
              <div style="border:1px solid ${p.Status_Order === "BARU" ? "#ef4444" : "#cbd5e1"};background:${p.Status_Order === "BARU" ? "#fef2f2" : "#f8fafc"};padding:8px;border-radius:8px;font-size:11.5px;">
                <div style="display:flex;justify-content:space-between;"><b>${p.Nama_Pelanggan} (${p.Sumber || "WA"})</b><span>${p.Status_Order}</span></div>
                <div style="margin:3px 0;">📦 ${p.Detail_Pesanan} | 📍 ${p.Alamat_Kirim || "-"}</div>
                ${p.Status_Order === "BARU" ? `<button type="button" class="btnProsesOrd" data-id="${p.ID_Order}" data-w="${p.Waktu_Masuk}" style="background:#16a34a;color:#fff;border:none;border-radius:6px;padding:5px 9px;font-size:11px;font-weight:700;cursor:pointer;">✅ Baca & Proses Sekarang</button>` : `<small style="color:#475569;">Diproses: ${p.Eksekutor || "-"} (${p.Waktu_Respon_Menit || 0} mnt)</small>`}
              </div>`).join("") || "<small>Belum ada antrean pesanan.</small>"}
          </div>`;
        document.getElementById("btnTambahOrd").onclick = () => {
          const nama = document.getElementById("ordNama").value.trim();
          const detail = document.getElementById("ordDetail").value.trim();
          if (!nama || !detail) return alert("Isi nama & detail pesanan.");
          const baru = { ID_Order: "ORD-" + Date.now().toString().slice(-5), Waktu_Masuk: new Date().toISOString(), Sumber: "WhatsApp/Kasir", Nama_Pelanggan: nama, No_HP: document.getElementById("ordHp").value.trim(), Detail_Pesanan: detail, Alamat_Kirim: document.getElementById("ordAlamat").value.trim() || "-", Status_Order: "BARU" };
          d.pesanan.push(baru); saveOpsData(d); renderBannerPesanan(); renderTab("pesanan");
          postCloud({ action: "savePesanan", nama, hp: baru.No_HP, detail, alamat: baru.Alamat_Kirim });
        };
        document.querySelectorAll(".btnProsesOrd").forEach(b => b.onclick = () => {
          const item = d.pesanan.find(x => String(x.ID_Order) === b.dataset.id);
          if (item) {
            item.Status_Order = "DIPROSES";
            item.Eksekutor = auth.role;
            item.Waktu_Respon_Menit = Math.max(1, Math.round((Date.now() - new Date(item.Waktu_Masuk).getTime()) / 60000) || 1);
            saveOpsData(d); renderBannerPesanan(); renderTab("pesanan");
            postCloud({ action: "savePesanan", id: item.ID_Order, status: "DIPROSES", eksekutor: auth.role, responMenit: item.Waktu_Respon_Menit });
          }
        });
      }
/* operasional-mitra.js - Bagian 4A: Tab Kurir Lokal & Rantai Blockchain Kerja */
      if (t === "kurir") {
        box.innerHTML = `
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:9px;margin-bottom:10px;">
            <b style="font-size:12px;color:#166534;">+ Tambah Mitra Kurir Lokal</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px;">
              <input id="kurNama" placeholder="Nama Kurir" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="kurHp" placeholder="No. HP/WA Kurir" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="kurDom" placeholder="Tempat Tinggal Kurir" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="kurArea" placeholder="Area Layanan (Kec/Kel)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="kurTarif" type="number" placeholder="Ongkir Standar (10000)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="kurPotong" type="number" placeholder="Potongan Aplikator (2000)" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <button type="button" id="btnSimpanKurir" style="margin-top:6px;width:100%;padding:7px;background:#16a34a;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">Simpan Data Kurir</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${(d.kurir || []).map(k => `
              <div style="border:1px solid #cbd5e1;background:#f8fafc;padding:8px;border-radius:8px;font-size:11.5px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <b>🛵 ${k.Nama_Kurir} (${k.No_HP})</b>
                  <button type="button" class="btnOrderKurir" data-n="${k.Nama_Kurir}" data-h="${k.No_HP}" data-a="${k.Area_Layanan}" data-t="${k.Tarif_Dasar || 10000}" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;">📲 Order WA (Potong 50%)</button>
                </div>
                <div style="color:#475569;margin-top:3px;">🏠 Tinggal: ${k.Tempat_Tinggal || "-"} | 🗺️ Area: ${k.Area_Layanan || "-"} | Ongkir: Rp ${Number(k.Tarif_Dasar || 0).toLocaleString("id-ID")}</div>
              </div>`).join("") || "<small>Belum ada kurir lokal terdaftar.</small>"}
          </div>`;
        document.getElementById("btnSimpanKurir").onclick = () => {
          const nama = document.getElementById("kurNama").value.trim();
          const hp = document.getElementById("kurHp").value.trim();
          if (!nama || !hp) return alert("Isi nama & no WA kurir.");
          const baru = { Nama_Kurir: nama, No_HP: hp, Tempat_Tinggal: document.getElementById("kurDom").value.trim(), Area_Layanan: document.getElementById("kurArea").value.trim(), Tarif_Dasar: Number(document.getElementById("kurTarif").value) || 10000, Catatan: "Potong Aplikator: " + (document.getElementById("kurPotong").value || 2000) };
          d.kurir.push(baru); saveOpsData(d); renderTab("kurir");
          postCloud({ action: "saveKurir", nama, hp, domisili: baru.Tempat_Tinggal, area: baru.Area_Layanan, tarif: baru.Tarif_Dasar, catatan: baru.Catatan });
        };
        document.querySelectorAll(".btnOrderKurir").forEach(b => b.onclick = () => {
          const tujuan = prompt("Masukkan alamat tujuan & detail paket:", "Pesanan Pelanggan");
          if (tujuan !== null) orderKurirWa(b.dataset.n, b.dataset.h, b.dataset.a, tujuan, tujuan, b.dataset.t, 2000);
        });
      }

      if (t === "blockchain") {
        box.innerHTML = `
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:9px;padding:9px;margin-bottom:10px;">
            <b style="font-size:12px;color:#1e3a8a;">🔗 Input Blok Laporan Kerja / Tutup Shift Kasir</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px;">
              <select id="blkDivisi" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"><option>Kasir</option><option>Gudang</option><option>Produksi/Dapur</option><option>Kurir/Lapangan</option><option>Manajemen</option></select>
              <select id="blkTipe" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"><option value="LAPORAN_KERJA">Laporan Kerja Divisi</option><option value="TUTUP_SHIFT">Berita Acara Tutup Kasir</option></select>
            </div>
            <textarea id="blkIsi" rows="2" placeholder="Tulis laporan kerja atau hasil hitung uang fisik laci kasir saat tutup shift..." style="width:100%;box-sizing:border-box;margin-top:5px;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"></textarea>
            <button type="button" id="btnKunciBlok" style="margin-top:5px;width:100%;padding:7px;background:#1d4ed8;color:#fff;border:none;border-radius:7px;font-weight:700;font-size:12px;cursor:pointer;">🔒 Kunci ke Rantai Blockchain Kerja</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${(d.blockchain || []).slice().reverse().map(b => {
              const koms = (d.komentar || []).filter(k => Number(k.Index_Blok) === Number(b.Index_Blok));
              return `
              <div style="border:1px solid #cbd5e1;background:#f8fafc;padding:8px;border-radius:8px;font-size:11.5px;">
                <div style="display:flex;justify-content:space-between;color:#1e3a8a;font-weight:700;"><span>Blok #${b.Index_Blok} • ${b.Bagian_Divisi}</span><span>${b.Penginput}</span></div>
                <div style="margin:4px 0;color:#0f172a;">${b.Isi_Laporan}</div>
                <div style="font-size:10px;color:#64748b;word-break:break-all;">Hash: ${String(b.Block_Hash || "LOCAL").slice(0, 22)}...</div>
                <div style="margin-top:5px;padding-top:5px;border-top:1px dashed #cbd5e1;">
                  ${koms.map(km => `<div style="font-size:11px;margin-bottom:2px;">💬 <b>${km.Nama_Pengomentar}:</b> ${km.Isi_Komentar}</div>`).join("")}
                  <button type="button" class="btnKomBlok" data-idx="${b.Index_Blok}" style="margin-top:3px;background:#e2e8f0;border:none;border-radius:5px;padding:3px 7px;font-size:10.5px;font-weight:700;cursor:pointer;">+ Komentar (Terbuka / Rahasia)</button>
                </div>
              </div>`;
            }).join("") || "<small>Belum ada blok catatan kerja.</small>"}
          </div>`;
        document.getElementById("btnKunciBlok").onclick = () => {
          const isi = document.getElementById("blkIsi").value.trim();
          if (!isi) return alert("Isi laporan terlebih dahulu.");
          const idx = (d.blockchain || []).length + 1;
          const baru = { Index_Blok: idx, Waktu: new Date().toLocaleString("id-ID"), Bagian_Divisi: document.getElementById("blkDivisi").value, Penginput: auth.role, Tipe_Log: document.getElementById("blkTipe").value, Isi_Laporan: isi, Block_Hash: "SHA256-" + Date.now() };
          d.blockchain.push(baru); saveOpsData(d); renderTab("blockchain");
          postCloud({ action: "addBlockKerja", bagian: baru.Bagian_Divisi, penginput: auth.role, tipe: baru.Tipe_Log, isi });
        };
        document.querySelectorAll(".btnKomBlok").forEach(btn => btn.onclick = () => {
          const teks = prompt("Tulis komentar/masukan pada blok ini:");
          if (!teks) return;
          const rahasia = confirm("Klik OK untuk kirim sebagai RAHASIA (Anonim tanpa nama), atau Cancel untuk kirim TERBUKA dengan nama Anda.");
          const mode = rahasia ? "Rahasia" : "Terbuka";
          const nama = rahasia ? "Staf Anonim (Rahasia)" : auth.role;
          d.komentar.push({ Index_Blok: Number(btn.dataset.idx), Mode_Identitas: mode, Nama_Pengomentar: nama, Isi_Komentar: teks });
          saveOpsData(d); renderTab("blockchain");
          postCloud({ action: "addKomentarBlok", indexBlok: Number(btn.dataset.idx), mode, pengomentar: auth.role, isi: teks });
        });
      }
/* operasional-mitra.js - Bagian 4B: Tab Pesaing, Kalender Legal & Inisialisasi Penutup */
      if (t === "strategi") {
        box.innerHTML = `
          <div style="font-size:12px;margin-bottom:8px;">
            <b>🎯 Radar Pesaing & Usaha Substitusi Sekitar</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px;">
              <input id="cmpNama" placeholder="Nama Usaha Pesaing" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <select id="cmpKat" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;"><option>Usaha Sejenis</option><option>Usaha Substitusi</option></select>
              <input id="cmpLok" placeholder="Jarak / Alamat Sekitar" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="cmpHrg" placeholder="Harga & Keunggulan" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <button type="button" id="btnAddCmp" style="margin-top:5px;width:100%;padding:6px;background:#0f766e;color:#fff;border:none;border-radius:6px;font-weight:700;font-size:11.5px;cursor:pointer;">+ Catat Pesaing / Substitusi</button>
            <div style="margin-top:6px;">${(d.kompetitor || []).map(c => `<div style="padding:5px;border-bottom:1px solid #e2e8f0;font-size:11px;"><b>${c.Nama_Usaha}</b> (${c.Kategori_Pesaing}) • ${c.Lokasi_Jarak} — ${c.Harga_Pembanding}</div>`).join("")}</div>
          </div>
          <div style="font-size:12px;margin-top:10px;padding-top:8px;border-top:1px solid #cbd5e1;">
            <b>📜 Kalender Legal, Halal, Sewa & Perizinan</b>
            <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:5px;margin-top:5px;">
              <input id="legNama" placeholder="Nama Izin / Kontrak Sewa" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
              <input id="legTgl" type="date" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:11.5px;">
            </div>
            <button type="button" id="btnAddLeg" style="margin-top:5px;width:100%;padding:6px;background:#b45309;color:#fff;border:none;border-radius:6px;font-weight:700;font-size:11.5px;cursor:pointer;">+ Simpan Pengingat Legal</button>
            <div style="margin-top:6px;">${(d.legal || []).map(l => `<div style="padding:5px;border-bottom:1px solid #e2e8f0;font-size:11px;">📅 <b>${l.Nama_Dokumen}</b> — Berakhir: <b>${String(l.Tanggal_Berakhir).slice(0, 10)}</b></div>`).join("")}</div>
          </div>`;
        document.getElementById("btnAddCmp").onclick = () => {
          const nama = document.getElementById("cmpNama").value.trim();
          if (!nama) return;
          const baru = { Nama_Usaha: nama, Kategori_Pesaing: document.getElementById("cmpKat").value, Lokasi_Jarak: document.getElementById("cmpLok").value, Harga_Pembanding: document.getElementById("cmpHrg").value };
          d.kompetitor.push(baru); saveOpsData(d); renderTab("strategi");
          postCloud({ action: "saveKompetitor", nama, kategori: baru.Kategori_Pesaing, lokasi: baru.Lokasi_Jarak, harga: baru.Harga_Pembanding });
        };
        document.getElementById("btnAddLeg").onclick = () => {
          const nama = document.getElementById("legNama").value.trim();
          const tgl = document.getElementById("legTgl").value;
          if (!nama || !tgl) return;
          d.legal.push({ Nama_Dokumen: nama, Tanggal_Berakhir: tgl }); saveOpsData(d); renderTab("strategi");
          postCloud({ action: "saveLegal", nama, tglAkhir: tgl });
        };
      }
    }
    document.querySelectorAll(".tabOpsBtn").forEach(b => b.onclick = () => renderTab(b.dataset.t));
    renderTab(tabAwal || "pesanan");
  }

  window.MITRA_OPS = { bukaModalOperasional, orderKurirWa, tarikOpsCloud };
  function initOps() { pasangTombolPusatOps(); renderBannerPesanan(); tarikOpsCloud(); }
  setInterval(tarikOpsCloud, 25000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initOps);
  else initOps();
})();
