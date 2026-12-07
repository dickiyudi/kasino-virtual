/* ==========================================================================
   games/livecasino.js — Live Casino Virtual (Dealer Animasi + Meja Interaktif)
   Menampilkan lobi meja live (Roulette, Blackjack, Baccarat) dengan nama dealer.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const LIVE_TABLES = [
    { id: 'live_roulette_1', name: 'Lightning Roulette Virtual', type: 'roulette', dealer: 'Dealer Clara', avatar: '👩‍💼', players: 128, minBet: 10 },
    { id: 'live_bj_1', name: 'VIP Blackjack Studio A', type: 'blackjack', dealer: 'Dealer Marco', avatar: '🤵', players: 64, minBet: 25 },
    { id: 'live_baccarat_1', name: 'Speed Baccarat Salon', type: 'baccarat', dealer: 'Dealer Mei Lin', avatar: '👩‍💻', players: 92, minBet: 20 },
    { id: 'live_roulette_2', name: 'Auto Roulette Jakarta', type: 'roulette', dealer: 'Dealer Rina', avatar: '👩', players: 81, minBet: 10 }
  ];

  App.Games.livecasino = {
    TABLES: LIVE_TABLES,
    cleanup() {
      App.Games.roulette.cleanup();
    },
    render(container, tableId = null) {
      if (tableId) {
        const tbl = LIVE_TABLES.find(t => t.id === tableId) || LIVE_TABLES[0];
        container.innerHTML = `
          <div class="panel" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;background:linear-gradient(135deg,#1a2c38,#122634);">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:50px;height:50px;border-radius:50%;background:var(--bg-card);border:2px solid var(--accent);display:grid;place-items:center;font-size:26px;">${tbl.avatar}</div>
              <div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="pill pill-red">● LIVE DEMO</span>
                  <strong>${tbl.name}</strong>
                </div>
                <div style="font-size:12px;color:var(--text-muted);">${tbl.dealer} • ${tbl.players} pemain di meja virtual • Koin Virtual</div>
              </div>
            </div>
            <button id="lcBackBtn" class="btn btn-secondary btn-sm">← Semua Meja Live</button>
          </div>
          <div id="lcTableMount"></div>
        `;
        container.querySelector('#lcBackBtn').addEventListener('click', () => this.render(container, null));
        const mount = container.querySelector('#lcTableMount');
        if (tbl.type === 'roulette') App.Games.roulette.render(mount, { title: `🎥 ${tbl.name}`, gameId: tbl.id, gameName: tbl.name });
        else if (tbl.type === 'blackjack') App.Games.blackjack.render(mount, { title: `🎥 ${tbl.name}`, gameId: tbl.id, gameName: tbl.name });
        else App.Games.baccarat.render(mount, { title: `🎥 ${tbl.name}`, gameId: tbl.id, gameName: tbl.name });
        return;
      }

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">🎥 Live Casino (Dealer Virtual Demo)</h2>
          <span class="pill pill-green">Animasi Meja Interaktif • Tanpa Uang Asli</span>
        </div>
        <div class="game-grid">
          ${LIVE_TABLES.map(t => `
            <div class="game-card">
              <div class="game-thumb" style="background:linear-gradient(135deg,#183042,#0d1b26);" data-open-live="${t.id}">
                <span class="game-rtp-badge" style="color:#ff7a94;">● LIVE</span>
                <div style="text-align:center;">
                  <div style="font-size:44px;">${t.avatar}</div>
                  <div style="font-size:11px;color:var(--accent);font-weight:700;margin-top:4px;">${t.dealer}</div>
                </div>
              </div>
              <div class="game-card-body">
                <div class="game-card-title">${t.name}</div>
                <div class="game-card-provider">👥 ${t.players} online • Min ${t.minBet} koin</div>
                <div class="game-card-actions">
                  <button class="btn btn-primary btn-sm btn-block" data-open-live="${t.id}">Duduk di Meja</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      container.querySelectorAll('[data-open-live]').forEach(el => {
        el.addEventListener('click', () => this.render(container, el.dataset.openLive));
      });
    }
  };
})(window.StakeDemo);
