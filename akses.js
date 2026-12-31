/* akses.js Bagian 1 - Layar Sambutan Bisnis Mitra, Login Dinamis & Master Owner */
(function () {
  const LS_USERS = "mitra_users_v1";
  const LS_ROLE = "sg_active_role";
  const LS_OWNER_MODE = "mitra_owner_bypass";

  function getUsers() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_USERS) || "null");
      if (Array.isArray(d) && d.length) return d;
    } catch (e) {}
    return [
      { nama: "Admin Kasir", pass: "123", units: ["ALL"] },
      { nama: "Staf Gudang", pass: "123", units: ["ALL"] }
    ];
  }

  function saveUsers(list) {
    localStorage.setItem(LS_USERS, JSON.stringify(list));
  }

  function getActiveRole() {
    return sessionStorage.getItem(LS_ROLE) || "";
  }

  function setActiveRole(role, isOwnerBypass) {
    sessionStorage.setItem(LS_ROLE, role);
    if (isOwnerBypass) sessionStorage.setItem(LS_OWNER_MODE, "1");
    else sessionStorage.removeItem(LS_OWNER_MODE);
  }

  window.MITRA_AUTH = {
    getUsers,
    saveUsers,
    getActiveRole,
    logout: function () {
      sessionStorage.removeItem(LS_ROLE);
      sessionStorage.removeItem(LS_OWNER_MODE);
      location.reload();
    }
  };

  function renderLoginScreen() {
    if (getActiveRole() || document.getElementById("sgWelcomeOverlay")) return;

    const cfg = (window.MITRA_CFG && window.MITRA_CFG.get()) || { namaBisnis: "" };
    const namaUsaha = cfg.namaBisnis || "Mitra";
    const ini = (window.MITRA_CFG && window.MITRA_CFG.inisial) ? window.MITRA_CFG.inisial(namaUsaha) : "JM";
    const users = getUsers();

    const ov = document.createElement("div");
    ov.id = "sgWelcomeOverlay";
    ov.style.cssText = "position:fixed;inset:0;background:linear-gradient(135deg,#0f172a,#0f766e);z-index:100001;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;overflow-y:auto;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:20px;padding:22px 18px;width:100%;max-width:410px;box-shadow:0 20px 45px rgba(0,0,0,.4);">
        <div style="text-align:center;margin-bottom:14px;">
          <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#0f766e,#0284c7);border:3px solid #f59e0b;color:#fff;font-weight:800;font-size:20px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:8px;">${ini}</div>
          <h2 style="margin:0;font-size:17.5px;color:#0f172a;">Selamat Datang di Sistem Terpadu ${namaUsaha}</h2>
          <p style="margin:6px 0 0;font-size:12px;color:#475569;line-height:1.45;">
            Aplikasi pencatatan jurnal keuangan harian, stok gudang, dan laporan usaha terintegrasi. Silakan pilih peran masuk Anda untuk menjaga keamanan data usaha dan pribadi.
          </p>
        </div>

        <button type="button" id="btnLoginOwner" style="width:100%;padding:12px;background:linear-gradient(135deg,#1e3a8a,#2563eb);color:#fff;border:none;border-radius:12px;font-weight:800;font-size:13.5px;cursor:pointer;margin-bottom:14px;">
          👑 Masuk sebagai OWNER (Akses Penuh Tanpa Password)
        </button>

        <div style="border-top:1px solid #e2e8f0;padding-top:12px;">
          <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;">Masuk sebagai Pengguna / Staf:</label>
          <select id="selLoginUser" style="width:100%;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;background:#fff;color:#0f172a;">
            ${users.map((u, i) => `<option value="${i}">${u.nama}</option>`).join("")}
          </select>
          <input type="password" id="inpLoginPass" autocomplete="off" placeholder="Masukkan password (bawaan: 123)" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;background:#fff;color:#0f172a;">
          <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#0f766e;font-weight:600;margin-bottom:10px;cursor:pointer;">
            <input type="checkbox" id="chkOwnerBypass"> Masuk dengan Akses Master Owner (Abaikan Password)
          </label>
          <button type="button" id="btnLoginStaf" style="width:100%;padding:11px;background:#0f766e;color:#fff;border:none;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">
            🔐 Masuk sebagai Pengguna Terpilih
          </button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    document.getElementById("btnLoginOwner").onclick = () => {
      setActiveRole("OWNER", true);
      ov.remove();
      terapkanHakAkses();
    };

    document.getElementById("btnLoginStaf").onclick = () => {
      const idx = Number(document.getElementById("selLoginUser").value);
      const u = getUsers()[idx];
      if (!u) return;
      const bypass = document.getElementById("chkOwnerBypass").checked;
      const pass = document.getElementById("inpLoginPass").value.trim();
      if (!bypass && pass !== String(u.pass || "123")) {
        return alert("❌ Password salah! (Password bawaan pengguna baru adalah 123)");
      }
      setActiveRole(u.nama, bypass);
      ov.remove();
      terapkanHakAkses();
    };
  }
