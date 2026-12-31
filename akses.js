/* akses.js Bagian 1 - Proteksi Password Owner (Default: abc123) & Staf (Default: 123) */
(function () {
  const LS_USERS = "mitra_users_v2";
  const LS_OWNER_PASS = "mitra_owner_pass_v2";
  const LS_ROLE = "sg_active_role";
  const LS_OWNER_MODE = "mitra_owner_bypass";

  function getOwnerPass() {
    return localStorage.getItem(LS_OWNER_PASS) || "abc123";
  }

  function setOwnerPass(p) {
    localStorage.setItem(LS_OWNER_PASS, String(p));
    syncUserCloud("OWNER", String(p), "ALL");
  }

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

  function getGasUrl() {
    for (const k of ["sg_pribadi_url", "sirgayo_gas_url", "gasUrl", "urlAppsScript"]) {
      const v = localStorage.getItem(k);
      if (v && v.startsWith("https:")) return v.trim();
    }
    return "";
  }

  function syncUserCloud(role, pass, units) {
    const url = getGasUrl();
    if (!url) return;
    fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ action: "savePassword", role: role, password: pass, units: units || "ALL" })
    }).catch(() => {});
  }

  async function tarikAksesCloud() {
    const url = getGasUrl();
    if (!url) return;
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now());
      const data = await res.json();
      if (data && data.passwords && typeof data.passwords === "object") {
        const pMap = data.passwords;
        if (pMap["OWNER"]) localStorage.setItem(LS_OWNER_PASS, String(pMap["OWNER"]));
        const cloudUsers = [];
        Object.keys(pMap).forEach(k => {
          if (k !== "OWNER" && !k.startsWith("DEL:")) {
            cloudUsers.push({ nama: k, pass: String(pMap[k]), units: ["ALL"] });
          }
        });
        if (cloudUsers.length) {
          saveUsers(cloudUsers);
          const sel = document.getElementById("selLoginUser");
          if (sel) sel.innerHTML = cloudUsers.map((u, i) => `<option value="${i}">${u.nama}</option>`).join("");
        }
      }
    } catch (e) {}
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
          <h2 style="margin:0;font-size:17px;color:#0f172a;">Selamat Datang di Sistem Terpadu ${namaUsaha}</h2>
          <p style="margin:6px 0 0;font-size:12px;color:#475569;line-height:1.45;">
            Aplikasi jurnal keuangan harian, gudang, dan laporan terintegrasi. Masukkan password sesuai peran Anda untuk menjaga keamanan data.
          </p>
        </div>

        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:11px;margin-bottom:12px;">
          <label style="display:block;font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">👑 Masuk sebagai OWNER (Pemilik):</label>
          <div style="display:flex;gap:6px;">
            <input type="password" id="inpOwnerPass" autocomplete="off" placeholder="Password Owner (bawaan: abc123)" style="flex:1;padding:9px;border:1px solid #93c5fd;border-radius:8px;font-size:13px;background:#fff;color:#0f172a;">
            <button type="button" id="btnLoginOwner" style="padding:9px 14px;background:#1e3a8a;color:#fff;border:none;border-radius:8px;font-weight:800;font-size:12.5px;cursor:pointer;">Masuk</button>
          </div>
        </div>

        <div style="border-top:1px solid #e2e8f0;padding-top:12px;">
          <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;">👤 Masuk sebagai Pengguna / Staf:</label>
          <select id="selLoginUser" style="width:100%;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;background:#fff;color:#0f172a;">
            ${users.map((u, i) => `<option value="${i}">${u.nama}</option>`).join("")}
          </select>
          <input type="password" id="inpLoginPass" autocomplete="off" placeholder="Password Pengguna (bawaan: 123)" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;background:#fff;color:#0f172a;">
          <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#0f766e;font-weight:600;margin-bottom:10px;cursor:pointer;">
            <input type="checkbox" id="chkOwnerBypass"> Masuk dengan Password Master Owner (Jika staf lupa password)
          </label>
          <button type="button" id="btnLoginStaf" style="width:100%;padding:11px;background:#0f766e;color:#fff;border:none;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">
            🔐 Masuk sebagai Pengguna Terpilih
          </button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    document.getElementById("btnLoginOwner").onclick = () => {
      const p = document.getElementById("inpOwnerPass").value.trim();
      if (p !== getOwnerPass()) return alert("❌ Password Owner salah! (Password bawaan awal adalah abc123)");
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
      if (bypass) {
        if (pass !== getOwnerPass()) return alert("❌ Password Master Owner salah! Masukkan password Owner pada kotak di atas.");
      } else {
        if (pass !== String(u.pass || "123")) return alert("❌ Password Pengguna salah! (Password bawaan adalah 123)");
      }
      setActiveRole(u.nama, bypass);
      ov.remove();
      terapkanHakAkses();
    };
  }
