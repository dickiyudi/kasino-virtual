/* ==========================================================================
   games/keno.js — Stake Original: KENO
   Pilih hingga 10 angka (1-40), undian 20 angka, bayaran sesuai kecocokan.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  // Tabel pengali berdasarkan jumlah angka dipilih -> jumlah cocok
  const PAYTABLE = {
    1:  [0, 1.85],
    2:  [0, 0.5, 3.8],
    3:  [0, 0, 1.8, 9.5],
    4:  [0, 0, 1.2, 4.5, 22],
    5:  [0, 0, 0.8, 2.5, 11, 55],
    6:  [0, 0, 0.5, 1.8, 6.5, 25, 120],
    7:  [0, 0, 0, 1.3, 4.0, 14, 50, 220],
    8:  [0, 0, 0, 1.0, 2.8, 8.5, 28, 95, 350],
    9:  [0, 0, 0, 0.8, 2.0, 5.5, 16, 55, 180, 500],
    10: [0, 0, 0, 0.5, 1.5, 3.8, 10, 32, 95, 280, 800]
  };

  App.Games.keno = {
    cleanup() {},
    render(container) {
      let picked = new Set([3, 7, 14, 21, 28]);
      let drawn = new Set();

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🎱 Keno</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="knBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button id="knAutoBtn" class="btn btn-secondary btn-sm">Pilih Acak</button>
              <button id="knClearBtn" class="btn btn-secondary btn-sm">Bersihkan</button>
            </div>
            <button id="knPlayBtn" class="btn btn-primary btn-lg btn-block">Undi 20 Angka</button>
            <div id="knMsg" class="result-banner info">Pilih 1 hingga 10 angka dari papan 1-40.</div>
          </div>
          <div class="game-board-col">
            <div id="knGrid" class="keno-grid"></div>
            <div id="knPayRow" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:14px;"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#knBet');
      const autoBtn = container.querySelector('#knAutoBtn');
      const clearBtn = container.querySelector('#knClearBtn');
      const playBtn = container.querySelector('#knPlayBtn');
      const msgEl = container.querySelector('#knMsg');
      const gridEl = container.querySelector('#knGrid');
      const payRow = container.querySelector('#knPayRow');

      App.UI.bindQuickBet(container, betEl);

      function renderBoard() {
        gridEl.innerHTML = '';
        for (let n = 1; n <= 40; n++) {
          const btn = document.createElement('button');
          btn.className = 'keno-cell';
          btn.textContent = n;
          const isPicked = picked.has(n);
          const isDrawn = drawn.has(n);
          if (isPicked && isDrawn) btn.classList.add('hit');
          else if (isPicked) btn.classList.add('picked');
          else if (isDrawn) btn.classList.add('miss');
          btn.addEventListener('click', () => {
            drawn.clear();
            if (picked.has(n)) picked.delete(n);
            else if (picked.size < 10) picked.add(n);
            App.Sound.click();
            renderBoard();
          });
          gridEl.appendChild(btn);
        }
        const table = PAYTABLE[picked.size] || [];
        payRow.innerHTML = table.map((m, hits) =>
          `<span class="pill ${m > 0 ? 'pill-green' : 'pill-blue'}">${hits} cocok: ${m}x</span>`
        ).join('');
      }

      autoBtn.addEventListener('click', () => {
        drawn.clear();
        picked.clear();
        while (picked.size < 6) picked.add(1 + Math.floor(Math.random() * 40));
        renderBoard();
      });

      clearBtn.addEventListener('click', () => {
        drawn.clear();
        picked.clear();
        renderBoard();
      });

      playBtn.addEventListener('click', () => {
        if (picked.size === 0) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = 'Pilih minimal 1 angka terlebih dahulu!';
          return;
        }
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'keno', 'Keno');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.spin();
        const pool = Array.from({ length: 40 }, (_, i) => i + 1);
        const fair = App.Fair.nextFloats(40).values;
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(fair[i] * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        drawn = new Set(pool.slice(0, 20));
        let hits = 0;
        picked.forEach(n => { if (drawn.has(n)) hits++; });
        const mult = (PAYTABLE[picked.size] && PAYTABLE[picked.size][hits]) || 0;
        const winAmt = Number((bet * mult).toFixed(2));

        App.State.settleBet('keno', 'Keno', bet, winAmt, mult, `Cocok ${hits}/${picked.size}`);
        msgEl.className = winAmt > 0 ? 'result-banner win' : 'result-banner lose';
        msgEl.textContent = winAmt > 0
          ? `Cocok ${hits} angka (${mult}x)! Menang +${winAmt.toLocaleString('id-ID')} koin`
          : `Cocok ${hits} angka (0x). Coba lagi!`;
        renderBoard();
      });

      renderBoard();
    }
  };
})(window.StakeDemo);
