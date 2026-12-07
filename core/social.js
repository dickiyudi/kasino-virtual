/* ==========================================================================
   core/social.js — Dompet/Vault, Promosi, VIP, Chat Publik, Akun, Provably Fair
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};

(function (App) {
  function fmt(n) {
    return Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
  }
  function fmtTime(iso) {
    try { return new Date(iso).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }); }
    catch (e) { return iso || '-'; }
  }

  App.Pages = {
    /* ================= DOMPET & VAULT ================= */
    renderWallet(container) {
      const u = App.State.getUser();
      const bonuses = App.State.getBonuses();
      const favGame = Object.entries(u.gameCounts || {}).sort((a, b) => b[1] - a[1])[0];

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">💼 Dompet Koin Virtual & Brankas (Vault)</h2>
          <span class="pill pill-green">100% Koin Virtual Gratis • Tanpa Uang Asli</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">Saldo Aktif</div><div class="kpi-value accent">${fmt(u.balance)} Koin</div></div>
          <div class="kpi-card"><div class="kpi-label">Brankas (Vault)</div><div class="kpi-value">${fmt(u.vault)} Koin</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Taruhan</div><div class="kpi-value">${fmt(u.totalWagered)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Kemenangan</div><div class="kpi-value">${fmt(u.totalWon)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Game Favorit</div><div class="kpi-value" style="font-size:16px;">${favGame ? favGame[0].toUpperCase() : 'Belum ada'}</div></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px;margin-bottom:16px;">
          <div class="panel" style="margin:0;">
            <h3 style="margin-bottom:8px;">⚡ Isi Ulang Gratis & Bonus Harian</h3>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">
              Tidak ada deposit uang asli maupun penarikan (withdraw). Gunakan koin virtual gratis di bawah ini:
            </p>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button id="wlRefillBtn" class="btn btn-primary btn-block">Isi Ulang Gratis (+${fmt(bonuses.freeRefill)} Koin jika saldo &lt; ${bonuses.refillThreshold})</button>
              <button id="wlDailyBtn" class="btn btn-blue btn-block">Klaim Bonus Harian (+${fmt(bonuses.dailyBonus)} Koin)</button>
            </div>
          </div>

          <div class="panel" style="margin:0;">
            <h3 style="margin-bottom:8px;">🔐 Brankas (Vault)</h3>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">
              Simpan koin di brankas agar aman dan tidak terpakai saat bermain.
            </p>
            <div class="form-group" style="margin-bottom:10px;">
              <input id="wlVaultAmt" class="input-field" type="number" min="1" value="200" placeholder="Jumlah koin">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button id="wlVaultIn" class="btn btn-primary btn-sm">Simpan ke Vault</button>
              <button id="wlVaultOut" class="btn btn-secondary btn-sm">Ambil dari Vault</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-bottom:12px;">🧾 Riwayat Transaksi Lengkap</h3>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Waktu</th><th>Jenis</th><th>Detail</th><th>Jumlah</th></tr></thead>
              <tbody>
                ${u.transactions.slice(0, 40).map(t => `
                  <tr>
                    <td>${fmtTime(t.time)}</td>
                    <td><strong>${t.type}</strong></td>
                    <td>${t.detail}</td>
                    <td style="font-weight:700;color:${t.amount >= 0 ? 'var(--accent)' : '#ff7a94'};">${t.amount >= 0 ? '+' : ''}${fmt(t.amount)} Koin</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelector('#wlRefillBtn').addEventListener('click', () => {
        const r = App.State.freeRefill();
        App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
        this.renderWallet(container);
      });
      container.querySelector('#wlDailyBtn').addEventListener('click', () => {
        const r = App.State.claimDailyBonus();
        App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
        this.renderWallet(container);
      });
      container.querySelector('#wlVaultIn').addEventListener('click', () => {
        const r = App.State.vaultTransfer('deposit', container.querySelector('#wlVaultAmt').value);
        App.UI.toast(r.msg, r.ok ? 'success' : 'error');
        this.renderWallet(container);
      });
      container.querySelector('#wlVaultOut').addEventListener('click', () => {
        const r = App.State.vaultTransfer('withdraw', container.querySelector('#wlVaultAmt').value);
        App.UI.toast(r.msg, r.ok ? 'success' : 'error');
        this.renderWallet(container);
      });
    },

    /* ================= PROMOSI & BONUS ================= */
    renderPromos(container) {
      const u = App.State.getUser();
      const bonuses = App.State.getBonuses();
      const leaderboard = [...App.State.getUsers()].sort((a, b) => b.totalWagered - a.totalWagered);
      const prizes = [0.4, 0.25, 0.15, 0.12, 0.08];

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">🎁 Promosi, Tantangan & Race Mingguan</h2>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-bottom:18px;">
          <div class="panel" style="margin:0;">
            <span class="pill pill-green">HARIAN</span>
            <h3 style="margin:8px 0 4px;">Bonus Harian Gratis</h3>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Klaim ${fmt(bonuses.dailyBonus)} koin virtual setiap hari sekali.</p>
            <button id="prDailyBtn" class="btn btn-primary btn-sm">Klaim Sekarang</button>
          </div>
          <div class="panel" style="margin:0;">
            <span class="pill pill-blue">CHAT RAIN</span>
            <h3 style="margin:8px 0 4px;">Hujan Koin di Chat</h3>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Bagikan 200 koin gratis acak ke semua pemain aktif di chat.</p>
            <button id="prRainBtn" class="btn btn-blue btn-sm">Picu Rain Sekarang 🌧️</button>
          </div>
          <div class="panel" style="margin:0;">
            <span class="pill pill-gold">DROPS ACAK</span>
            <h3 style="margin:8px 0 4px;">Hadiah Drop Saat Bermain</h3>
            <p style="font-size:13px;color:var(--text-muted);">Setiap putaran game memiliki peluang memunculkan hadiah koin acak (+50 hingga +250 koin) secara otomatis!</p>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-bottom:12px;">🎯 Tantangan Harian</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
            ${App.State.DEFAULT_CHALLENGES.map(ch => {
              const prog = Math.min(ch.target, u.challengeProgress[ch.game] || 0);
              const pct = Math.round((prog / ch.target) * 100);
              const claimed = u.claimedChallenges.includes(ch.id);
              const ready = prog >= ch.target && !claimed;
              return `
                <div class="kpi-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>${ch.title}</strong>
                    <span class="pill pill-green">+${ch.reward} Koin</span>
                  </div>
                  <div style="font-size:12px;color:var(--text-muted);margin:4px 0 8px;">${ch.desc} (${prog}/${ch.target})</div>
                  <div class="progress-bar" style="margin-bottom:10px;"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <button class="btn ${ready ? 'btn-primary' : 'btn-secondary'} btn-sm btn-block" data-claim-ch="${ch.id}" ${!ready ? 'disabled' : ''}>
                    ${claimed ? 'Sudah Diklaim ✓' : ready ? 'Klaim Hadiah' : 'Belum Selesai'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <h3>🏆 Race / Leaderboard Mingguan</h3>
            <span class="pill pill-gold">Total Hadiah: ${fmt(bonuses.racePrizePool)} Koin Virtual</span>
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Peringkat</th><th>Pemain</th><th>Level VIP</th><th>Total Taruhan</th><th>Estimasi Hadiah</th></tr></thead>
              <tbody>
                ${leaderboard.slice(0, 10).map((pl, idx) => {
                  const vip = App.State.getVipInfo(pl).current;
                  const est = idx < prizes.length ? Math.round(bonuses.racePrizePool * prizes[idx]) : 0;
                  return `
                    <tr>
                      <td><strong>#${idx + 1}</strong></td>
                      <td>${pl.avatar} ${pl.username} ${pl.id === u.id ? '<span class="pill pill-green">Kamu</span>' : ''}</td>
                      <td><span style="color:${vip.color};font-weight:700;">${vip.name}</span></td>
                      <td>${fmt(pl.totalWagered)} Koin</td>
                      <td style="color:var(--accent);font-weight:700;">${est > 0 ? '+' + fmt(est) + ' Koin' : '-'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelector('#prDailyBtn').addEventListener('click', () => {
        const r = App.State.claimDailyBonus();
        App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
      });
      container.querySelector('#prRainBtn').addEventListener('click', () => {
        const each = App.State.triggerRain(200);
        App.UI.toast(`🌧️ Rain berhasil! Setiap pemain aktif mendapat +${each} koin!`, 'success');
        App.Chat.renderMessages();
      });
      container.querySelectorAll('[data-claim-ch]').forEach(btn => {
        btn.addEventListener('click', () => {
          const r = App.State.claimChallenge(btn.dataset.claimCh);
          App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
          this.renderPromos(container);
        });
      });
    },

    /* ================= PROGRAM VIP ================= */
    renderVip(container) {
      const u = App.State.getUser();
      const vipInfo = App.State.getVipInfo(u);

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">👑 Program VIP Club</h2>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:10px;">
            <div>
              <div style="font-size:12px;color:var(--text-muted);">Level VIP Saat Ini</div>
              <div style="font-size:28px;font-weight:900;color:${vipInfo.current.color};">★ ${vipInfo.current.name}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;color:var(--text-muted);">Total Taruhan</div>
              <div style="font-size:20px;font-weight:800;">${fmt(u.totalWagered)} Koin</div>
            </div>
          </div>
          <div class="progress-bar" style="height:14px;margin-bottom:8px;">
            <div class="progress-fill" style="width:${vipInfo.progress.toFixed(1)}%"></div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);">
            ${vipInfo.next
              ? `Progress ke <strong>${vipInfo.next.name}</strong>: ${vipInfo.progress.toFixed(1)}% (butuh ${fmt(Math.max(0, vipInfo.next.minWager - u.totalWagered))} koin taruhan lagi)`
              : 'Selamat! Kamu berada di level tertinggi Diamond VIP!'}
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Rakeback Tersedia (${(vipInfo.current.rakeback * 100).toFixed(0)}%)</div>
            <div class="kpi-value accent">${fmt(u.rakebackPool)} Koin</div>
            <button class="btn btn-primary btn-sm btn-block" style="margin-top:10px;" data-vip-claim="rakeback">Klaim Rakeback</button>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Reload Harian VIP</div>
            <div class="kpi-value">${fmt(vipInfo.current.reload)} Koin</div>
            <button class="btn btn-blue btn-sm btn-block" style="margin-top:10px;" data-vip-claim="reload">Klaim Reload Harian</button>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Bonus Bulanan VIP</div>
            <div class="kpi-value">${fmt(vipInfo.current.monthly)} Koin</div>
            <button class="btn btn-secondary btn-sm btn-block" style="margin-top:10px;" data-vip-claim="monthly">Klaim Bonus Bulanan</button>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-bottom:12px;">Keuntungan Semua Tier VIP</h3>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Level</th><th>Syarat Taruhan</th><th>Rakeback</th><th>Reload Harian</th><th>Bonus Bulanan</th></tr></thead>
              <tbody>
                ${App.State.VIP_LEVELS.map(v => `
                  <tr style="${v.name === vipInfo.current.name ? 'background:rgba(0,231,1,0.08);' : ''}">
                    <td><strong style="color:${v.color};">★ ${v.name}</strong></td>
                    <td>${fmt(v.minWager)} Koin</td>
                    <td>${(v.rakeback * 100).toFixed(0)}%</td>
                    <td>${fmt(v.reload)} Koin</td>
                    <td>${fmt(v.monthly)} Koin</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-vip-claim]').forEach(btn => {
        btn.addEventListener('click', () => {
          const r = App.State.claimVipPerk(btn.dataset.vipClaim);
          App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
          this.renderVip(container);
        });
      });
    },

    /* ================= AKUN, PENGATURAN & RIWAYAT TARUHAN ================= */
    renderAccount(container, initialTab = 'profile') {
      const u = App.State.getUser();
      const s = App.State.getSettings();
      const vip = App.State.getVipInfo(u).current;
      let tab = initialTab;
      let filterGame = 'all';
      let filterDate = '';

      const renderInner = () => {
        const gameNames = [...new Set(u.bets.map(b => b.gameName))];
        const filteredBets = u.bets.filter(b => {
          if (filterGame !== 'all' && b.gameName !== filterGame) return false;
          if (filterDate && !b.time.startsWith(filterDate)) return false;
          return true;
        });

        container.innerHTML = `
          <div class="section-header">
            <h2 class="section-title">👤 Akun, Pengaturan & Riwayat Taruhan</h2>
          </div>
          <div class="tabs-row">
            <button class="tab-btn ${tab === 'profile' ? 'active' : ''}" data-acc-tab="profile">Profil & Pengaturan</button>
            <button class="tab-btn ${tab === 'history' ? 'active' : ''}" data-acc-tab="history">Riwayat Taruhan (${u.bets.length})</button>
          </div>

          ${tab === 'profile' ? `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
              <div class="panel" style="margin:0;">
                <h3 style="margin-bottom:12px;">Profil Pemain</h3>
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
                  <div style="width:54px;height:54px;border-radius:50%;background:var(--bg-card);border:2px solid var(--accent);display:grid;place-items:center;font-size:28px;">${u.avatar}</div>
                  <div>
                    <strong style="font-size:17px;">${u.username}</strong>
                    <div style="font-size:12px;color:var(--text-muted);">Bergabung: ${fmtTime(u.joinedAt)} • VIP <span style="color:${vip.color};font-weight:700;">${vip.name}</span></div>
                  </div>
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                  <label class="form-label"><span>Nama Pemain</span></label>
                  <input id="acName" class="input-field" value="${u.username}">
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                  <label class="form-label"><span>Pilih Avatar</span></label>
                  <select id="acAvatar" class="input-field">
                    ${['🦊','🐯','🐉','🦅','💎','🤖','👾','🦁'].map(av => `<option value="${av}" ${u.avatar === av ? 'selected' : ''}>${av} Avatar</option>`).join('')}
                  </select>
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                  <label class="form-label"><span>Batas Taruhan Harian (Koin)</span><span>Terpakai hari ini: ${fmt(u.dailyWagered)}</span></label>
                  <input id="acLimit" class="input-field" type="number" min="100" value="${u.dailyLimit}">
                </div>
                <div class="form-group" style="margin-bottom:12px;">
                  <label class="form-label"><span>Pengingat Waktu Bermain (Menit)</span></label>
                  <input id="acRemind" class="input-field" type="number" min="5" value="${u.timeReminderMin}">
                </div>
                <button id="acSaveBtn" class="btn btn-primary btn-block">Simpan Perubahan Profil</button>
              </div>

              <div class="panel" style="margin:0;">
                <h3 style="margin-bottom:12px;">Preferensi Aplikasi</h3>
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
                  <span>Efek Suara Game</span>
                  <button id="acSoundBtn" class="btn ${s.sound ? 'btn-primary' : 'btn-secondary'} btn-sm">${s.sound ? 'ON 🔊' : 'OFF 🔇'}</button>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
                  <span>Animasi & Confetti</span>
                  <button id="acAnimBtn" class="btn ${s.animations ? 'btn-primary' : 'btn-secondary'} btn-sm">${s.animations ? 'ON ✨' : 'OFF'}</button>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;">
                  <span>Bahasa</span>
                  <span class="pill pill-green">Bahasa Indonesia (ID)</span>
                </div>
              </div>
            </div>
          ` : `
            <div class="panel">
              <div class="filter-bar" style="margin-bottom:14px;">
                <select id="bhGameFilter">
                  <option value="all">Semua Game</option>
                  ${gameNames.map(g => `<option value="${g}" ${filterGame === g ? 'selected' : ''}>${g}</option>`).join('')}
                </select>
                <input id="bhDateFilter" type="date" value="${filterDate}">
                <button id="bhResetFilter" class="btn btn-secondary btn-sm">Reset Filter</button>
              </div>
              <div class="data-table-wrap">
                <table class="data-table">
                  <thead><tr><th>Waktu</th><th>Game</th><th>Taruhan</th><th>Pengali</th><th>Bayaran</th><th>Detail</th></tr></thead>
                  <tbody>
                    ${filteredBets.length === 0 ? '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">Belum ada riwayat taruhan yang cocok.</td></tr>' :
                      filteredBets.slice(0, 60).map(b => `
                        <tr>
                          <td>${fmtTime(b.time)}</td>
                          <td><strong>${b.gameName}</strong></td>
                          <td>${fmt(b.bet)} Koin</td>
                          <td>${b.multiplier.toFixed(2)}x</td>
                          <td style="font-weight:700;color:${b.payout > 0 ? 'var(--accent)' : '#ff7a94'};">${fmt(b.payout)} Koin</td>
                          <td style="color:var(--text-muted);">${b.meta || '-'}</td>
                        </tr>
                      `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `}
        `;

        container.querySelectorAll('[data-acc-tab]').forEach(btn => {
          btn.addEventListener('click', () => { tab = btn.dataset.accTab; renderInner(); });
        });
        const saveBtn = container.querySelector('#acSaveBtn');
        if (saveBtn) {
          saveBtn.addEventListener('click', () => {
            App.State.updateProfile(
              container.querySelector('#acName').value,
              container.querySelector('#acAvatar').value,
              container.querySelector('#acLimit').value,
              container.querySelector('#acRemind').value
            );
            App.UI.toast('Profil & batas bermain disimpan!', 'success');
            renderInner();
          });
        }
        const soundBtn = container.querySelector('#acSoundBtn');
        if (soundBtn) soundBtn.addEventListener('click', () => { App.State.setSettings({ sound: !s.sound }); renderInner(); });
        const animBtn = container.querySelector('#acAnimBtn');
        if (animBtn) animBtn.addEventListener('click', () => { App.State.setSettings({ animations: !s.animations }); renderInner(); });

        const gf = container.querySelector('#bhGameFilter');
        if (gf) gf.addEventListener('change', () => { filterGame = gf.value; renderInner(); });
        const df = container.querySelector('#bhDateFilter');
        if (df) df.addEventListener('change', () => { filterDate = df.value; renderInner(); });
        const rf = container.querySelector('#bhResetFilter');
        if (rf) rf.addEventListener('click', () => { filterGame = 'all'; filterDate = ''; renderInner(); });
      };

      renderInner();
    },

    /* ================= PROVABLY FAIR ================= */
    renderFair(container) {
      const f = App.State.getFairData();
      const serverHash = App.Fair.sha256(f.serverSeed);

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">🛡️ Provably Fair & Verifikasi RNG</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
          <div class="panel" style="margin:0;">
            <h3 style="margin-bottom:10px;">Seed Aktif Saat Ini</h3>
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label"><span>Hash Server Seed (SHA-256)</span></label>
              <input class="input-field" readonly value="${serverHash}">
            </div>
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label"><span>Client Seed (Bisa Diubah)</span></label>
              <input id="pfClient" class="input-field" value="${f.clientSeed}">
            </div>
            <div class="form-group" style="margin-bottom:12px;">
              <label class="form-label"><span>Nonce Saat Ini</span></label>
              <input class="input-field" readonly value="${f.nonce}">
            </div>
            <button id="pfRotateBtn" class="btn btn-primary btn-block">Rotasi Seed & Buka Server Seed Lama</button>
            <div id="pfOldSeedBox" style="margin-top:10px;"></div>
          </div>

          <div class="panel" style="margin:0;">
            <h3 style="margin-bottom:10px;">Alat Verifikasi Hasil</h3>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label"><span>Server Seed (Mentah)</span></label>
              <input id="vfServer" class="input-field" value="${f.serverSeed}">
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label"><span>Client Seed</span></label>
              <input id="vfClient" class="input-field" value="${f.clientSeed}">
            </div>
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label"><span>Nonce</span></label>
              <input id="vfNonce" class="input-field" type="number" min="0" value="${Math.max(0, f.nonce - 1)}">
            </div>
            <button id="vfCheckBtn" class="btn btn-blue btn-block">Verifikasi Hasil</button>
            <div id="vfOutput" style="margin-top:12px;font-size:13px;"></div>
          </div>
        </div>
      `;

      container.querySelector('#pfRotateBtn').addEventListener('click', () => {
        const old = App.State.rotateSeeds(container.querySelector('#pfClient').value);
        App.UI.toast('Seed baru aktif! Server seed lama ditampilkan untuk diverifikasi.', 'success');
        this.renderFair(container);
        const box = container.querySelector('#pfOldSeedBox');
        if (box) box.innerHTML = `<div class="result-banner info" style="word-break:break-all;">Server Seed Lama: ${old}</div>`;
      });

      const runVerify = () => {
        const sv = container.querySelector('#vfServer').value;
        const cl = container.querySelector('#vfClient').value;
        const nc = Number(container.querySelector('#vfNonce').value) || 0;
        const out = App.Fair.verify('all', sv, cl, nc);
        container.querySelector('#vfOutput').innerHTML = `
          <div style="background:var(--bg-card);padding:12px;border-radius:8px;line-height:1.7;word-break:break-all;">
            <div><strong>SHA-256 Hash:</strong> <span style="color:var(--accent);">${out.serverHash.slice(0, 32)}...</span></div>
            <div><strong>Float RNG:</strong> ${out.float}</div>
            <div><strong>Hasil Dice:</strong> ${out.dice} • <strong>Crash:</strong> ${out.crash}x • <strong>Limbo:</strong> ${out.limbo}x • <strong>Roulette:</strong> ${out.roulette}</div>
          </div>
        `;
      };
      container.querySelector('#vfCheckBtn').addEventListener('click', runVerify);
      runVerify();
    },

    /* ================= FORUM & BANTUAN ================= */
    renderForumHelp(container, mode) {
      if (mode === 'forum') {
        container.innerHTML = `
          <div class="section-header"><h2 class="section-title">💬 Forum Komunitas Virtual</h2></div>
          <div class="panel">
            <h3 style="margin-bottom:10px;">Diskusi Populer Minggu Ini</h3>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div class="kpi-card"><strong>🚀 Strategi Auto-Cashout di Crash</strong><div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Oleh RakaJaya • 24 balasan • Diskusi target 1.5x vs 2.5x untuk latihan manajemen koin virtual.</div></div>
              <div class="kpi-card"><strong>💣 Pola 3 Bom di Mines untuk Pemula</strong><div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Oleh SintaPro • 19 balasan • Berbagi pengalaman membuka 5 kotak aman berturut-turut.</div></div>
              <div class="kpi-card"><strong>🛡️ Cara Membaca Verifikasi SHA-256 Provably Fair</strong><div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Oleh Moderator • 41 balasan • Panduan lengkap memeriksa server seed, client seed, dan nonce.</div></div>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div class="section-header"><h2 class="section-title">❓ Pusat Bantuan & FAQ</h2></div>
          <div class="panel" style="line-height:1.8;">
            <p><strong>Apakah situs ini menggunakan uang asli?</strong><br>Tidak. Seluruh saldo menggunakan <strong>Koin Virtual Gratis</strong>. Tidak ada payment gateway, tidak ada deposit uang asli, dan tidak ada penarikan (withdraw).</p><br>
            <p><strong>Bagaimana cara mengisi ulang koin jika habis?</strong><br>Klik tombol <strong>+</strong> di samping saldo atau buka menu <strong>Dompet</strong>, lalu klik <strong>Isi Ulang Gratis</strong> saat saldo berada di bawah batas isi ulang (default 100 koin).</p><br>
            <p><strong>Bagaimana cara mengirim tip di chat?</strong><br>Buka panel Chat di pojok kanan atas, lalu ketik perintah <code>/tip @RakaJaya 50</code> untuk mengirim 50 koin virtual.</p><br>
            <p><strong>Bagaimana cara membuka Panel Admin?</strong><br>Klik tombol <strong>Panel Admin</strong> di bagian bawah sidebar kiri dan buat kode rahasia admin saat pertama kali membukanya.</p>
          </div>
        `;
      }
    }
  };

  /* ================= CHAT PUBLIK DRAWER ================= */
  let modMode = false;

  App.Chat = {
    toggle() {
      const el = document.getElementById('chatPanel');
      if (!el) return;
      el.classList.toggle('open');
      this.renderMessages();
    },
    renderMessages() {
      const box = document.getElementById('chatMessages');
      const onlineEl = document.getElementById('chatOnlineCount');
      if (!box) return;
      const users = App.State.getUsers();
      if (onlineEl) onlineEl.textContent = `${users.length} Pemain Online`;
      const msgs = App.State.getData().chat;
      box.innerHTML = msgs.map(m => `
        <div class="chat-msg ${m.rain ? 'rain-msg' : ''}">
          <div class="chat-msg-head">
            <span><span class="chat-user">${m.user}</span><span class="chat-vip-tag">${m.vip}</span></span>
            ${modMode && m.user !== 'Sistem' ? `
              <span class="chat-mod-actions">
                <button type="button" data-del-msg="${m.id}">Hapus</button>
                <button type="button" data-mute-user="${m.user}">Bisukan</button>
              </span>
            ` : ''}
          </div>
          <div>${m.text}</div>
        </div>
      `).join('');
      box.scrollTop = box.scrollHeight;

      box.querySelectorAll('[data-del-msg]').forEach(btn => {
        btn.addEventListener('click', () => {
          const list = App.State.getData().chat;
          const idx = list.findIndex(x => x.id === btn.dataset.delMsg);
          if (idx >= 0) { list.splice(idx, 1); App.State.save(); this.renderMessages(); }
        });
      });
      box.querySelectorAll('[data-mute-user]').forEach(btn => {
        btn.addEventListener('click', () => {
          const u = App.State.getUsers().find(x => x.username === btn.dataset.muteUser);
          if (u) {
            u.muted = !u.muted;
            App.State.save();
            App.UI.toast(`${u.username} ${u.muted ? 'dibisukan' : 'diaktifkan kembali'}.`, 'warn');
          }
        });
      });
    },
    init() {
      const form = document.getElementById('chatForm');
      const input = document.getElementById('chatInput');
      const modBtn = document.getElementById('chatModBtn');
      const rainBtn = document.getElementById('chatRainBtn');
      const closeBtn = document.getElementById('chatCloseBtn');

      if (closeBtn) closeBtn.addEventListener('click', () => this.toggle());
      if (modBtn) {
        modBtn.addEventListener('click', () => {
          modMode = !modMode;
          modBtn.className = modMode ? 'btn btn-danger btn-sm' : 'btn btn-secondary btn-sm';
          modBtn.textContent = modMode ? 'Mod: ON' : 'Mod';
          this.renderMessages();
        });
      }
      if (rainBtn) {
        rainBtn.addEventListener('click', () => {
          const each = App.State.triggerRain(200);
          App.UI.toast(`🌧️ Rain dibagikan! +${each} koin per pemain.`, 'success');
          this.renderMessages();
        });
      }
      document.querySelectorAll('.chat-emoji-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          input.value += btn.textContent;
          input.focus();
        });
      });
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const u = App.State.getUser();
          if (u.muted) { App.UI.toast('Akun kamu sedang dibisukan oleh moderator.', 'error'); return; }
          const text = input.value.trim();
          if (!text) return;

          // Perintah /tip @nama jumlah
          if (text.startsWith('/tip ')) {
            const parts = text.split(/\s+/);
            const target = (parts[1] || '').replace(/^@/, '');
            const amt = Number(parts[2]);
            const r = App.State.tipPlayer(target, amt);
            App.UI.toast(r.msg, r.ok ? 'success' : 'error');
            if (r.ok) {
              App.State.getData().chat.push({
                id: 'm_' + Date.now(),
                user: u.username,
                vip: App.State.getVipInfo(u).current.name,
                text: `💸 Mengirim tip ${amt} Koin ke @${target}!`,
                time: new Date().toISOString(),
                rain: false
              });
              App.State.save();
            }
            input.value = '';
            this.renderMessages();
            return;
          }

          App.State.getData().chat.push({
            id: 'm_' + Date.now(),
            user: u.username,
            vip: App.State.getVipInfo(u).current.name,
            text: text.replace(/</g, '&lt;').replace(/>/g, '&gt;'),
            time: new Date().toISOString(),
            rain: false
          });
          if (App.State.getData().chat.length > 80) App.State.getData().chat.shift();
          App.State.save();
          input.value = '';
          this.renderMessages();
        });
      }
      this.renderMessages();
    }
  };
})(window.StakeDemo);
