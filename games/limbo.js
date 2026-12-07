/* ==========================================================================
   games/limbo.js — Stake Original: LIMBO
   Tebak pengali target; semakin tinggi target, semakin besar bayaran.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  App.Games.limbo = {
    cleanup() {},
    render(container) {
      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">⚡ Limbo</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="lmBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Pengali Target (x)</span><span id="lmChance" style="color:var(--accent);">49.50%</span></label>
              <input id="lmTarget" class="input-field" type="number" step="0.1" min="1.01" max="1000" value="2.00">
            </div>
            <button id="lmPlayBtn" class="btn btn-primary btn-lg btn-block">Pasang Taruhan</button>
            <div id="lmMsg" class="result-banner info">Jika hasil lebih besar/sama dengan target, kamu menang!</div>
          </div>
          <div class="game-board-col">
            <div id="lmResult" style="font-size:64px;font-weight:900;color:var(--text);">1.00x</div>
            <div id="lmSub" style="color:var(--text-muted);margin-top:8px;">Potensi Kemenangan: 100 Koin</div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#lmBet');
      const targetEl = container.querySelector('#lmTarget');
      const chanceEl = container.querySelector('#lmChance');
      const playBtn = container.querySelector('#lmPlayBtn');
      const msgEl = container.querySelector('#lmMsg');
      const resEl = container.querySelector('#lmResult');
      const subEl = container.querySelector('#lmSub');

      App.UI.bindQuickBet(container, betEl);

      function sync() {
        const t = Math.max(1.01, Number(targetEl.value) || 2);
        const b = Math.max(0, Number(betEl.value) || 0);
        const chance = Math.min(98, 99 / t);
        chanceEl.textContent = `Peluang: ${chance.toFixed(2)}%`;
        subEl.textContent = `Potensi Kemenangan: ${(b * t).toLocaleString('id-ID', { maximumFractionDigits: 2 })} Koin`;
      }
      betEl.addEventListener('input', sync);
      targetEl.addEventListener('input', sync);

      playBtn.addEventListener('click', () => {
        const bet = Number(betEl.value);
        const target = Math.max(1.01, Math.min(1000, Number(targetEl.value) || 2));
        const res = App.State.placeBet(bet, 'limbo', 'Limbo');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.spin();
        const fair = App.Fair.nextFloat();
        const rolled = Math.max(1.0, Math.min(1000, Number((0.99 / Math.max(0.00099, fair.value)).toFixed(2))));
        const won = rolled >= target;
        const winAmt = won ? Number((bet * target).toFixed(2)) : 0;

        resEl.textContent = `${rolled.toFixed(2)}x`;
        resEl.style.color = won ? 'var(--accent)' : 'var(--danger)';

        App.State.settleBet('limbo', 'Limbo', bet, winAmt, won ? target : 0, `Hasil ${rolled.toFixed(2)}x vs Target ${target}x`);
        msgEl.className = won ? 'result-banner win' : 'result-banner lose';
        msgEl.textContent = won
          ? `MENANG! Hasil ${rolled.toFixed(2)}x >= ${target}x (+${winAmt.toLocaleString('id-ID')} koin)`
          : `Kalah! Hasil ${rolled.toFixed(2)}x di bawah target ${target}x.`;
      });
      sync();
    }
  };
})(window.StakeDemo);
