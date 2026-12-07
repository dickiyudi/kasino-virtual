/* ==========================================================================
   core/admin.js — Panel Admin Khusus Pemilik
   Dilindungi kode admin (dibuat saat pertama dibuka), statistik, daftar pemain,
   pengaturan bonus, dan manajemen API Provider game.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};

(function (App) {
  let unlocked = false;

  function fmt(n) {
    return Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
  }

  App.Admin = {
    render(container) {
      const data = App.State.getData();

      // Layar pembuatan kode admin pertama kali atau login admin
      if (!unlocked) {
        const isFirst = !data.adminCode;
        container.innerHTML = `
          <div class="panel" style="max-width:440px;margin:24px auto;">
            <h2 style="margin-bottom:8px;">🔐 Panel Admin Pemilik</h2>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">
              ${isFirst
                ? 'Belum ada kode admin. Buat kode rahasia admin sekarang untuk melindungi panel ini.'
                : 'Masukkan kode rahasia admin untuk membuka kontrol pemilik.'}
            </p>
            <div class="form-group" style="margin-bottom:12px;">
              <label class="form-label"><span>Kode Admin</span></label>
              <input id="admCodeInput" class="input-field" type="password" placeholder="${isFirst ? 'Buat kode (min 4 karakter)' : 'Masukkan kode admin'}">
            </div>
            <button id="admUnlockBtn" class="btn btn-primary btn-block">${isFirst ? 'Simpan Kode & Masuk' : 'Buka Panel Admin'}</button>
            <div id="admErr" style="margin-top:10px;"></div>
          </div>
        `;
        container.querySelector('#admUnlockBtn').addEventListener('click', () => {
          const val = container.querySelector('#admCodeInput').value.trim();
          const err = container.querySelector('#admErr');
          if (isFirst) {
            if (val.length < 4) {
              err.innerHTML = `<div class="result-banner lose">Kode minimal 4 karakter.</div>`;
              return;
            }
            data.adminCode = val;
            App.State.save();
            unlocked = true;
            App.UI.toast('Kode admin berhasil dibuat!', 'success');
            this.render(container);
          } else {
            if (val !== data.adminCode) {
              err.innerHTML = `<div class="result-banner lose">Kode admin salah!</div>`;
              return;
            }
            unlocked = true;
            this.render(container);
          }
        });
        return;
      }

      // Hitung ringkasan statistik global
      const users = data.users;
      const totalCoins = users.reduce((a, u) => a + u.balance + u.vault, 0);
      const totalWager = users.reduce((a, u) => a + u.totalWagered, 0);
      const totalWon = users.reduce((a, u) => a + u.totalWon, 0);

      const gameAgg = {};
      users.forEach(u => {
        Object.entries(u.gameCounts || {}).forEach(([k, v]) => { gameAgg[k] = (gameAgg[k] || 0) + v; });
      });
      const topGame = Object.entries(gameAgg).sort((a, b) => b[1] - a[1])[0];

      const sportAgg = {};
      data.sportsBets.forEach(sb => { sportAgg[sb.matchTitle] = (sportAgg[sb.matchTitle] || 0) + 1; });
      const topSport = Object.entries(sportAgg).sort((a, b) => b[1] - a[1])[0];

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">🛠️ Panel Admin Pemilik</h2>
          <button id="admLockBtn" class="btn btn-danger btn-sm">Kunci Panel</button>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">Total Pemain</div><div class="kpi-value">${users.length}</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Koin Beredar</div><div class="kpi-value accent">${fmt(totalCoins)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Taruhan</div><div class="kpi-value">${fmt(totalWager)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Kemenangan</div><div class="kpi-value">${fmt(totalWon)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Game Terlaris</div><div class="kpi-value" style="font-size:16px;">${topGame ? `${topGame[0].toUpperCase()} (${topGame[1]}x)` : 'Crash'}</div></div>
          <div class="kpi-card"><div class="kpi-label">Olahraga Terlaris</div><div class="kpi-value" style="font-size:14px;">${topSport ? `${topSport[0]} (${topSport[1]})` : 'Garuda FC vs Elang Utd'}</div></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:16px;">
          <div class="panel" style="margin:0;">
            <h3 style="margin-bottom:12px;">🎁 Atur Bonus & Hadiah</h3>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label"><span>Bonus Harian (Koin)</span></label>
              <input id="admDaily" class="input-field" type="number" value="${data.bonuses.dailyBonus}">
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label"><span>Jumlah Isi Ulang Gratis (Koin)</span></label>
              <input id="admRefill" class="input-field" type="number" value="${data.bonuses.freeRefill}">
            </div>
            <div class="form-group" style="margin-bottom:12px;">
              <label class="form-label"><span>Total Hadiah Race Mingguan (Koin)</span></label>
              <input id="admRace" class="input-field" type="number" value="${data.bonuses.racePrizePool}">
            </div>
            <button id="admSaveBonusBtn" class="btn btn-primary btn-block">Simpan Pengaturan Bonus</button>
          </div>

          <div class="panel" style="margin:0;">
            <h3 style="margin-bottom:12px;">🔌 Panel API Provider Game</h3>
            <div class="form-group" style="margin-bottom:6px;">
              <label class="form-label"><span>Nama Provider</span></label>
              <input id="pvName" class="input-field" placeholder="Contoh: Pragmatic Demo">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label class="form-label"><span>Base URL API</span></label>
              <input id="pvUrl" class="input-field" placeholder="https://api.provider.com/v1/games">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label class="form-label"><span>API Key (Opsional)</span></label>
              <input id="pvKey" class="input-field" placeholder="Kosongkan jika publik">
            </div>
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label"><span>Pola URL Launcher Game</span></label>
              <input id="pvLaunch" class="input-field" placeholder="https://launcher.provider.com/demo/{id}">
            </div>
            <button id="pvAddBtn" class="btn btn-blue btn-block">Tambah & Muat Provider</button>
            <div style="margin-top:10px;font-size:12px;color:var(--text-muted);">
              Provider terdaftar: ${data.providers.map(p => `<span class="pill pill-green" style="margin:2px;">${p.name}</span>`).join('')}
            </div>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-bottom:12px;">👥 Daftar Semua Akun Pemain</h3>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Pemain</th><th>Saldo</th><th>Vault</th><th>Taruhan</th><th>Menang</th><th>VIP</th><th>Riwayat</th></tr></thead>
              <tbody>
                ${users.map(u => {
                  const vip = App.State.getVipInfo(u).current;
                  return `
                    <tr>
                      <td>${u.avatar} <strong>${u.username}</strong></td>
                      <td style="color:var(--accent);font-weight:700;">${fmt(u.balance)}</td>
                      <td>${fmt(u.vault)}</td>
                      <td>${fmt(u.totalWagered)}</td>
                      <td>${fmt(u.totalWon)}</td>
                      <td><span style="color:${vip.color};font-weight:700;">${vip.name}</span></td>
                      <td><button class="btn btn-secondary btn-sm" data-view-user="${u.id}">Lihat (${u.bets.length})</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelector('#admLockBtn').addEventListener('click', () => { unlocked = false; this.render(container); });

      container.querySelector('#admSaveBonusBtn').addEventListener('click', () => {
        data.bonuses.dailyBonus = Math.max(10, Number(container.querySelector('#admDaily').value) || 500);
        data.bonuses.freeRefill = Math.max(100, Number(container.querySelector('#admRefill').value) || 1000);
        data.bonuses.racePrizePool = Math.max(1000, Number(container.querySelector('#admRace').value) || 25000);
        App.State.save();
        App.UI.toast('Pengaturan bonus berhasil diperbarui!', 'success');
      });

      container.querySelector('#pvAddBtn').addEventListener('click', () => {
        const name = container.querySelector('#pvName').value.trim();
        const baseUrl = container.querySelector('#pvUrl').value.trim();
        const apiKey = container.querySelector('#pvKey').value.trim();
        const launcherPattern = container.querySelector('#pvLaunch').value.trim();
        if (!name || !baseUrl) { App.UI.toast('Nama provider & Base URL wajib diisi.', 'error'); return; }
        data.providers.push({ id: 'pv_' + Date.now(), name, baseUrl, apiKey, launcherPattern });
        App.State.save();
        App.UI.toast(`Provider ${name} ditambahkan! Mencoba sinkronisasi...`, 'success');
        if (App.Catalog && App.Catalog.loadExternalProviders) App.Catalog.loadExternalProviders();
        this.render(container);
      });

      container.querySelectorAll('[data-view-user]').forEach(btn => {
        btn.addEventListener('click', () => {
          const pl = users.find(x => x.id === btn.dataset.viewUser);
          if (!pl) return;
          App.UI.openModal(`Riwayat Permainan: ${pl.username}`, `
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Saldo: ${fmt(pl.balance)} Koin • Total Taruhan: ${fmt(pl.totalWagered)} Koin</p>
            ${pl.bets.length === 0 ? '<p>Belum ada riwayat permainan.</p>' : `
              <div class="data-table-wrap">
                <table class="data-table">
                  <thead><tr><th>Game</th><th>Taruhan</th><th>Pengali</th><th>Bayaran</th></tr></thead>
                  <tbody>
                    ${pl.bets.slice(0, 25).map(b => `<tr><td>${b.gameName}</td><td>${fmt(b.bet)}</td><td>${b.multiplier}x</td><td>${fmt(b.payout)}</td></tr>`).join('')}
                  </tbody>
                </table>
              </div>
            `}
          `);
        });
      });
    }
  };
})(window.StakeDemo);