/* akses.js Bagian 2 - Pembatasan Menu Staf, Ubah Password Mandiri & Kelola Pengguna Owner */
  function terapkanHakAkses() {
    const role = getActiveRole();
    if (!role) return;
    const isOwner = role === "OWNER" || sessionStorage.getItem(LS_OWNER_MODE) === "1";

    const hdr = document.querySelector("header, .hdr");
    if (hdr && !document.getElementById("badgeRoleMitra")) {
      const box = document.createElement("div");
      box.id = "badgeRoleMitra";
      box.style.cssText = "display:inline-flex;align-items:center;gap:6px;margin-left:8px;";
      box.innerHTML = `
        <button type="button" id="btnAkunAktif" style="background:rgba(255,255,255,.22);color:#fff;border:1px solid rgba(255,255,255,.4);padding:5px 9px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;">
          ${isOwner ? "👑 " + role : "👤 " + role}
        </button>`;
      hdr.appendChild(box);
      document.getElementById("btnAkunAktif").onclick = bukaMenuAkun;
    }

    if (!isOwner) {
      document.querySelectorAll("[data-ent='Pribadi'], option[value='Pribadi']").forEach(el => el.style.display = "none");
      const selEnt = document.getElementById("inpEntitas");
      if (selEnt && selEnt.value === "Pribadi") {
        const opt = Array.from(selEnt.options).find(o => o.value !== "Pribadi");
        if (opt) selEnt.value = opt.value;
      }
      document.querySelectorAll("button[onclick*='bukaPengaturan'], button[onclick*='bukaSetupMitra']").forEach(b => b.style.display = "none");
    }
  }

 
   /* akses.js Bagian 2 - Layar Sambutan Langsung Saat Klik Akun & Kelola Pengguna Owner */
  function bukaMenuAkun() {
    const lama = document.getElementById("modalAkunMitra");
    if (lama) lama.remove();
    const role = getActiveRole();
    const isOwner = role === "OWNER" || sessionStorage.getItem(LS_OWNER_MODE) === "1";
    const cfg = (window.MITRA_CFG && window.MITRA_CFG.get()) || { namaBisnis: "" };
    const namaUsaha = cfg.namaBisnis || "Mitra";
    const ini = (window.MITRA_CFG && window.MITRA_CFG.inisial) ? window.MITRA_CFG.inisial(namaUsaha) : "JM";
    const users = getUsers();

    const m = document.createElement("div");
    m.id = "modalAkunMitra";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:100002;display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,sans-serif;overflow-y:auto;";
    m.innerHTML = `
      <div style="background:#fff;border-radius:18px;padding:20px 18px;width:100%;max-width:420px;box-shadow:0 20px 45px rgba(0,0,0,.35);">
        <div style="text-align:center;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;">
          <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#0f766e,#0284c7);border:2.5px solid #f59e0b;color:#fff;font-weight:800;font-size:17px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:6px;">${ini}</div>
          <h3 style="margin:0;color:#0f172a;font-size:15.5px;">Selamat Datang di Sistem Terpadu ${namaUsaha}</h3>
          <p style="margin:4px 0 0;font-size:11.5px;color:#475569;line-height:1.4;">
            Aplikasi pencatatan jurnal keuangan harian, stok gudang, dan laporan usaha terintegrasi. Saat ini Anda masuk sebagai <b>${role}</b>.
          </p>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:10px;">
          <div style="font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">🔄 Ganti Pengguna Cepat:</div>
          <button type="button" id="btnSwitchOwner" style="width:100%;padding:9px;background:#1e3a8a;color:#fff;border:none;border-radius:8px;font-weight:700;font-size:12px;cursor:pointer;margin-bottom:7px;">
            👑 Masuk sebagai OWNER (Tanpa Password)
          </button>
          <div style="display:flex;gap:5px;margin-bottom:6px;">
            <select id="selSwitchUser" style="flex:1;padding:7px;border:1px solid #94a3b8;border-radius:7px;font-size:12px;background:#fff;">
              ${users.map((u, i) => `<option value="${i}">${u.nama}</option>`).join("")}
            </select>
            <input type="password" id="inpSwitchPass" placeholder="Pass (123)" style="width:95px;padding:7px;border:1px solid #94a3b8;border-radius:7px;font-size:12px;">
          </div>
          <label style="display:flex;align-items:center;gap:5px;font-size:11px;color:#0f766e;font-weight:600;margin-bottom:6px;cursor:pointer;">
            <input type="checkbox" id="chkSwitchBypass" ${isOwner ? "checked" : ""}> Akses Master Owner (Abaikan Password)
          </label>
          <button type="button" id="btnSwitchStaf" style="width:100%;padding:8px;background:#0f766e;color:#fff;border:none;border-radius:8px;font-weight:700;font-size:12px;cursor:pointer;">
            🔐 Pindah ke Pengguna Terpilih
          </button>
        </div>

        ${role !== "OWNER" ? `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px;margin-bottom:10px;">
          <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Ubah Password (${role}):</label>
          <div style="display:flex;gap:6px;">
            <input type="password" id="inpPassBaru" placeholder="Password baru" style="flex:1;padding:7px;border:1px solid #94a3b8;border-radius:8px;font-size:12px;">
            <button type="button" id="btnSimpanPass" style="padding:7px 12px;background:#d97706;color:#fff;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Simpan</button>
          </div>
        </div>` : ""}

        ${isOwner ? `
        <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:10px;margin-bottom:10px;">
          <div style="font-size:12px;font-weight:800;color:#0f766e;margin-bottom:6px;">👥 Kelola Daftar Pengguna (Password Awal: 123)</div>
          <div id="listUserOwner" style="display:flex;flex-direction:column;gap:5px;margin-bottom:8px;"></div>
          <div style="display:flex;gap:6px;">
            <input type="text" id="inpUserBaru" placeholder="Nama pengguna baru (mis. Kasir 2)" style="flex:1;padding:7px;border:1px solid #94a3b8;border-radius:8px;font-size:12px;">
            <button type="button" id="btnAddUser" style="padding:7px 11px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">+ Tambah</button>
          </div>
        </div>` : ""}

        <button type="button" id="btnCloseAkun" style="width:100%;padding:10px;background:#e2e8f0;color:#334155;border:none;border-radius:10px;font-size:12.5px;font-weight:700;cursor:pointer;">Tutup</button>
      </div>`;
    document.body.appendChild(m);

    document.getElementById("btnSwitchOwner").onclick = () => { setActiveRole("OWNER", true); location.reload(); };
    document.getElementById("btnSwitchStaf").onclick = () => {
      const idx = Number(document.getElementById("selSwitchUser").value);
      const u = getUsers()[idx];
      if (!u) return;
      const bypass = document.getElementById("chkSwitchBypass").checked;
      const pass = document.getElementById("inpSwitchPass").value.trim();
      if (!bypass && pass !== String(u.pass || "123")) return alert("❌ Password salah! (Bawaan: 123)");
      setActiveRole(u.nama, bypass);
      location.reload();
    };

    if (document.getElementById("btnSimpanPass")) {
      document.getElementById("btnSimpanPass").onclick = () => {
        const pb = document.getElementById("inpPassBaru").value.trim();
        if (!pb) return alert("Isi password baru.");
        const list = getUsers();
        const target = list.find(x => x.nama === role);
        if (target) { target.pass = pb; saveUsers(list); alert("✅ Password berhasil diperbarui!"); }
      };
    }

    function renderDaftarUser() {
      const box = document.getElementById("listUserOwner");
      if (!box) return;
      const list = getUsers();
      box.innerHTML = list.map((u, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;background:#fff;padding:6px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:12px;">
          <span><b>${u.nama}</b> <small style="color:#64748b">(Pass: ${u.pass})</small></span>
          <div style="display:flex;gap:4px;">
            <button type="button" data-rst="${idx}" style="border:none;background:#fef3c7;color:#b45309;padding:3px 7px;border-radius:5px;font-size:11px;font-weight:700;cursor:pointer;">Reset 123</button>
            ${list.length > 1 ? `<button type="button" data-del="${idx}" style="border:none;background:#fee2e2;color:#dc2626;padding:3px 7px;border-radius:5px;font-size:11px;font-weight:700;cursor:pointer;">Hapus</button>` : ""}
          </div>
        </div>`).join("");
      box.querySelectorAll("[data-rst]").forEach(b => {
        b.onclick = () => { const list = getUsers(); list[Number(b.dataset.rst)].pass = "123"; saveUsers(list); renderDaftarUser(); alert("✅ Password direset ke 123"); };
      });
      box.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = () => { const list = getUsers(); list.splice(Number(b.dataset.del), 1); saveUsers(list); renderDaftarUser(); };
      });
    }
    renderDaftarUser();

    if (document.getElementById("btnAddUser")) {
      document.getElementById("btnAddUser").onclick = () => {
        const inp = document.getElementById("inpUserBaru");
        const nama = inp.value.trim();
        if (!nama) return;
        const list = getUsers();
        if (!list.some(x => x.nama.toLowerCase() === nama.toLowerCase())) { list.push({ nama, pass: "123", units: ["ALL"] }); saveUsers(list); renderDaftarUser(); }
        inp.value = "";
      };
    }

    document.getElementById("btnCloseAkun").onclick = () => m.remove();
  }

  function initAuth() {
    renderLoginScreen();
    terapkanHakAkses();
    const inp = document.getElementById("inpLoginPass");
    if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") { const btn = document.getElementById("btnLoginStaf"); if (btn) btn.click(); } });
  }

  setInterval(() => { if (getActiveRole()) terapkanHakAkses(); }, 800);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAuth);
  else initAuth();
})();
 
    
