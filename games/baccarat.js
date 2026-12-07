/* ==========================================================================
   games/baccarat.js — Stake Original: BACCARAT
   Taruhan Player (2x), Banker (1.95x), Tie (9x) dengan aturan kartu ke-3 standar.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const SUITS = ['♠', '♥', '♦', '♣'];

  function drawCard(f1, f2) {
    const r = RANKS[Math.floor(f1 * 13)];
    const s = SUITS[Math.floor(f2 * 4)];
    const val = r === 'A' ? 1 : ['10', 'J', 'Q', 'K'].includes(r) ? 0 : Number(r);
    return { rank: r, suit: s, val, red: s === '♥' || s === '♦' };
  }

  function score(hand) {
    return hand.reduce((a, c) => a + c.val, 0) % 10;
  }

  function cardHTML(c) {
    return `<div class="playing-card ${c.red ? 'red' : ''}"><div>${c.rank}${c.suit}</div><div class="card-center">${c.suit}</div><div style="text-align:right;">${c.rank}${c.suit}</div></div>`;
  }

  App.Games.baccarat = {
    cleanup() {},
    render(container, opts = {}) {
      const title = opts.title || '👑 Baccarat';
      let side = 'player';

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">${title}</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="bcBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Pilih Taruhan</span></label>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
                <button class="btn btn-primary btn-sm bc-side" data-side="player">Player 2x</button>
                <button class="btn btn-secondary btn-sm bc-side" data-side="banker">Banker 1.95x</button>
                <button class="btn btn-secondary btn-sm bc-side" data-side="tie">Tie 9x</button>
              </div>
            </div>
            <button id="bcDealBtn" class="btn btn-primary btn-lg btn-block">Bagikan Kartu</button>
            <div id="bcMsg" class="result-banner info">Nilai terdekat ke 9 menang. Menggunakan aturan kartu ketiga standar.</div>
          </div>
          <div class="game-board-col" style="gap:20px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;width:100%;max-width:520px;text-align:center;">
              <div>
                <div style="font-size:13px;font-weight:700;color:#74b9ff;margin-bottom:8px;">PLAYER (<span id="bcPScore">0</span>)</div>
                <div id="bcPCards" class="card-row"></div>
              </div>
              <div>
                <div style="font-size:13px;font-weight:700;color:#ff7a94;margin-bottom:8px;">BANKER (<span id="bcBScore">0</span>)</div>
                <div id="bcBCards" class="card-row"></div>
              </div>
            </div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#bcBet');
      const dealBtn = container.querySelector('#bcDealBtn');
      const msgEl = container.querySelector('#bcMsg');
      const pScoreEl = container.querySelector('#bcPScore');
      const bScoreEl = container.querySelector('#bcBScore');
      const pCardsEl = container.querySelector('#bcPCards');
      const bCardsEl = container.querySelector('#bcBCards');

      App.UI.bindQuickBet(container, betEl);

      container.querySelectorAll('.bc-side').forEach(btn => {
        btn.addEventListener('click', () => {
          side = btn.dataset.side;
          container.querySelectorAll('.bc-side').forEach(b => {
            b.className = b.dataset.side === side ? 'btn btn-primary btn-sm bc-side' : 'btn btn-secondary btn-sm bc-side';
          });
        });
      });

      dealBtn.addEventListener('click', () => {
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, opts.gameId || 'baccarat', opts.gameName || 'Baccarat');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.click();
        const f = App.Fair.nextFloats(12).values;
        const pHand = [drawCard(f[0], f[1]), drawCard(f[2], f[3])];
        const bHand = [drawCard(f[4], f[5]), drawCard(f[6], f[7])];

        let pVal = score(pHand);
        let bVal = score(bHand);

        // Aturan standar kartu ke-3 Baccarat
        if (pVal < 8 && bVal < 8) {
          let pThird = null;
          if (pVal <= 5) {
            pThird = drawCard(f[8], f[9]);
            pHand.push(pThird);
            pVal = score(pHand);
          }
          if (!pThird) {
            if (bVal <= 5) bHand.push(drawCard(f[10], f[11]));
          } else {
            const v = pThird.val;
            const drawB =
              bVal <= 2 ||
              (bVal === 3 && v !== 8) ||
              (bVal === 4 && v >= 2 && v <= 7) ||
              (bVal === 5 && v >= 4 && v <= 7) ||
              (bVal === 6 && (v === 6 || v === 7));
            if (drawB) bHand.push(drawCard(f[10], f[11]));
          }
          bVal = score(bHand);
        }

        pCardsEl.innerHTML = pHand.map(cardHTML).join('');
        bCardsEl.innerHTML = bHand.map(cardHTML).join('');
        pScoreEl.textContent = pVal;
        bScoreEl.textContent = bVal;

        const winner = pVal > bVal ? 'player' : bVal > pVal ? 'banker' : 'tie';
        let mult = 0;
        if (winner === side) {
          mult = side === 'player' ? 2 : side === 'banker' ? 1.95 : 9;
        } else if (winner === 'tie' && side !== 'tie') {
          mult = 1; // Push pada taruhan Player/Banker saat seri
        }
        const winAmt = Number((bet * mult).toFixed(2));
        App.State.settleBet(opts.gameId || 'baccarat', opts.gameName || 'Baccarat', bet, winAmt, mult, `P:${pVal} vs B:${bVal}`);
        msgEl.className = mult > 1 ? 'result-banner win' : mult === 1 ? 'result-banner info' : 'result-banner lose';
        msgEl.textContent = `Hasil: ${winner.toUpperCase()} (${pVal} - ${bVal}). Bayaran: ${winAmt.toLocaleString('id-ID')} koin`;
      });
    }
  };
})(window.StakeDemo);
