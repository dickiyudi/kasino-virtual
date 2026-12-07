/* ==========================================================================
   games/plinko.js — Stake Original: PLINKO
   Bola jatuh memantul antar pin menuju slot pengali, 3 tingkat risiko.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const ROWS = 10;
  const MULTIPLIERS = {
    rendah: [5.6, 2.1, 1.4, 1.1, 1.0, 0.5, 1.0, 1.1, 1.4, 2.1, 5.6],
    sedang: [13, 3.0, 1.5, 1.1, 0.7, 0.4, 0.7, 1.1, 1.5, 3.0, 13],
    tinggi: [29, 6.0, 2.0, 0.8, 0.3, 0.2, 0.3, 0.8, 2.0, 6.0, 29]
  };
  let rafId = null;

  App.Games.plinko = {
    cleanup() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    },
    render(container) {
      this.cleanup();
      let risk = 'sedang';
      let balls = [];

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🟢 Plinko</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="plBet" class="input-field" type="number" min="1" value="25">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Tingkat Risiko</span></label>
              <select id="plRisk" class="input-field">
                <option value="rendah">Rendah (Aman)</option>
                <option value="sedang" selected>Sedang (Seimbang)</option>
                <option value="tinggi">Tinggi (Pengali Besar)</option>
              </select>
            </div>
            <button id="plDropBtn" class="btn btn-primary btn-lg btn-block">Jatuhkan Bola</button>
            <div id="plMsg" class="result-banner info">Klik Jatuhkan Bola untuk memantulkan bola melewati pin!</div>
          </div>
          <div class="game-board-col">
            <canvas id="plCanvas" width="520" height="390" style="width:100%;max-width:520px;height:auto;background:#0b1822;border:1px solid var(--border);border-radius:10px;"></canvas>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#plBet');
      const riskEl = container.querySelector('#plRisk');
      const dropBtn = container.querySelector('#plDropBtn');
      const msgEl = container.querySelector('#plMsg');
      const canvas = container.querySelector('#plCanvas');
      const ctx = canvas.getContext('2d');

      App.UI.bindQuickBet(container, betEl);
      riskEl.addEventListener('change', () => { risk = riskEl.value; });

      function getPinPos(row, col) {
        const spacingX = 40;
        const spacingY = 30;
        const startY = 34;
        const count = row + 3;
        const rowWidth = (count - 1) * spacingX;
        const startX = (canvas.width - rowWidth) / 2;
        return { x: startX + col * spacingX, y: startY + row * spacingY };
      }

      function dropBall() {
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'plinko', 'Plinko');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.click();
        const fair = App.Fair.nextFloats(ROWS);
        const path = [];
        let slot = 0;
        let x = canvas.width / 2;
        path.push({ x, y: 12 });
        for (let r = 0; r < ROWS; r++) {
          const goRight = fair.values[r] >= 0.5;
          if (goRight) slot++;
          x += goRight ? 20 : -20;
          path.push({ x, y: 34 + r * 30 + 14 });
        }
        const mult = MULTIPLIERS[risk][slot];
        balls.push({ path, step: 0, t: 0, bet, slot, mult, riskSnap: risk });
      }

      dropBtn.addEventListener('click', dropBall);

      function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Pin piramida
        ctx.fillStyle = '#c8d6e5';
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < r + 3; c++) {
            const p = getPinPos(r, c);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Slot pengali di bawah
        const mults = MULTIPLIERS[risk];
        const slotW = 38;
        const totalW = mults.length * 40;
        const startX = (canvas.width - totalW) / 2 + 1;
        mults.forEach((m, i) => {
          const sx = startX + i * 40;
          const sy = 342;
          ctx.fillStyle = m >= 5 ? '#ed4163' : m >= 1.5 ? '#ffb800' : m >= 1 ? '#00e701' : '#2f4553';
          ctx.beginPath();
          ctx.roundRect(sx, sy, slotW, 30, 5);
          ctx.fill();
          ctx.fillStyle = m >= 1 && m < 5 ? '#051409' : '#ffffff';
          ctx.font = 'bold 11px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(m + 'x', sx + slotW / 2, sy + 19);
        });

        // Animasi bola
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          b.t += 0.22;
          if (b.t >= 1) {
            b.t = 0;
            b.step++;
          }
          if (b.step >= b.path.length - 1) {
            const win = Number((b.bet * b.mult).toFixed(2));
            App.State.settleBet('plinko', 'Plinko', b.bet, win, b.mult, `Risiko ${b.riskSnap}, ${b.mult}x`);
            msgEl.className = b.mult >= 1 ? 'result-banner win' : 'result-banner lose';
            msgEl.textContent = `Bola masuk slot ${b.mult}x! Bayaran: ${win.toLocaleString('id-ID')} koin`;
            balls.splice(i, 1);
            continue;
          }
          const p0 = b.path[b.step];
          const p1 = b.path[b.step + 1];
          const bx = p0.x + (p1.x - p0.x) * b.t;
          const by = p0.y + (p1.y - p0.y) * b.t - Math.sin(b.t * Math.PI) * 8;
          ctx.fillStyle = '#00e701';
          ctx.beginPath();
          ctx.arc(bx, by, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        rafId = requestAnimationFrame(draw);
      }
      rafId = requestAnimationFrame(draw);
    }
  };
})(window.StakeDemo);
