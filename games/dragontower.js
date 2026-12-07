/* ==========================================================================
   games/dragontower.js — Stake Original: DRAGON TOWER
   Panjat 9 lantai menara, pilih kotak aman tiap lantai, cash out kapan saja.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const FLOORS = 9;
  const DIFFICULTIES = {
    mudah: { label: 'Mudah (3 Aman / 1 Bom)', bombs: 1, stepMult: 1.31 },
    sedang: { label: 'Sedang (2 Aman / 2 Bom)', bombs: 2, stepMult: 1.96 },
    sulit: { label: 'Sulit (1 Aman / 3 Bom)', bombs: 3, stepMult: 3.92 }
  };

  App.Games.dragontower = {
    cleanup() {},
    render(container) {
      let active = false;
      let diffKey = 'sedang';
      let bet = 50;
      let currentFloor = 0;
      let layout = []; // array per lantai: array of boolean (true=aman)
      let picked = [];

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🐉 Dragon Tower</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="dtBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Tingkat Kesulitan</span></label>
              <select id="dtDiff" class="input-field">
                <option value="mudah">Mudah (3 Aman, 1.31x/lantai)</option>
                <option value="sedang" selected>Sedang (2 Aman, 1.96x/lantai)</option>
                <option value="sulit">Sulit (1 Aman, 3.92x/lantai)</option>
              </select>
            </div>
            <button id="dtActionBtn" class="btn btn-primary btn-lg btn-block">Mulai Panjat Menara</button>
            <div id="dtMsg" class="result-banner info">Panjat menara dari lantai 1 hingga 9 dan ambil telur naga!</div>
          </div>
          <div class="game-board-col">
            <div id="dtGrid" class="tower-grid"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#dtBet');
      const diffEl = container.querySelector('#dtDiff');
      const actionBtn = container.querySelector('#dtActionBtn');
      const msgEl = container.querySelector('#dtMsg');
      const gridEl = container.querySelector('#dtGrid');

      App.UI.bindQuickBet(container, betEl);

      function getMult(floorCount) {
        if (floorCount <= 0) return 1;
        return Number(Math.pow(DIFFICULTIES[diffKey].stepMult, floorCount).toFixed(2));
      }

      function renderTower(revealAll = false) {
        gridEl.innerHTML = '';
        for (let f = 0; f < FLOORS; f++) {
          const row = document.createElement('div');
          row.className = 'tower-row' + (active && f === currentFloor ? ' active-row' : '');
          for (let c = 0; c < 4; c++) {
            const btn = document.createElement('button');
            btn.className = 'tower-tile';
            const wasPicked = picked[f] === c;
            if (revealAll && layout[f]) {
              btn.textContent = layout[f][c] ? '🥚' : '💀';
              if (wasPicked) btn.classList.add(layout[f][c] ? 'safe' : 'skull');
              btn.disabled = true;
            } else if (f < currentFloor && layout[f]) {
              btn.textContent = wasPicked ? '🥚' : '';
              if (wasPicked) btn.classList.add('safe');
              btn.disabled = true;
            } else {
              btn.textContent = f === currentFloor && active ? `${getMult(f + 1)}x` : `L${f + 1}`;
              btn.disabled = !(active && f === currentFloor);
              btn.addEventListener('click', () => chooseTile(f, c));
            }
            row.appendChild(btn);
          }
          gridEl.appendChild(row);
        }
      }

      function cashOut() {
        if (!active || currentFloor === 0) return;
        const mult = getMult(currentFloor);
        const winAmt = Number((bet * mult).toFixed(2));
        active = false;
        diffEl.disabled = false;
        App.State.settleBet('dragontower', 'Dragon Tower', bet, winAmt, mult, `Lantai ${currentFloor} (${diffKey})`);
        msgEl.className = 'result-banner win';
        msgEl.textContent = `Cash Out di Lantai ${currentFloor} (${mult}x)! Menang +${winAmt.toLocaleString('id-ID')} koin`;
        actionBtn.className = 'btn btn-primary btn-lg btn-block';
        actionBtn.textContent = 'Mulai Panjat Menara';
        renderTower(true);
      }

      function chooseTile(f, c) {
        if (!active || f !== currentFloor) return;
        picked[f] = c;
        if (!layout[f][c]) {
          active = false;
          diffEl.disabled = false;
          App.State.settleBet('dragontower', 'Dragon Tower', bet, 0, 0, `Jatuh di Lantai ${f + 1}`);
          msgEl.className = 'result-banner lose';
          msgEl.textContent = `Kena tengkorak 💀 di Lantai ${f + 1}!`;
          actionBtn.className = 'btn btn-primary btn-lg btn-block';
          actionBtn.textContent = 'Coba Lagi';
          renderTower(true);
          return;
        }
        App.Sound.click();
        currentFloor++;
        const mult = getMult(currentFloor);
        const pot = Number((bet * mult).toFixed(2));
        actionBtn.textContent = `Cash Out (${pot.toLocaleString('id-ID')} koin • ${mult}x)`;
        msgEl.className = 'result-banner win';
        msgEl.textContent = `Lantai ${currentFloor} aman! Pengali ${mult}x.`;
        if (currentFloor >= FLOORS) cashOut();
        else renderTower(false);
      }

      actionBtn.addEventListener('click', () => {
        if (active) {
          if (currentFloor === 0) {
            msgEl.className = 'result-banner info';
            msgEl.textContent = 'Pilih 1 kotak di Lantai 1 terlebih dahulu.';
            return;
          }
          cashOut();
          return;
        }
        diffKey = diffEl.value;
        bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'dragontower', 'Dragon Tower');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        const bombs = DIFFICULTIES[diffKey].bombs;
        const fair = App.Fair.nextFloats(FLOORS * 4).values;
        layout = [];
        for (let f = 0; f < FLOORS; f++) {
          const arr = [true, true, true, true];
          const idxs = [0, 1, 2, 3];
          for (let i = 3; i > 0; i--) {
            const j = Math.floor(fair[f * 4 + i] * (i + 1));
            [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
          }
          for (let b = 0; b < bombs; b++) arr[idxs[b]] = false;
          layout.push(arr);
        }
        picked = [];
        currentFloor = 0;
        active = true;
        diffEl.disabled = true;
        actionBtn.className = 'btn btn-blue btn-lg btn-block';
        actionBtn.textContent = 'Pilih Kotak Lantai 1';
        msgEl.className = 'result-banner info';
        msgEl.textContent = 'Pilih kotak aman di lantai yang menyala hijau!';
        renderTower(false);
      });

      renderTower(false);
    }
  };
})(window.StakeDemo);
