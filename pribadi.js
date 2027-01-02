/* pribadi.js Bagian 1 - Master Kategori Pribadi Dinamis & Tebak Pintar Akuntansi/Neraca */
const DEFAULT_MASTER_PRIBADI = {
  keluar: {
    "Bapak": ["Untuk Kesehatan", "Untuk Penampilan", "Untuk Pekerjaan", "Untuk Pergaulan", "Jajan", "Pengeluaran Lainnya"],
    "Ibu": ["Untuk Kesehatan", "Untuk Penampilan", "Untuk Pekerjaan", "Untuk Pergaulan", "Jajan", "Pengeluaran Lainnya"],
    "Anak-1": ["Untuk Karir", "Sekolah / Kuliah", "Les", "Kesehatan", "Keluarganya", "Jajan", "Lainnya"],
    "Anak-2": ["Untuk Karir", "Sekolah / Kuliah", "Les", "Kesehatan", "Keluarganya", "Jajan", "Lainnya"],
    "Anak-3": ["Sekolah", "Les", "Jajan", "Peralatan Sekolah", "Perawatan Tubuh & Wajah", "Baju", "Aksesoris", "Lainnya"],
    "Anak-4": ["Sekolah", "Les", "Jajan", "Peralatan Sekolah", "Perawatan Tubuh & Wajah", "Baju", "Aksesoris", "Lainnya"],
    "Rumah Utama": ["Listrik/Air/Internet", "Perawatan/Perbaikan Rumah", "Pajak/PBB/Iuran", "Perabot/Aset Rumah"],
    "Rumah Kedua": ["Listrik/Air/Internet", "Perawatan/Perbaikan Rumah", "Pajak/PBB/Iuran", "Perabot/Aset Rumah"],
    "Mobil": ["BBM", "Servis/Ganti Oli", "Pajak/STNK/Asuransi", "Parkir/Tol/Cuci"],
    "Motor": ["BBM", "Servis/Ganti Oli", "Pajak/STNK/Asuransi", "Parkir/Cuci"],
    "Transportasi Lainnya": ["Ojol/Taksi", "Bus/Kereta/Tiket", "Ongkos Kirim"],
    "Belanja Dapur": ["Sembako/Beras/Minyak", "Lauk/Sayur/Buah", "Gas/Air Galon", "Kebutuhan Rumah Tangga"]
  },
  masuk: {
    "Bapak": ["Dari Gaji", "Dari Usaha", "Pinjaman", "Bantuan Anak", "Bantuan Keluarga", "Pemasukan Lainnya"],
    "Ibu": ["Dari Gaji", "Dari Usaha", "Pinjaman", "Bantuan Anak", "Bantuan Keluarga", "Pemasukan Lainnya"]
  }
};

window.MASTER_PRIBADI = (function () {
  try {
    const saved = JSON.parse(localStorage.getItem("sg_master_pribadi_v1"));
    if (saved && saved.keluar && saved.masuk) return saved;
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_MASTER_PRIBADI));
})();

window.simpanMasterPribadi = function () {
  localStorage.setItem("sg_master_pribadi_v1", JSON.stringify(window.MASTER_PRIBADI));
};

window.POS_AKUNTANSI_PRIBADI = [
  "Beban Konsumsi & Dapur", "Beban Pendidikan Anak", "Beban Kesehatan Keluarga",
  "Beban Utilitas & Pemeliharaan Rumah", "Beban Transportasi & Kendaraan",
  "Beban Pribadi, Penampilan & Sosial", "Bantuan Keluarga / Prive",
  "Aset Tetap / Peralatan (Neraca)", "Pendapatan Pribadi & Keluarga", "Pinjaman / Kewajiban"
];

