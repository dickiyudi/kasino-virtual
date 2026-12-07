/* ==========================================================================
   games/mines.js — Stake Original: MINES
   Grid 5x5 berisi bom, pilih jumlah bom, buka kotak aman, pengali naik.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  function calcMultiplier(mines, revealed) {
    if (revealed === 0) return 1.0;
    let prob = 1;
    for (let i = 0; i < revealed; i++) {
      prob *= (25 - mines - i) / (25 - i);
    }
    return Number((0.99 / prob).toFixed(2));
  }

  App.Games.mines = {
    cleanup() {},
    render(container) {
      let active = false;
      let bet = 50;
      let minesCount = 3;
      let bombSet = new Set();
      let revealedSet = new Set();

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">💣 Mines</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="mnBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Bom (1 - 24)</span><span id="mnNextMult" style="color:var(--accent);">1.13x</span></label>
              <select id="mnCount" class="input-field">
                ${Array.from({ length: 24 }, (_, i) => `<option value="${i + 1}" ${i + 1 === 3 ? 'selected' : ''}>${i + 1} Bom</option>`).join('')}
              </select>
            </div>
            <button id="mnActionBtn" class="btn btn-primary btn-lg btn-block">Mulai Permainan</button>
            <div id="mnMsg" class="result-banner info">Pilih jumlah bom lalu klik Mulai Permainan.</div>
          </div>
          <div class="game-board-col">
            <div id="mnGrid" class="mines-grid"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#mnBet');
      const countEl = container.querySelector('#mnCount');
      const nextMultEl = container.querySelector('#mnNextMult');
      const actionBtn = container.querySelector('#mnActionBtn');
      const msgEl = container.querySelector('#mnMsg');
      const gridEl = container.querySelector('#mnGrid');

      App.UI.bindQuickBet(container, betEl);

      function updateNextLabel() {
        const m = Number(countEl.value);
        nextMultEl.textContent = `Berikutnya: ${calcMultiplier(m, revealedSet.size + 1)}x`;
      }
      countEl.addEventListener('change', updateNextLabel);

      function renderGrid(revealAll = false) {
        gridEl.innerHTML = '';
        for (let i = 0; i < 25; i++) {
          const btn = document.createElement('button');
          btn.className = 'mine-tile';
          const isBomb = bombSet.has(i);
          const isRev = revealedSet.has(i);
          if (isRev) {
            btn.classList.add(isBomb ? 'bomb' : 'safe');
            btn.textContent = isBomb ? '💣' : '💎';
            btn.disabled = true;
          } else if (revealAll) {
            btn.style.opacity = '0.55';
            btn.textContent = isBomb ? '💣' : '💎';
            btn.disabled = true;
          } else {
            btn.textContent = '';
            btn.disabled = !active;
            btn.addEventListener('click', () => pickTile(i));
          }
          gridEl.appendChild(btn);
        }
      }

      function pickTile(idx) {
        if (!active || revealedSet.has(idx)) return;
        revealedSet.add(idx);
        if (bombSet.has(idx)) {
          active = false;
          renderGrid(true);
          App.State.settleBet('mines', 'Mines', bet, 0, 0, `${minesCount} bom, kena bom`);
          msgEl.className = 'result-banner lose';
          msgEl.textContent = 'BOOM! Kamu menginjak bom.';
          actionBtn.className = 'btn btn-primary btn-lg btn-block';
          actionBtn.textContent = 'Main Lagi';
          countEl.disabled = false;
          return;
        }
        App.Sound.click();
        const mult = calcMultiplier(minesCount, revealedSet.size);
        const potential = Number((bet * mult).toFixed(2));
        renderGrid(false);
        updateNextLabel();
        msgEl.className = 'result-banner win';
        msgEl.textContent = `Aman! Pengali saat ini ${mult}x (${potential.toLocaleString('id-ID')} koin)`;
        actionBtn.textContent = `Cash Out (${potential.toLocaleString('id-ID')} koin)`;

        if (revealedSet.size === 25 - minesCount) cashOut();
      }

      function cashOut() {
        if (!active || revealedSet.size === 0) return;
        const mult = calcMultiplier(minesCount, revealedSet.size);
        const winAmt = Number((bet * mult).toFixed(2));
        active = false;
        renderGrid(true);
        App.State.settleBet('mines', 'Mines', bet, winAmt, mult, `${revealedSet.size} permata, ${minesCount} bom`);
        msgEl.className = 'result-banner win';
        msgEl.textContent = `Cash Out berhasil! Menang +${winAmt.toLocaleString('id-ID')} koin (${mult}x)`;
        actionBtn.className = 'btn btn-primary btn-lg btn-block';
        actionBtn.textContent = 'Mulai Permainan';
        countEl.disabled = false;
      }

      actionBtn.addEventListener('click', () => {
        if (active) {
          if (revealedSet.size === 0) {
            msgEl.className = 'result-banner info';
            msgEl.textContent = 'Buka minimal 1 kotak sebelum Cash Out.';
            return;
          }
          cashOut();
          return;
        }
        bet = Number(betEl.value);
        minesCount = Number(countEl.value);
        const res = App.State.placeBet(bet, 'mines', 'Mines');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        // Acak posisi bom secara Provably Fair
        const fair = App.Fair.nextFloats(25);
        const indices = Array.from({ length: 25 }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(fair.values[i] * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        bombSet = new Set(indices.slice(0, minesCount));
        revealedSet = new Set();
        active = true;
        countEl.disabled = true;
        actionBtn.className = 'btn btn-blue btn-lg btn-block';
        actionBtn.textContent = 'Buka Kotak untuk Cash Out';
        msgEl.className = 'result-banner info';
        msgEl.textContent = 'Pilih kotak aman untuk mengumpulkan permata 💎!';
        updateNextLabel();
        renderGrid(false);
      });

      updateNextLabel();
      renderGrid(false);
    }
  };
})(window.StakeDemo);
