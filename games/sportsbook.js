/* ==========================================================================
   games/sportsbook.js — Sportsbook Koin Virtual
   Sepak Bola, Basket, Tenis, E-Sports | Odds 1X2, Over/Under, Handicap | Bet Slip
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const MATCHES = [
    {
      id: 'sp_1', sport: 'Sepak Bola', league: 'Liga Nusantara Premier', time: 'LIVE 34\'',
      home: 'Garuda FC', away: 'Elang United',
      markets: {
        '1X2': [{ lbl: 'Garuda FC (1)', odd: 1.85 }, { lbl: 'Seri (X)', odd: 3.40 }, { lbl: 'Elang Utd (2)', odd: 4.10 }],
        'Over/Under': [{ lbl: 'Over 2.5 Gol', odd: 1.92 }, { lbl: 'Under 2.5 Gol', odd: 1.88 }],
        'Handicap': [{ lbl: 'Garuda -0.5', odd: 1.90 }, { lbl: 'Elang +0.5', odd: 1.90 }]
      }
    },
    {
      id: 'sp_2', sport: 'Sepak Bola', league: 'Champions Cup Virtual', time: 'Hari Ini 20:00',
      home: 'Madrid Royal', away: 'London Blues',
      markets: {
        '1X2': [{ lbl: 'Madrid (1)', odd: 2.10 }, { lbl: 'Seri (X)', odd: 3.30 }, { lbl: 'London (2)', odd: 3.45 }],
        'Over/Under': [{ lbl: 'Over 2.5 Gol', odd: 1.80 }, { lbl: 'Under 2.5 Gol', odd: 2.02 }],
        'Handicap': [{ lbl: 'Madrid -0.5', odd: 2.08 }, { lbl: 'London +0.5', odd: 1.76 }]
      }
    },
    {
      id: 'sp_3', sport: 'Basket', league: 'Pro Hoops League', time: 'Q2 • 06:12',
      home: 'Jakarta Satria', away: 'Bandung Prawira',
      markets: {
        '1X2': [{ lbl: 'Jakarta (1)', odd: 1.65 }, { lbl: 'Bandung (2)', odd: 2.25 }],
        'Over/Under': [{ lbl: 'Over 164.5 Poin', odd: 1.90 }, { lbl: 'Under 164.5 Poin', odd: 1.90 }],
        'Handicap': [{ lbl: 'Jakarta -3.5', odd: 1.92 }, { lbl: 'Bandung +3.5', odd: 1.88 }]
      }
    },
    {
      id: 'sp_4', sport: 'Tenis', league: 'Grand Open Virtual', time: 'Set 2',
      home: 'A. Alcaraz (V)', away: 'J. Sinner (V)',
      markets: {
        '1X2': [{ lbl: 'Alcaraz (1)', odd: 1.95 }, { lbl: 'Sinner (2)', odd: 1.87 }],
        'Over/Under': [{ lbl: 'Over 22.5 Game', odd: 1.85 }, { lbl: 'Under 22.5 Game', odd: 1.95 }],
        'Handicap': [{ lbl: 'Alcaraz +1.5', odd: 1.78 }, { lbl: 'Sinner -1.5', odd: 2.05 }]
      }
    },
    {
      id: 'sp_5', sport: 'E-Sports', league: 'MLBB & Valorant Masters', time: 'BO3 • Map 1',
      home: 'RRQ Virtual', away: 'ONIC Virtual',
      markets: {
        '1X2': [{ lbl: 'RRQ (1)', odd: 2.05 }, { lbl: 'ONIC (2)', odd: 1.78 }],
        'Over/Under': [{ lbl: 'Over 2.5 Map', odd: 1.95 }, { lbl: 'Under 2.5 Map', odd: 1.85 }],
        'Handicap': [{ lbl: 'RRQ +1.5 Map', odd: 1.45 }, { lbl: 'ONIC -1.5 Map', odd: 2.70 }]
      }
    }
  ];

  let activeSport = 'Semua';
  let activeTab = 'matches'; // matches | mybets
  let slip = null; // { matchId, matchTitle, market, selection, odd }

  App.Games.sportsbook = {
    MATCHES,
    cleanup() {},
    render(container) {
      const sports = ['Semua', 'Sepak Bola', 'Basket', 'Tenis', 'E-Sports'];
      const myBets = App.State.getData().sportsBets.filter(b => b.userId === App.State.getUser().id);
      const filtered = activeSport === 'Semua' ? MATCHES : MATCHES.filter(m => m.sport === activeSport);

      container.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">⚽ Sportsbook Virtual</h2>
          <div class="tabs-row" style="margin:0;">
            <button class="tab-btn ${activeTab === 'matches' ? 'active' : ''}" data-sp-tab="matches">Pertandingan</button>
            <button class="tab-btn ${activeTab === 'mybets' ? 'active' : ''}" data-sp-tab="mybets">Taruhan Saya (${myBets.length})</button>
          </div>
        </div>

        <div class="sports-layout">
          <div>
            ${activeTab === 'matches' ? `
              <div class="tabs-row">
                ${sports.map(s => `<button class="tab-btn ${activeSport === s ? 'active' : ''}" data-sport="${s}">${s}</button>`).join('')}
              </div>
              ${filtered.map(m => `
                <div class="match-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
                    <span>${m.sport} • ${m.league}</span>
                    <span class="pill pill-green">${m.time}</span>
                  </div>
                  <div style="font-size:16px;font-weight:800;margin-bottom:8px;">${m.home} vs ${m.away}</div>
                  ${Object.entries(m.markets).map(([mName, opts]) => `
                    <div style="font-size:11px;color:var(--text-dim);margin-top:8px;">${mName}</div>
                    <div class="odds-row">
                      ${opts.map(o => {
                        const isSel = slip && slip.matchId === m.id && slip.selection === o.lbl;
                        return `
                          <button class="odd-btn ${isSel ? 'selected' : ''}"
                            data-mid="${m.id}" data-mtitle="${m.home} vs ${m.away}"
                            data-market="${mName}" data-sel="${o.lbl}" data-odd="${o.odd}">
                            <span>${o.lbl}</span>
                            <span class="odd-val">${o.odd.toFixed(2)}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  `).join('')}
                </div>
              `).join('')}
            ` : `
              <div class="panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                  <h3>Daftar Taruhan Olahraga</h3>
                  <button id="spSettleAllBtn" class="btn btn-blue btn-sm">Simulasikan Hasil Semua Taruhan Aktif</button>
                </div>
                ${myBets.length === 0 ? `<p style="color:var(--text-muted);">Belum ada taruhan olahraga. Pilih odds di tab Pertandingan.</p>` : `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <thead><tr><th>Pertandingan</th><th>Pilihan</th><th>Odds</th><th>Taruhan</th><th>Status</th><th>Aksi</th></tr></thead>
                      <tbody>
                        ${myBets.map(b => `
                          <tr>
                            <td>${b.matchTitle}</td>
                            <td>${b.market}: <strong>${b.selection}</strong></td>
                            <td>${b.odd.toFixed(2)}x</td>
                            <td>${b.stake} koin</td>
                            <td>
                              ${b.status === 'aktif' ? '<span class="pill pill-gold">Aktif</span>' :
                                b.status === 'menang' ? `<span class="pill pill-green">Menang +${b.payout}</span>` :
                                '<span class="pill pill-red">Kalah</span>'}
                            </td>
                            <td>
                              ${b.status === 'aktif' ? `<button class="btn btn-primary btn-sm" data-settle-id="${b.id}">Selesaikan</button>` : '-'}
                            </td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                `}
              </div>
            `}
          </div>

          <div class="betslip-panel">
            <h3 style="margin-bottom:10px;">🎫 Bet Slip</h3>
            ${!slip ? `
              <p style="color:var(--text-muted);font-size:13px;">Klik tombol odds pada pertandingan untuk menambahkannya ke Bet Slip.</p>
            ` : `
              <div style="background:var(--bg-card);padding:12px;border-radius:8px;margin-bottom:12px;">
                <div style="font-size:12px;color:var(--text-muted);">${slip.matchTitle}</div>
                <div style="font-weight:800;margin:4px 0;">${slip.market}: ${slip.selection}</div>
                <div style="color:var(--accent);font-weight:800;">Odds: ${slip.odd.toFixed(2)}x</div>
              </div>
              <div class="form-group" style="margin-bottom:10px;">
                <label class="form-label"><span>Jumlah Koin</span></label>
                <input id="spStake" class="input-field" type="number" min="1" value="100">
              </div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:12px;">
                <span style="color:var(--text-muted);">Potensi Menang:</span>
                <strong id="spPotWin" style="color:var(--accent);">${(100 * slip.odd).toFixed(2)} Koin</strong>
              </div>
              <button id="spPlaceBtn" class="btn btn-primary btn-block">Pasang Taruhan</button>
              <button id="spClearSlipBtn" class="btn btn-secondary btn-sm btn-block" style="margin-top:6px;">Hapus Slip</button>
            `}
            <div id="spSlipMsg" style="margin-top:10px;"></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-sp-tab]').forEach(btn => {
        btn.addEventListener('click', () => { activeTab = btn.dataset.spTab; this.render(container); });
      });
      container.querySelectorAll('[data-sport]').forEach(btn => {
        btn.addEventListener('click', () => { activeSport = btn.dataset.sport; this.render(container); });
      });
      container.querySelectorAll('.odd-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          App.Sound.click();
          slip = {
            matchId: btn.dataset.mid,
            matchTitle: btn.dataset.mtitle,
            market: btn.dataset.market,
            selection: btn.dataset.sel,
            odd: Number(btn.dataset.odd)
          };
          this.render(container);
        });
      });

      const stakeEl = container.querySelector('#spStake');
      const potEl = container.querySelector('#spPotWin');
      if (stakeEl && potEl && slip) {
        stakeEl.addEventListener('input', () => {
          potEl.textContent = `${((Number(stakeEl.value) || 0) * slip.odd).toFixed(2)} Koin`;
        });
      }

      const placeBtn = container.querySelector('#spPlaceBtn');
      if (placeBtn && slip) {
        placeBtn.addEventListener('click', () => {
          const stake = Number(stakeEl.value);
          const res = App.State.placeBet(stake, 'sportsbook', `Sportsbook: ${slip.matchTitle}`);
          if (!res.ok) {
            App.UI.toast(res.msg, 'error');
            return;
          }
          App.State.getData().sportsBets.unshift({
            id: 'sb_' + Date.now(),
            userId: App.State.getUser().id,
            matchId: slip.matchId,
            matchTitle: slip.matchTitle,
            market: slip.market,
            selection: slip.selection,
            odd: slip.odd,
            stake,
            payout: 0,
            status: 'aktif',
            time: new Date().toISOString()
          });
          App.State.save();
          App.Sound.click();
          App.UI.toast(`Taruhan ${stake} koin pada ${slip.selection} berhasil dipasang!`, 'success');
          slip = null;
          activeTab = 'mybets';
          this.render(container);
        });
      }

      const clearBtn = container.querySelector('#spClearSlipBtn');
      if (clearBtn) clearBtn.addEventListener('click', () => { slip = null; this.render(container); });

      function settleOne(betObj) {
        if (betObj.status !== 'aktif') return;
        // Probabilitas menang wajar berdasarkan odds (dengan margin 4%)
        const winProb = Math.min(0.92, Math.max(0.05, 0.96 / betObj.odd));
        const fair = App.Fair.nextFloat();
        const won = fair.value < winProb;
        betObj.status = won ? 'menang' : 'kalah';
        betObj.payout = won ? Number((betObj.stake * betObj.odd).toFixed(2)) : 0;
        App.State.settleBet('sportsbook', `Sportsbook: ${betObj.matchTitle}`, betObj.stake, betObj.payout, won ? betObj.odd : 0, betObj.selection);
      }

      container.querySelectorAll('[data-settle-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const b = App.State.getData().sportsBets.find(x => x.id === btn.dataset.settleId);
          if (b) { settleOne(b); this.render(container); }
        });
      });

      const settleAllBtn = container.querySelector('#spSettleAllBtn');
      if (settleAllBtn) {
        settleAllBtn.addEventListener('click', () => {
          const actives = App.State.getData().sportsBets.filter(b => b.userId === App.State.getUser().id && b.status === 'aktif');
          if (actives.length === 0) { App.UI.toast('Tidak ada taruhan aktif.', 'warn'); return; }
          actives.forEach(settleOne);
          this.render(container);
        });
      }
    }
  };
})(window.StakeDemo);