window.tebakPosAkuntansiPribadi = function (tipe, kat, sub) {
  const k = (kat || "").toLowerCase(), s = (sub || "").toLowerCase();
  if (s.includes("pinjaman")) return "Pinjaman / Kewajiban";
  if (tipe === "masuk") return "Pendapatan Pribadi & Keluarga";
  if (s.includes("aset") || s.includes("perabot")) return "Aset Tetap / Peralatan (Neraca)";
  if (k.includes("dapur") || s.includes("jajan")) return "Beban Konsumsi & Dapur";
  if (s.includes("sekolah") || s.includes("les") || s.includes("kuliah")) return "Beban Pendidikan Anak";
  if (s.includes("kesehatan")) return "Beban Kesehatan Keluarga";
  if (k.includes("rumah")) return "Beban Utilitas & Pemeliharaan Rumah";
  if (k.includes("mobil") || k.includes("motor") || k.includes("transportasi")) return "Beban Transportasi & Kendaraan";
  if (s.includes("keluarganya")) return "Bantuan Keluarga / Prive";
  return "Beban Pribadi, Penampilan & Sosial";
};
/* pribadi.js Bagian 2A - Panel Input Pribadi Dinamis */
(function () {
  let tipePribadi = "keluar", katAktif = "", subAktif = "", modePribadi = true;

  function cariElemenByLabel(kata) {
    const labels = Array.from(document.querySelectorAll("label, div, span, p, b, strong"));
    for (const lbl of labels) {
      if (lbl.children.length > 2) continue;
      if ((lbl.textContent || "").trim().toLowerCase().includes(kata.toLowerCase())) {
        let w = lbl.parentElement;
        for (let i = 0; i < 3 && w; i++) {
          const inp = w.querySelector("select, input:not([type='hidden']), textarea");
          if (inp && inp.id !== "selPosPribadi") return { label: lbl, input: inp, wrap: w };
          w = w.parentElement;
        }
      }
    }
    return null;
  }

  function cekApakahPribadi() {
    const selEnt = document.getElementById("inpEntitas");
    if (selEnt) return selEnt.value === "Pribadi";
    const m = document.body.innerText.match(/Mode\s+(Pribadi|Semua Usaha|SirGayo Coffee|SirGayo Marinasi|Deplafon|\bdba\b)/i);
    if (m) return /pribadi/i.test(m[1]);
    return modePribadi;
  }

  function aturTampilanMode(isPrib) {
    modePribadi = isPrib;
    const box = document.getElementById("panelPribadiBox");
    if (box) box.style.display = isPrib ? "block" : "none";
    const pilPatch = document.getElementById("pilKategoriBox");
    if (pilPatch) pilPatch.style.display = isPrib ? "none" : "flex";
    const katObj = cariElemenByLabel("kategori akuntansi");
    if (katObj) {
      katObj.label.style.display = isPrib ? "none" : "";
      katObj.input.style.display = isPrib ? "none" : "";
    }
  }

  function pasangModalAksiPribadi() {
    if (document.getElementById("modalAksiPribadi")) return;
    const m = document.createElement("div");
    m.id = "modalAksiPribadi";
    m.style.cssText = "display:none;position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:100010;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML = [
      '<div style="background:#fff;border-radius:14px;padding:16px;width:100%;max-width:340px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">',
      '<div id="judulAksiPribadi" style="font-size:14px;font-weight:800;color:#0369a1;margin-bottom:8px;">Kelola Item</div>',
      '<input type="text" id="inpAksiPribadi" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;margin-bottom:10px;" placeholder="Nama kategori..." />',
      '<div style="display:flex;gap:6px;">',
      '<button type="button" id="btnSimpanAksiPrib" style="flex:1;padding:9px;border:none;border-radius:8px;background:#0284c7;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">💾 Simpan</button>',
      '<button type="button" id="btnHapusAksiPrib" style="padding:9px 12px;border:none;border-radius:8px;background:#fee2e2;color:#b91c1c;font-weight:700;font-size:12px;cursor:pointer;">🗑️ Hapus</button>',
      '<button type="button" id="btnBatalAksiPrib" style="padding:9px 12px;border:none;border-radius:8px;background:#e2e8f0;color:#334155;font-weight:700;font-size:12px;cursor:pointer;">Batal</button>',
      '</div></div>'
    ].join("");
    document.body.appendChild(m);
  }

  function bukaDialogKelola(opts) {
    pasangModalAksiPribadi();
    const modal = document.getElementById("modalAksiPribadi");
    const judul = document.getElementById("judulAksiPribadi");
    const inp = document.getElementById("inpAksiPribadi");
    const btnSimpan = document.getElementById("btnSimpanAksiPrib");
    const btnHapus = document.getElementById("btnHapusAksiPrib");
    const btnBatal = document.getElementById("btnBatalAksiPrib");

    judul.textContent = opts.judul;
    inp.value = opts.nilaiAwal || "";
    btnHapus.style.display = opts.mode === "edit" ? "block" : "none";
    modal.style.display = "flex";
    setTimeout(() => inp.focus(), 50);

    btnBatal.onclick = () => { modal.style.display = "none"; };
    btnSimpan.onclick = () => {
      const val = inp.value.trim();
      if (!val) return;
      opts.onSimpan(val);
      modal.style.display = "none";
    };
    btnHapus.onclick = () => {
      if (opts.onHapus) opts.onHapus();
      modal.style.display = "none";
    };
  }

  function pasangTekanLama(btn, onKlikSingkat, onTekanLama) {
    let timer = null;
    let ditahan = false;
    const mulai = () => {
      ditahan = false;
      timer = setTimeout(() => {
        ditahan = true;
        if (navigator.vibrate) navigator.vibrate(40);
        onTekanLama();
      }, 600);
    };
    const batal = () => { clearTimeout(timer); };

    btn.addEventListener("touchstart", mulai, { passive: true });
    btn.addEventListener("touchend", batal);
    btn.addEventListener("touchmove", batal);
    btn.addEventListener("mousedown", mulai);
    btn.addEventListener("mouseup", batal);
    btn.addEventListener("mouseleave", batal);
    btn.addEventListener("contextmenu", (e) => { e.preventDefault(); });
    btn.onclick = (e) => {
      if (ditahan) { e.preventDefault(); return; }
      onKlikSingkat();
    };
  }
  /* pribadi.js Bagian 2B-1 - Pasang Panel & Sinkron Jenis */
  function pasangPanelInputPribadi() {
    const target = document.getElementById("boxTranskrip") || document.getElementById("revMentah");
    if (!target || document.getElementById("panelPribadiBox")) return;
    const box = document.createElement("div");
    box.id = "panelPribadiBox";
    box.style.cssText = "display:block;width:100%;box-sizing:border-box;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:10px;margin:8px 0;font-size:12px;";
    const opsiPos = window.POS_AKUNTANSI_PRIBADI.map(p => '<option value="' + p + '">' + p + '</option>').join("");
    box.innerHTML = [
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;align-items:center;justify-content:space-between;">',
      '<div style="display:flex;gap:6px;align-items:center;">',
      '<b style="color:#0369a1;">🏠 Jurnal Pribadi:</b>',
      '<button type="button" id="btnPribKeluar" style="padding:4px 10px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">Pengeluaran (-)</button>',
      '<button type="button" id="btnPribMasuk" style="padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;cursor:pointer;">Pendapatan (+)</button>',
      '</div>',
      '<span style="font-size:10px;color:#0284c7;">*Tekan lama tombol untuk Edit/Hapus</span>',
      '</div>',
      '<div id="gridKatPribadi" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;"></div>',
      '<div id="gridSubPribadi" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;"></div>',
      '<div id="boxKoreksiPos" style="display:none;background:#fff;padding:7px;border-radius:8px;border:1px solid #cbd5e1;">',
      '<div style="font-size:11px;color:#475569;margin-bottom:4px;">🤖 Tebakan Pos Akuntansi / Neraca (Bisa dikoreksi):</div>',
      '<select id="selPosPribadi" style="width:100%;padding:5px;border-radius:6px;border:1px solid #94a3b8;font-size:12px;font-weight:600;">' + opsiPos + '</select>',
      '</div>'
    ].join("");
    target.parentNode.insertBefore(box, target);

    document.getElementById("btnPribKeluar").onclick = () => { tipePribadi = "keluar"; katAktif = ""; subAktif = ""; sinkronJenis(); renderKategori(); };
    document.getElementById("btnPribMasuk").onclick = () => { tipePribadi = "masuk"; katAktif = ""; subAktif = ""; sinkronJenis(); renderKategori(); };
    document.getElementById("selPosPribadi").onchange = terapkanKeForm;
    renderKategori();
    aturTampilanMode(cekApakahPribadi());
  }

  function sinkronJenis() {
    const jObj = cariElemenByLabel("jenis transaksi");
    const jEl = jObj ? jObj.input : document.getElementById("revJenis");
    if (!jEl || !jEl.options) return;
    for (const opt of jEl.options) {
      if (tipePribadi === "keluar" && /keluar/i.test(opt.value + opt.text)) { jEl.value = opt.value; break; }
      if (tipePribadi === "masuk" && /masuk/i.test(opt.value + opt.text)) { jEl.value = opt.value; break; }
    }
    jEl.dispatchEvent(new Event("change", { bubbles: true }));
  }
  /* pribadi.js Bagian 2B-2 - Render Kelompok Utama (Bapak, Ibu, dll.) */
  function renderKategori() {
    const bKel = document.getElementById("btnPribKeluar"), bMsk = document.getElementById("btnPribMasuk");
    bKel.style.background = tipePribadi === "keluar" ? "#dc2626" : "#fff";
    bKel.style.color = tipePribadi === "keluar" ? "#fff" : "#334155";
    bMsk.style.background = tipePribadi === "masuk" ? "#16a34a" : "#fff";
    bMsk.style.color = tipePribadi === "masuk" ? "#fff" : "#334155";

    const daftar = Object.keys(window.MASTER_PRIBADI[tipePribadi]);
    const gridKat = document.getElementById("gridKatPribadi");
    const tombolKat = daftar.map(k =>
      '<button type="button" data-k="' + k + '" style="padding:5px 9px;border-radius:14px;border:1px solid #0284c7;background:' + (katAktif === k ? '#0284c7' : '#fff') + ';color:' + (katAktif === k ? '#fff' : '#0369a1') + ';font-size:11px;font-weight:600;cursor:pointer;user-select:none;">' + k + '</button>'
    ).join("");
    const tombolPlus = '<button type="button" id="btnTambahKatPrib" style="padding:5px 10px;border-radius:14px;border:1px dashed #0284c7;background:#e0f2fe;color:#0369a1;font-size:12px;font-weight:800;cursor:pointer;" title="Tambah Kelompok">+</button>';
    gridKat.innerHTML = tombolKat + tombolPlus;

    gridKat.querySelectorAll("button[data-k]").forEach(btn => {
      const k = btn.dataset.k;
      pasangTekanLama(
        btn,
        () => { katAktif = k; subAktif = ""; renderKategori(); renderSub(); },
        () => {
          bukaDialogKelola({
            mode: "edit",
            judul: 'Edit / Hapus Kelompok "' + k + '"',
            nilaiAwal: k,
            onSimpan: (namaBaru) => {
              if (namaBaru !== k && !window.MASTER_PRIBADI[tipePribadi][namaBaru]) {
                const objBaru = {};
                for (const key of Object.keys(window.MASTER_PRIBADI[tipePribadi])) {
                  objBaru[key === k ? namaBaru : key] = window.MASTER_PRIBADI[tipePribadi][key];
                }
                window.MASTER_PRIBADI[tipePribadi] = objBaru;
                if (katAktif === k) katAktif = namaBaru;
                window.simpanMasterPribadi();
                renderKategori();
              }
            },
            onHapus: () => {
              delete window.MASTER_PRIBADI[tipePribadi][k];
              if (katAktif === k) { katAktif = ""; subAktif = ""; }
              window.simpanMasterPribadi();
              renderKategori();
            }
          });
        }
      );
    });

    document.getElementById("btnTambahKatPrib").onclick = () => {
      bukaDialogKelola({
        mode: "tambah",
        judul: tipePribadi === "keluar" ? "Tambah Kelompok Pengeluaran" : "Tambah Sumber Pemasukan",
        nilaiAwal: "",
        onSimpan: (namaBaru) => {
          if (!window.MASTER_PRIBADI[tipePribadi][namaBaru]) {
            window.MASTER_PRIBADI[tipePribadi][namaBaru] = ["Umum / Lainnya"];
            katAktif = namaBaru;
            subAktif = "";
            window.simpanMasterPribadi();
            renderKategori();
          }
        }
      });
    };
    renderSub();
  }
  /* pribadi.js Bagian 2B-3 - Render Jenis Pengeluaran/Pemasukan & Penutup Bagian 2 */
  function renderSub() {
    const boxSub = document.getElementById("gridSubPribadi");
    if (!katAktif) {
      boxSub.innerHTML = "";
      document.getElementById("boxKoreksiPos").style.display = "none";
      return;
    }
    const subs = window.MASTER_PRIBADI[tipePribadi][katAktif] || [];
    const tombolSub = subs.map((s, idx) =>
      '<button type="button" data-idx="' + idx + '" data-s="' + s + '" style="padding:4px 8px;border-radius:8px;border:1px solid #f59e0b;background:' + (subAktif === s ? '#f59e0b' : '#fffbeb') + ';color:' + (subAktif === s ? '#fff' : '#92400e') + ';font-size:11px;font-weight:600;cursor:pointer;user-select:none;">' + s + '</button>'
    ).join("");
    const tombolPlusSub = '<button type="button" id="btnTambahSubPrib" style="padding:4px 9px;border-radius:8px;border:1px dashed #f59e0b;background:#fef3c7;color:#92400e;font-size:12px;font-weight:800;cursor:pointer;" title="Tambah Jenis">+</button>';
    boxSub.innerHTML = tombolSub + tombolPlusSub;

    boxSub.querySelectorAll("button[data-s]").forEach(btn => {
      const s = btn.dataset.s;
      const idx = Number(btn.dataset.idx);
      pasangTekanLama(
        btn,
        () => {
          subAktif = s;
          document.getElementById("selPosPribadi").value = window.tebakPosAkuntansiPribadi(tipePribadi, katAktif, subAktif);
          document.getElementById("boxKoreksiPos").style.display = "block";
          renderSub();
          terapkanKeForm();
        },
        () => {
          bukaDialogKelola({
            mode: "edit",
            judul: 'Edit / Hapus Jenis "' + s + '"',
            nilaiAwal: s,
            onSimpan: (namaBaru) => {
              window.MASTER_PRIBADI[tipePribadi][katAktif][idx] = namaBaru;
              if (subAktif === s) { subAktif = namaBaru; terapkanKeForm(); }
              window.simpanMasterPribadi();
              renderSub();
            },
            onHapus: () => {
              window.MASTER_PRIBADI[tipePribadi][katAktif].splice(idx, 1);
              if (subAktif === s) { subAktif = ""; document.getElementById("boxKoreksiPos").style.display = "none"; }
              window.simpanMasterPribadi();
              renderSub();
            }
          });
        }
      );
    });

    document.getElementById("btnTambahSubPrib").onclick = () => {
      bukaDialogKelola({
        mode: "tambah",
        judul: 'Tambah Jenis di "' + katAktif + '"',
        nilaiAwal: "",
        onSimpan: (namaBaru) => {
          window.MASTER_PRIBADI[tipePribadi][katAktif].push(namaBaru);
          subAktif = namaBaru;
          window.simpanMasterPribadi();
          document.getElementById("selPosPribadi").value = window.tebakPosAkuntansiPribadi(tipePribadi, katAktif, subAktif);
          document.getElementById("boxKoreksiPos").style.display = "block";
          renderSub();
          terapkanKeForm();
        }
      });
    };
  }

  function terapkanKeForm() {
    if (!katAktif || !subAktif) return;
    sinkronJenis();
    const pos = document.getElementById("selPosPribadi").value;
    const prefix = "[" + katAktif + " - " + subAktif + "] (" + pos + ")";

    const ketEl = document.getElementById("revMentah");
    if (ketEl) {
      const lama = ketEl.value.replace(/^\[[^\]]*\]\s*\([^)]*\)\s*/, "").trim();
      ketEl.value = lama ? prefix + " " + lama : prefix + " ";
      ketEl.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const ketJurnal = cariElemenByLabel("keterangan jurnal");
    if (ketJurnal && ketJurnal.input) {
      const lamaJ = ketJurnal.input.value.replace(/^\[[^\]]*\]\s*\([^)]*\)\s*/, "").trim();
      ketJurnal.input.value = lamaJ ? prefix + " " + lamaJ : prefix + " ";
      ketJurnal.input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const katObj = cariElemenByLabel("kategori akuntansi");
    if (katObj && katObj.input) {
      if (katObj.input.tagName === "SELECT") {
        let opt = Array.from(katObj.input.options).find(o => o.value === pos);
        if (!opt) { opt = new Option(pos, pos); katObj.input.add(opt); }
      }
      katObj.input.value = pos;
      katObj.input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  document.addEventListener("click", (e) => {
    const txt = (e.target.textContent || "").trim();
    if (/pribadi/i.test(txt) && txt.length < 25) setTimeout(() => aturTampilanMode(true), 50);
    else if (/semua usaha|usaha-1|usaha-2|usaha-3|proyek|sirgayo coffee|sirgayo marinasi|deplafon|\bdba\b/i.test(txt) && txt.length < 30) {
      setTimeout(() => aturTampilanMode(false), 50);
    } else if (/proses/i.test(txt)) {
      setTimeout(() => aturTampilanMode(cekApakahPribadi()), 120);
    }
  });

  setInterval(() => {
    if (!document.getElementById("panelPribadiBox")) pasangPanelInputPribadi();
    aturTampilanMode(cekApakahPribadi());
  }, 500);

  window.addEventListener("DOMContentLoaded", pasangPanelInputPribadi);
})();
/* pribadi.js Bagian 3 - Laporan Khusus Pribadi & Koreksi Pos di laporan.html */
(function () {
  function pasangLaporanPribadi() {
    const boxNeracaEl = document.getElementById("boxNeraca");
    const secKeu = document.getElementById("sec-keuangan") || (boxNeracaEl ? boxNeracaEl.parentElement : null);
    if (!secKeu) return;

    let boxPrib = document.getElementById("boxLaporanPribadi");
    if (!boxPrib) {
      boxPrib = document.createElement("div");
      boxPrib.id = "boxLaporanPribadi";
      boxPrib.style.cssText = "display:none;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:12px;margin:12px 0;";
      if (boxNeracaEl && boxNeracaEl.parentElement) {
        boxNeracaEl.parentElement.insertBefore(boxPrib, boxNeracaEl);
      } else {
        secKeu.prepend(boxPrib);
      }
    }

    const aktifBtn = document.querySelector("#filterEntitas .pil.aktif");
    const isPribadi = aktifBtn && (aktifBtn.dataset.ent === "Pribadi" || /pribadi/i.test(aktifBtn.textContent));
    boxPrib.style.display = isPribadi ? "block" : "none";
    if (!isPribadi) return;

    const semua = typeof ambilSemuaTransaksi === "function" ? ambilSemuaTransaksi() : [];
        const dataPrib = semua.filter(x => String(x.entitas || x.Entitas || "").trim() === "Pribadi" && (typeof window.lolosFilterPeriode !== "function" || window.lolosFilterPeriode(x)));

    const rpFmt = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");

    const rekapKat = {};
    let totMasuk = 0, totKeluar = 0;

    dataPrib.forEach(tx => {
      const nom = Number(tx.nominal || tx.Nominal || 0);
      const jns = String(tx.jenis || tx.Jenis || "").toLowerCase();
      const ket = String(tx.keterangan || tx.Keterangan || "");
      const isMasuk = jns.includes("masuk") || jns.includes("pendapatan");
      if (isMasuk) totMasuk += nom;
      else totKeluar += nom;

      const m = ket.match(/^\[(.*?)\s*-\s*(.*?)\]/);
      const grup = m ? m[1] : (isMasuk ? "Pendapatan Pribadi" : "Pengeluaran Umum");
      if (!rekapKat[grup]) rekapKat[grup] = { masuk: 0, keluar: 0 };
      if (isMasuk) rekapKat[grup].masuk += nom;
      else rekapKat[grup].keluar += nom;
    });

    const barisGrup = Object.keys(rekapKat).map(g => [
      '<tr>',
      '<td><b>' + g + '</b></td>',
      '<td class="num" style="color:#15803d">' + (rekapKat[g].masuk ? rpFmt(rekapKat[g].masuk) : "-") + '</td>',
      '<td class="num" style="color:#b91c1c">' + (rekapKat[g].keluar ? rpFmt(rekapKat[g].keluar) : "-") + '</td>',
      '</tr>'
    ].join("")).join("");

    const barisTx = dataPrib.slice().reverse().slice(0, 25).map(tx => {
      const nom = Number(tx.nominal || tx.Nominal || 0);
      const jns = String(tx.jenis || tx.Jenis || "").toLowerCase();
      const isMasuk = jns.includes("masuk") || jns.includes("pendapatan");
      return [
        '<tr>',
        '<td style="font-size:11px">' + (tx.tanggal || tx.Tanggal || "-") + '<br><b>' + (tx.keterangan || tx.Keterangan || "-") + '</b></td>',
        '<td class="num" style="font-weight:700;color:' + (isMasuk ? '#15803d' : '#b91c1c') + '">' + (isMasuk ? '+' : '-') + rpFmt(nom) + '</td>',
        '</tr>'
      ].join("");
    }).join("");

    boxPrib.innerHTML = [
      '<h3 style="margin:0 0 8px;font-size:14px;color:#0369a1;">🏠 Ringkasan & Rincian Jurnal Pribadi (' + dataPrib.length + ' Transaksi)</h3>',
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">',
      '<div style="background:#fff;padding:8px;border-radius:8px;border:1px solid #cbd5e1;">',
      '<div style="font-size:11px;color:#64748b">Total Pemasukan Pribadi</div>',
      '<div style="font-size:14px;font-weight:700;color:#15803d">' + rpFmt(totMasuk) + '</div>',
      '</div>',
      '<div style="background:#fff;padding:8px;border-radius:8px;border:1px solid #cbd5e1;">',
      '<div style="font-size:11px;color:#64748b">Total Pengeluaran Pribadi</div>',
      '<div style="font-size:14px;font-weight:700;color:#b91c1c">' + rpFmt(totKeluar) + '</div>',
      '</div>',
      '</div>',
      (barisGrup ? '<table><tr><th>Kelompok / Anggota Keluarga</th><th class="num">Masuk</th><th class="num">Keluar</th></tr>' + barisGrup + '</table>' : '<p style="font-size:12px;color:#64748b">Belum ada data transaksi Pribadi.</p>'),
      '<h4 style="margin:12px 0 6px;font-size:12px;color:#334155;">📋 Rincian Transaksi Pribadi Terbaru</h4>',
      (barisTx ? '<table><tr><th>Tanggal & Keterangan</th><th class="num">Nominal</th></tr>' + barisTx + '</table>' : '')
    ].join("");
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#filterEntitas .pil")) {
      setTimeout(pasangLaporanPribadi, 80);
    }
  });

  window.addEventListener("DOMContentLoaded", () => setTimeout(pasangLaporanPribadi, 400));
  setInterval(pasangLaporanPribadi, 2000);
})();

