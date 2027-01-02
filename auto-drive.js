/* auto-drive.js - Layar Pembuka Mitra Baru: Isi Nama Usaha & 2 Pilihan Penyimpanan */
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
    if (document.getElementById("panelAutoDriveMitra")) return;

    const savedUrl = (localStorage.getItem("sg_pribadi_url") || "").trim();
    const modeSimpan = localStorage.getItem("mitra_mode_simpan") || "";
    const namaTersimpan = (localStorage.getItem("mitra_nama_bisnis") || "").trim();
    if ((savedUrl && savedUrl.indexOf("exec") > 0) || (modeSimpan === "hp" && namaTersimpan)) return;

    const waBase = ["https:/", "wa" + "." + "me", WA_ADMIN].join("/");

    const ov = document.createElement("div");
    ov.id = "panelAutoDriveMitra";
    ov.style.cssText = "position:fixed;inset:0;background:linear-gradient(135deg,#0f172a,#1e3a8a);z-index:100005;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;overflow-y:auto;";
    ov.innerHTML = `
      <div style="background:#ffffff;border-radius:18px;padding:20px 18px;width:100%;max-width:430px;box-shadow:0 20px 45px rgba(0,0,0,.45);">
        <div style="text-align:center;margin-bottom:12px;">
          <div style="font-size:28px;margin-bottom:4px;">🏪</div>
          <h2 style="margin:0;color:#1e3a8a;font-size:17px;">Setup Awal Usaha Mitra</h2>
          <p style="margin:4px 0 0;font-size:11.5px;color:#475569;">Isi nama usaha dan pilih tempat penyimpanan data Anda sebelum masuk.</p>
        </div>

        <div style="margin-bottom:12px;">
          <label style="font-size:12px;font-weight:700;color:#0f172a;display:block;margin-bottom:4px;">1. Nama Usaha Anda:</label>
          <input id="inpNamaUsahaMitra" value="${namaTersimpan}" placeholder="Contoh: Warung Kopi Berkah / Toko Maju" style="width:100%;box-sizing:border-box;padding:10px;border:1.5px solid #94a3b8;border-radius:9px;font-size:13px;font-weight:600;color:#0f172a;">
        </div>

        <label style="font-size:12px;font-weight:700;color:#0f172a;display:block;margin-bottom:6px;">2. Pilih Metode Penyimpanan Data:</label>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <div style="padding:10px;border-radius:10px;border:1px solid #fca5a5;background:#fef2f2;">
            <button type="button" id="btnPilihSimpanHP" style="width:100%;text-align:left;background:#dc2626;color:#fff;border:none;border-radius:8px;padding:9px 11px;font-size:12px;font-weight:800;cursor:pointer;">
              📱 Pilihan 1: Simpan di HP Saja (Langsung Pakai)
            </button>
            <div style="margin-top:6px;font-size:11px;color:#991b1b;line-height:1.4;">
              ⚠️ <b>Catatan & Risiko:</b> Data hanya tersimpan di memori HP ini. Jika HP tereset, hilang, atau data browser terhapus, <b>seluruh catatan akan hilang permanen</b> (wajib rutin tekan tombol <b>📥 CSV</b> untuk cadangan manual).
            </div>
          </div>

          <div style="padding:10px;border-radius:10px;border:1px solid #86efac;background:#f0fdf4;">
            <button type="button" id="btnPilihSimpanDrive" style="width:100%;text-align:left;background:#16a34a;color:#fff;border:none;border-radius:8px;padding:9px 11px;font-size:12px;font-weight:800;cursor:pointer;">
              ☁️ Pilihan 2: Simpan Aman di Google Drive (Rekomendasi)
            </button>
            <div style="margin-top:6px;font-size:11px;color:#166534;line-height:1.4;">
              ✅ Data tersimpan aman di Google Drive pribadi Anda. Ketuk tombol hijau ini untuk terhubung ke <b>WA Admin (081233456699)</b> guna panduan pembuatan template di Drive Anda.
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    const simpanNama = () => {
      const nama = (document.getElementById("inpNamaUsahaMitra").value || "").trim();
      if (!nama) {
        alert("Silakan isi Nama Usaha Anda terlebih dahulu.");
        return "";
      }
      localStorage.setItem("mitra_nama_bisnis", nama);
      if (window.MITRA_CFG && typeof window.MITRA_CFG.save === "function") {
        const cur = window.MITRA_CFG.get();
        cur.namaBisnis = nama;
        window.MITRA_CFG.save(cur);
        window.MITRA_CFG.terapkanUI();
      }
      return nama;
    };

    document.getElementById("btnPilihSimpanHP").onclick = () => {
      const nama = simpanNama();
      if (!nama) return;
      if (confirm("Anda memilih Simpan di HP Saja.\n\nPastikan rutin melakukan cadangan (Ekspor CSV) karena data tidak tersimpan di Google Drive. Lanjutkan?")) {
        localStorage.setItem("mitra_mode_simpan", "hp");
        ov.remove();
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


/* UI Ringkas: Hapus Kotak Non-BOM, Nominal Besar Kontras & Lupa Password Owner */
(function () {
  function rapikanLayarUtama() {
    // 1. Sembunyikan kolom Produk BOM, Qty, dan kotak peringatan kuning Non-BOM
    const selProd = document.getElementById("revProduk");
    if (selProd && selProd.parentElement) selProd.parentElement.style.display = "none";

    const inpQty = document.getElementById("revQty");
    if (inpQty && inpQty.parentElement) inpQty.parentElement.style.display = "none";

    document.querySelectorAll("div, span, p").forEach(el => {
      if (el.children.length <= 2 && /Non-BOM:\s*Tidak\s*memotong/i.test(el.textContent || "")) {
        el.style.display = "none";
      }
    });

    // 2. Perbesar & buat kontras kolom Nominal (Rp)
    const inpNom = document.getElementById("revNominal");
    if (inpNom && !inpNom.dataset.styled) {
      inpNom.dataset.styled = "1";
      if (inpNom.parentElement && inpNom.parentElement.parentElement) {
        inpNom.parentElement.parentElement.style.display = "block";
      }
      inpNom.style.cssText = "width:100%;padding:12px 14px;font-size:22px;font-weight:900;color:#1e3a8a;background:#eff6ff;border:2px solid #2563eb;border-radius:10px;letter-spacing:0.5px;";
      const lblNom = inpNom.parentElement ? inpNom.parentElement.querySelector("label") : null;
      if (lblNom) {
        lblNom.style.cssText = "font-size:13px;font-weight:800;color:#1e3a8a;margin-bottom:5px;display:block;";
        lblNom.textContent = "💰 Nominal Transaksi (Rp)";
      }
    }

    // 3. Tambahkan tombol Lupa Password Owner di layar login
    const btnOwner = document.getElementById("btnLoginOwner");
    if (btnOwner && !document.getElementById("btnLupaPassOwner")) {
      const wrap = document.createElement("div");
      wrap.style.cssText = "margin-top:6px;text-align:right;";
      wrap.innerHTML = `<button type="button" id="btnLupaPassOwner" style="background:none;border:none;color:#1d4ed8;font-size:11.5px;font-weight:700;text-decoration:underline;cursor:pointer;padding:0;">❓ Lupa Password?</button>`;
      btnOwner.parentElement.insertAdjacentElement("afterend", wrap);

      document.getElementById("btnLupaPassOwner").onclick = () => {
        const pilihan = prompt(
          "PEMULIHAN PASSWORD OWNER:\n\n" +
          "• Ketik kode darurat RESET-SG untuk mengembalikan password ke bawaan (abc123)\n" +
          "• Atau ketik WA untuk menghubungi Admin (081233456699)"
        );
        if (!pilihan) return;
        const p = pilihan.trim().toUpperCase();
        if (p === "RESET-SG") {
          localStorage.setItem("mitra_owner_pass_v2", "abc123");
          alert("✅ Password Owner berhasil direset ke: abc123\nSilakan masuk menggunakan password tersebut.");
        } else if (p === "WA") {
          const waLink = ["https:/", "wa" + "." + "me", "6281233456699"].join("/");
          window.open(waLink + "?text=" + encodeURIComponent("Halo Admin, saya lupa password Owner aplikasi Jurnal Usaha Terpadu. Mohon bantuannya."), "_blank");
        } else {
          alert("Kode tidak dikenali. Ketik RESET-SG atau WA.");
        }
      };
    }
  }

  setInterval(rapikanLayarUtama, 400);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rapikanLayarUtama);
  else rapikanLayarUtama();
})();