/* akses.js Bagian 1 - Proteksi Password Owner (Default: abc123) & Staf (Default: 123) */
(function () {
  const LS_USERS = "mitra_users_v2";
  const LS_OWNER_PASS = "mitra_owner_pass_v2";
  const LS_ROLE = "sg_active_role";
  const LS_OWNER_MODE = "mitra_owner_bypass";

  function getOwnerPass() {
    return localStorage.getItem(LS_OWNER_PASS) || "abc123";
  }

  function setOwnerPass(p) {
    localStorage.setItem(LS_OWNER_PASS, String(p));
    syncUserCloud("OWNER", String(p), "ALL");
  }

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

  function getGasUrl() {
    for (const k of ["sg_pribadi_url", "sirgayo_gas_url", "gasUrl", "urlAppsScript"]) {
      const v = localStorage.getItem(k);
      if (v && v.startsWith("https:")) return v.trim();
    }
    return "";
  }

  function syncUserCloud(role, pass, units) {
    const url = getGasUrl();
    if (!url) return;
    fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ action: "savePassword", role: role, password: pass, units: units || "ALL" })
    }).catch(() => {});
  }

  async function tarikAksesCloud() {
    const url = getGasUrl();
    if (!url) return;
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now());
      const data = await res.json();
      if (data && data.passwords && typeof data.passwords === "object") {
        const pMap = data.passwords;
        if (pMap["OWNER"]) localStorage.setItem(LS_OWNER_PASS, String(pMap["OWNER"]));
        const cloudUsers = [];
        Object.keys(pMap).forEach(k => {
          if (k !== "OWNER" && !k.startsWith("DEL:")) {
            cloudUsers.push({ nama: k, pass: String(pMap[k]), units: ["ALL"] });
          }
        });
        if (cloudUsers.length) {
          saveUsers(cloudUsers);
          const sel = document.getElementById("selLoginUser");
          if (sel) sel.innerHTML = cloudUsers.map((u, i) => `<option value="${i}">${u.nama}</option>`).join("");
        }
      }
    } catch (e) {}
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
          <h2 style="margin:0;font-size:17px;color:#0f172a;">Selamat Datang di Sistem Terpadu ${namaUsaha}</h2>
          <p style="margin:6px 0 0;font-size:12px;color:#475569;line-height:1.45;">
            Aplikasi jurnal keuangan harian, gudang, dan laporan terintegrasi. Masukkan password sesuai peran Anda untuk menjaga keamanan data.
          </p>
        </div>

        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:11px;margin-bottom:12px;">
          <label style="display:block;font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">👑 Masuk sebagai OWNER (Pemilik):</label>
          <div style="display:flex;gap:6px;">
            <input type="password" id="inpOwnerPass" autocomplete="off" placeholder="Password Owner (bawaan: abc123)" style="flex:1;padding:9px;border:1px solid #93c5fd;border-radius:8px;font-size:13px;background:#fff;color:#0f172a;">
            <button type="button" id="btnLoginOwner" style="padding:9px 14px;background:#1e3a8a;color:#fff;border:none;border-radius:8px;font-weight:800;font-size:12.5px;cursor:pointer;">Masuk</button>
          </div>
        </div>

        <div style="border-top:1px solid #e2e8f0;padding-top:12px;">
          <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;">👤 Masuk sebagai Pengguna / Staf:</label>
          <select id="selLoginUser" style="width:100%;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;background:#fff;color:#0f172a;">
            ${users.map((u, i) => `<option value="${i}">${u.nama}</option>`).join("")}
          </select>
          <input type="password" id="inpLoginPass" autocomplete="off" placeholder="Password Pengguna (bawaan: 123)" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;background:#fff;color:#0f172a;">
          <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#0f766e;font-weight:600;margin-bottom:10px;cursor:pointer;">
            <input type="checkbox" id="chkOwnerBypass"> Masuk dengan Password Master Owner (Jika staf lupa password)
          </label>
          <button type="button" id="btnLoginStaf" style="width:100%;padding:11px;background:#0f766e;color:#fff;border:none;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">
            🔐 Masuk sebagai Pengguna Terpilih
          </button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    document.getElementById("btnLoginOwner").onclick = () => {
      const p = document.getElementById("inpOwnerPass").value.trim();
      if (p !== getOwnerPass()) return alert("❌ Password Owner salah! (Password bawaan awal adalah abc123)");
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
      if (bypass) {
        if (pass !== getOwnerPass()) return alert("❌ Password Master Owner salah! Masukkan password Owner pada kotak di atas.");
      } else {
        if (pass !== String(u.pass || "123")) return alert("❌ Password Pengguna salah! (Password bawaan adalah 123)");
      }
      setActiveRole(u.nama, bypass);
      ov.remove();
      terapkanHakAkses();
    };
  }