/* pribadi.js Bagian 4 - Klik Baris Kategori Pribadi untuk Lihat Detail */
(function () {
  let aktif = "";
  setInterval(() => {
    const box = document.getElementById("boxLaporanPribadi");
    const tbl = box && box.style.display !== "none" ? box.querySelector("table") : null;
    if (!tbl) return;
    tbl.querySelectorAll("tr").forEach((tr, i) => {
      if (i === 0 || tr.dataset.ok) return;
      const td = tr.querySelector("td");
      if (!td) return;
      const grup = td.textContent.replace(/[▼▶]/g, "").trim();
      tr.dataset.ok = "1";
      tr.style.cursor = "pointer";
      td.innerHTML = '<span style="color:#0284c7;font-size:10px">' + (aktif === grup ? "▼ " : "▶ ") + '</span><b>' + grup + '</b>';
      tr.onclick = () => { aktif = aktif === grup ? "" : grup; renderDetail(box, tbl); };
    });
    renderDetail(box, tbl);
  }, 800);

  function renderDetail(box, tbl) {
    let p = document.getElementById("panelDetailPribadi");
    if (!aktif) { if (p) p.remove(); return; }
    if (!p) {
      p = document.createElement("div");
      p.id = "panelDetailPribadi";
      p.style.cssText = "background:#fff;border:1px solid #0284c7;border-radius:8px;padding:10px;margin:8px 0;";
      tbl.insertAdjacentElement("afterend", p);
    }
    const list = (typeof ambilSemuaTransaksi === "function" ? ambilSemuaTransaksi() : []).filter(tx => {
            if (String(tx.entitas || tx.Entitas || "").trim() !== "Pribadi") return false;
      if (typeof window.lolosFilterPeriode === "function" && !window.lolosFilterPeriode(tx)) return false;

      const j = String(tx.jenis || tx.Jenis || "").toLowerCase();
      const k = String(tx.keterangan || tx.Keterangan || "");
      const m = k.match(/^\[(.*?)\s*-\s*(.*?)\]/);
      const g = m ? m[1] : ((j.includes("masuk") || j.includes("pendapatan")) ? "Pendapatan Pribadi" : "Pengeluaran Umum");
      return g === aktif;
    }).reverse();
    const rows = list.map(tx => {
      const msk = /masuk|pendapatan/i.test(tx.jenis || tx.Jenis || "");
      const nom = "Rp " + Math.round(Number(tx.nominal || tx.Nominal || 0)).toLocaleString("id-ID");
      return '<tr><td style="font-size:11px;padding:4px 0;border-bottom:1px solid #f1f5f9"><span style="color:#64748b">' + (tx.tanggal || tx.Tanggal || "-") + '</span><br><b>' + (tx.keterangan || tx.Keterangan || "-") + '</b></td><td class="num" style="font-size:12px;font-weight:700;color:' + (msk ? "#15803d" : "#b91c1c") + '">' + (msk ? "+" : "-") + nom + '</td></tr>';
    }).join("");
    p.innerHTML = [
      '<div style="display:flex;justify-content:space-between;margin-bottom:6px">',
      '<b style="font-size:12px;color:#0369a1">🔍 Detail: ' + aktif + ' (' + list.length + ')</b>',
      '<button type="button" style="border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:2px 7px;font-size:11px;cursor:pointer">✕</button>',
      '</div>',
      '<table style="width:100%">' + rows + '</table>'
    ].join("");
    p.querySelector("button").onclick = () => { aktif = ""; p.remove(); };
  }
})();
