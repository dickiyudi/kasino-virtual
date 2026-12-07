/* ==========================================================================
   games/hilo.js — Stake Original: HILO
   Tebak kartu berikutnya lebih tinggi atau rendah, pengali naik tiap benar.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const SUITS = ['♠', '♥', '♦', '♣'];

  function drawCard() {
    const f = App.Fair.nextFloats(2).values;
    const rankIdx = Math.floor(f[0] * 13);
    const suit = SUITS[Math.floor(f[1] * 4)];
    return { rank: RANKS[rankIdx], val: rankIdx + 1, suit, red: suit === '♥' || suit === '♦' };
  }

  function cardHTML(c) {
    return `
      <div class="playing-card ${c.red ? 'red' : ''}">
        <div>${c.rank}${c.suit}</div>
        <div class="card-center">${c.suit}</div>
        <div style="text-align:right;">${c.rank}${c.suit}</div>
      </div>
    `;
  }

  App.Games.hilo = {
    cleanup() {},
    render(container) {
      let active = false;
      let bet = 50;
      let mult = 1.0;
      let current = drawCard();
      let streak = [current];

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🃏 Hilo</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="hlBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <button id="hlStartBtn" class="btn btn-primary btn-lg btn-block">Mulai / Cash Out</button>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button id="hlHighBtn" class="btn btn-blue" disabled>▲ Lebih Tinggi</button>
              <button id="hlLowBtn" class="btn btn-danger" disabled>▼ Lebih Rendah</button>
            </div>
            <button id="hlSkipBtn" class="btn btn-secondary btn-sm btn-block">Lewati Kartu Awal</button>
            <div id="hlMsg" class="result-banner info">A = terendah (1), K = tertinggi (13).</div>
          </div>
          <div class="game-board-col">
            <div id="hlMultBadge" style="font-size:24px;font-weight:900;color:var(--accent);margin-bottom:14px;">Pengali: 1.00x</div>
            <div id="hlCurrentCard"></div>
            <div style="margin-top:16px;font-size:12px;color:var(--text-muted);">Riwayat Kartu Ronde Ini:</div>
            <div id="hlTrail" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#hlBet');
      const startBtn = container.querySelector('#hlStartBtn');
      const highBtn = container.querySelector('#hlHighBtn');
      const lowBtn = container.querySelector('#hlLowBtn');
      const skipBtn = container.querySelector('#hlSkipBtn');
      const msgEl = container.querySelector('#hlMsg');
      const multBadge = container.querySelector('#hlMultBadge');
      const cardBox = container.querySelector('#hlCurrentCard');
      const trailBox = container.querySelector('#hlTrail');

      App.UI.bindQuickBet(container, betEl);

      function renderBoard() {
        cardBox.innerHTML = cardHTML(current);
        multBadge.textContent = `Pengali: ${mult.toFixed(2)}x`;
        trailBox.innerHTML = streak.slice(-8).map(c =>
          `<span class="pill ${c.red ? 'pill-red' : 'pill-blue'}">${c.rank}${c.suit}</span>`
        ).join('');
        const highProb = (14 - current.val) / 13;
        const lowProb = current.val / 13;
        highBtn.textContent = `▲ Tinggi/Sama (${(0.99 / highProb).toFixed(2)}x)`;
        lowBtn.textContent = `▼ Rendah/Sama (${(0.99 / lowProb).toFixed(2)}x)`;
        highBtn.disabled = !active;
        lowBtn.disabled = !active;
        skipBtn.disabled = active;
        startBtn.textContent = active ? `Cash Out (${(bet * mult).toFixed(0)} koin)` : 'Mulai Permainan';
        startBtn.className = active ? 'btn btn-blue btn-lg btn-block' : 'btn btn-primary btn-lg btn-block';
      }

      skipBtn.addEventListener('click', () => {
        if (active) return;
        App.Sound.click();
        current = drawCard();
        streak = [current];
        renderBoard();
      });

      startBtn.addEventListener('click', () => {
        if (active) {
          if (streak.length <= 1) {
            msgEl.className = 'result-banner info';
            msgEl.textContent = 'Buat minimal 1 tebakan sebelum Cash Out.';
            return;
          }
          const winAmt = Number((bet * mult).toFixed(2));
          active = false;
          App.State.settleBet('hilo', 'Hilo', bet, winAmt, mult, `Streak ${streak.length - 1} kartu`);
          msgEl.className = 'result-banner win';
          msgEl.textContent = `Cash Out ${mult.toFixed(2)}x! Menang +${winAmt.toLocaleString('id-ID')} koin`;
          renderBoard();
          return;
        }
        bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'hilo', 'Hilo');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.click();
        active = true;
        mult = 1.0;
        streak = [current];
        msgEl.className = 'result-banner info';
        msgEl.textContent = 'Tebak kartu berikutnya lebih tinggi atau lebih rendah!';
        renderBoard();
      });

      function guess(dir) {
        if (!active) return;
        const prev = current;
        const next = drawCard();
        const highProb = (14 - prev.val) / 13;
        const lowProb = prev.val / 13;
        const won = dir === 'high' ? next.val >= prev.val : next.val <= prev.val;
        current = next;
        streak.push(next);

        if (won) {
          App.Sound.click();
          const stepMult = dir === 'high' ? (0.99 / highProb) : (0.99 / lowProb);
          mult = Number((mult * stepMult).toFixed(2));
          msgEl.className = 'result-banner win';
          msgEl.textContent = `Benar! Kartu keluar ${next.rank}${next.suit}. Pengali naik ke ${mult.toFixed(2)}x!`;
        } else {
          active = false;
          App.State.settleBet('hilo', 'Hilo', bet, 0, 0, `Salah di ${next.rank}${next.suit}`);
          msgEl.className = 'result-banner lose';
          msgEl.textContent = `Salah! Kartu keluar ${next.rank}${next.suit}. Taruhan hangus.`;
        }
        renderBoard();
      }

      highBtn.addEventListener('click', () => guess('high'));
      lowBtn.addEventListener('click', () => guess('low'));
      renderBoard();
    }
  };
})(window.StakeDemo);