/* akses.js Bagian 2B - Logika Tombol Akun, Kelola Pengguna & Penutup */
    document.getElementById("btnSwitchOwner").onclick = () => {
      const p = document.getElementById("inpSwitchOwnerPass").value.trim();
      if (p !== getOwnerPass()) return alert("❌ Password Owner salah! (Bawaan: abc123)");
      setActiveRole("OWNER", true);
      location.reload();
    };

    document.getElementById("btnSwitchStaf").onclick = () => {
      const idx = Number(document.getElementById("selSwitchUser").value);
      const u = getUsers()[idx];
      if (!u) return;
      const bypass = document.getElementById("chkSwitchBypass").checked;
      const pass = document.getElementById("inpSwitchPass").value.trim();
      if (bypass) {
        if (pass !== getOwnerPass()) return alert("❌ Password Master Owner salah! (Bawaan: abc123)");
      } else {
        if (pass !== String(u.pass || "123")) return alert("❌ Password Pengguna salah! (Bawaan: 123)");
      }
      setActiveRole(u.nama, bypass);
      location.reload();
    };

    document.getElementById("btnSimpanPass").onclick = () => {
      const pb = document.getElementById("inpPassBaru").value.trim();
      if (!pb) return alert("Isi password baru.");
      if (role === "OWNER") {
        setOwnerPass(pb);
        alert("✅ Password Owner berhasil diubah & disinkronkan ke Cloud!");
      } else {
        const list = getUsers();
        const target = list.find(x => x.nama === role);
        if (target) {
          target.pass = pb;
          saveUsers(list);
          syncUserCloud(target.nama, pb, "ALL");
          alert("✅ Password pengguna berhasil diperbarui & disinkronkan!");
        }
      }
      document.getElementById("inpPassBaru").value = "";
    };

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
        b.onclick = () => {
          const list = getUsers();
          const u = list[Number(b.dataset.rst)];
          u.pass = "123";
          saveUsers(list);
          syncUserCloud(u.nama, "123", "ALL");
          renderDaftarUser();
          alert("✅ Password direset ke 123");
        };
      });
      box.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = () => {
          const list = getUsers();
          const removed = list.splice(Number(b.dataset.del), 1)[0];
          saveUsers(list);
          if (removed) syncUserCloud("DEL:" + removed.nama, "-", "NONE");
          renderDaftarUser();
        };
      });
    }
    renderDaftarUser();

    if (document.getElementById("btnAddUser")) {
      document.getElementById("btnAddUser").onclick = () => {
        const inp = document.getElementById("inpUserBaru");
        const nama = inp.value.trim();
        if (!nama || nama.toUpperCase() === "OWNER") return;
        const list = getUsers();
        if (!list.some(x => x.nama.toLowerCase() === nama.toLowerCase())) {
          list.push({ nama, pass: "123", units: ["ALL"] });
          saveUsers(list);
          syncUserCloud(nama, "123", "ALL");
          renderDaftarUser();
        }
        inp.value = "";
      };
    }

    document.getElementById("btnCloseAkun").onclick = () => m.remove();
  }

  function initAuth() {
    tarikAksesCloud();
    renderLoginScreen();
    terapkanHakAkses();
    const inpStaf = document.getElementById("inpLoginPass");
    if (inpStaf) inpStaf.addEventListener("keydown", e => { if (e.key === "Enter") { const btn = document.getElementById("btnLoginStaf"); if (btn) btn.click(); } });
    const inpOwn = document.getElementById("inpOwnerPass");
    if (inpOwn) inpOwn.addEventListener("keydown", e => { if (e.key === "Enter") { const btn = document.getElementById("btnLoginOwner"); if (btn) btn.click(); } });
  }

  setInterval(() => { if (getActiveRole()) terapkanHakAkses(); }, 800);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAuth);
  else initAuth();
})();
