/* ==========================================================================
   games/dice.js — Stake Original: DICE
   Tebak di atas/di bawah angka target, slider target & pengali otomatis.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  App.Games.dice = {
    cleanup() {},
    render(container) {
      let mode = 'over'; // over | under

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🎲 Dice</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="dcBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Mode Tebakan</span></label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button id="dcOverBtn" class="btn btn-primary btn-sm">Di Atas Target</button>
                <button id="dcUnderBtn" class="btn btn-secondary btn-sm">Di Bawah Target</button>
              </div>
            </div>
            <button id="dcRollBtn" class="btn btn-primary btn-lg btn-block">Roll Dadu</button>
            <div id="dcMsg" class="result-banner info">Geser slider untuk atur peluang dan pengali!</div>
          </div>
          <div class="game-board-col">
            <div id="dcBigNum" style="font-size:56px;font-weight:900;margin-bottom:18px;color:var(--text);">50.00</div>
            <div style="width:100%;max-width:480px;background:var(--bg-card);padding:18px;border-radius:12px;border:1px solid var(--border);">
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
                <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
              </div>
              <input id="dcSlider" type="range" min="2" max="98" value="50" style="width:100%;accent-color:var(--accent);">
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:16px;">
                <div class="kpi-card"><div class="kpi-label">Pengali</div><div id="dcMult" class="kpi-value accent" style="font-size:18px;">1.98x</div></div>
                <div class="kpi-card"><div class="kpi-label">Target</div><div id="dcTarget" class="kpi-value" style="font-size:18px;">&gt; 50</div></div>
                <div class="kpi-card"><div class="kpi-label">Peluang Menang</div><div id="dcChance" class="kpi-value" style="font-size:18px;">50%</div></div>
              </div>
            </div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#dcBet');
      const sliderEl = container.querySelector('#dcSlider');
      const overBtn = container.querySelector('#dcOverBtn');
      const underBtn = container.querySelector('#dcUnderBtn');
      const rollBtn = container.querySelector('#dcRollBtn');
      const msgEl = container.querySelector('#dcMsg');
      const bigNum = container.querySelector('#dcBigNum');
      const multEl = container.querySelector('#dcMult');
      const targetEl = container.querySelector('#dcTarget');
      const chanceEl = container.querySelector('#dcChance');

      App.UI.bindQuickBet(container, betEl);

      function syncStats() {
        const target = Number(sliderEl.value);
        const chance = mode === 'over' ? (100 - target) : target;
        const mult = Number((99 / Math.max(1, chance)).toFixed(4));
        multEl.textContent = mult.toFixed(2) + 'x';
        targetEl.textContent = (mode === 'over' ? '> ' : '< ') + target;
        chanceEl.textContent = chance + '%';
        overBtn.className = mode === 'over' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
        underBtn.className = mode === 'under' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
        return { target, chance, mult };
      }

      sliderEl.addEventListener('input', syncStats);
      overBtn.addEventListener('click', () => { mode = 'over'; syncStats(); });
      underBtn.addEventListener('click', () => { mode = 'under'; syncStats(); });

      rollBtn.addEventListener('click', () => {
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'dice', 'Dice');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.spin();
        const { target, mult } = syncStats();
        const fair = App.Fair.nextFloat();
        const roll = Number((fair.value * 100).toFixed(2));
        const won = mode === 'over' ? roll > target : roll < target;
        const winAmt = won ? Number((bet * mult).toFixed(2)) : 0;

        bigNum.textContent = roll.toFixed(2);
        bigNum.style.color = won ? 'var(--accent)' : 'var(--danger)';

        App.State.settleBet('dice', 'Dice', bet, winAmt, won ? mult : 0, `Roll ${roll.toFixed(2)} (${mode === 'over' ? '>' : '<'} ${target})`);
        msgEl.className = won ? 'result-banner win' : 'result-banner lose';
        msgEl.textContent = won
          ? `MENANG! Hasil ${roll.toFixed(2)} (+${winAmt.toLocaleString('id-ID')} koin)`
          : `Kalah! Hasil ${roll.toFixed(2)} (Target ${mode === 'over' ? '>' : '<'} ${target})`;
      });

      syncStats();
    }
  };
})(window.StakeDemo);
