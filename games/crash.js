/* ==========================================================================
   games/crash.js — Stake Original: CRASH
   Grafik pengali naik, tombol Cash Out sebelum crash, riwayat, & Auto-Bet.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  let rafId = null;
  let autoTimer = null;
  let history = [1.42, 2.85, 1.08, 6.14, 1.92, 3.37];

  App.Games.crash = {
    cleanup() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    },
    render(container) {
      this.cleanup();
      let running = false;
      let cashedOut = false;
      let currentMult = 1.0;
      let crashPoint = 2.0;
      let activeBet = 0;
      let startTime = 0;
      let autoActive = false;

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🚀 Crash</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="crBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Auto Cash Out (x)</span></label>
              <input id="crAutoCash" class="input-field" type="number" step="0.1" min="1.1" value="2.0">
            </div>
            <button id="crMainBtn" class="btn btn-primary btn-lg btn-block">Mulai Taruhan</button>
            <button id="crAutoBtn" class="btn btn-secondary btn-block">Taruhan Otomatis: OFF</button>
            <div id="crMsg" class="result-banner info">Siap terbang! Cash Out sebelum roket meledak.</div>
          </div>
          <div class="game-board-col">
            <div id="crHistory" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;width:100%;"></div>
            <div style="position:relative;width:100%;max-width:600px;height:300px;background:#0b1822;border:1px solid var(--border);border-radius:10px;overflow:hidden;">
              <canvas id="crCanvas" style="width:100%;height:100%;display:block;"></canvas>
              <div id="crMultOverlay" style="position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font-size:48px;font-weight:900;text-shadow:0 4px 18px rgba(0,0,0,0.6);">1.00x</div>
            </div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#crBet');
      const autoCashEl = container.querySelector('#crAutoCash');
      const mainBtn = container.querySelector('#crMainBtn');
      const autoBtn = container.querySelector('#crAutoBtn');
      const msgEl = container.querySelector('#crMsg');
      const histEl = container.querySelector('#crHistory');
      const canvas = container.querySelector('#crCanvas');
      const multEl = container.querySelector('#crMultOverlay');

      App.UI.bindQuickBet(container, betEl);

      function renderHistory() {
        histEl.innerHTML = history.slice(0, 12).map(v =>
          `<span class="pill ${v >= 2 ? 'pill-green' : 'pill-red'}">${v.toFixed(2)}x</span>`
        ).join('');
      }
      renderHistory();

      function drawGraph(elapsedSec, mult, crashed) {
        const w = canvas.width = canvas.clientWidth || 560;
        const h = canvas.height = canvas.clientHeight || 300;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);

        // Grid garis bantu
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 5; i++) {
          const y = (h / 5) * i;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // Kurva eksponensial
        const maxT = Math.max(4, elapsedSec);
        const maxM = Math.max(2.5, mult * 1.15);
        ctx.beginPath();
        const steps = 60;
        for (let i = 0; i <= steps; i++) {
          const t = (elapsedSec * i) / steps;
          const m = Math.exp(0.14 * t);
          const x = 24 + (t / maxT) * (w - 48);
          const y = h - 24 - ((m - 1) / (maxM - 1)) * (h - 48);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = crashed ? '#ed4163' : '#00e701';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      drawGraph(0, 1, false);

      function cashOut() {
        if (!running || cashedOut) return;
        cashedOut = true;
        const winAmt = Number((activeBet * currentMult).toFixed(2));
        App.State.settleBet('crash', 'Crash', activeBet, winAmt, currentMult, `Cashout ${currentMult.toFixed(2)}x`);
        msgEl.className = 'result-banner win';
        msgEl.textContent = `Berhasil Cash Out di ${currentMult.toFixed(2)}x! Menang +${winAmt.toLocaleString('id-ID')} koin`;
        mainBtn.disabled = true;
        mainBtn.textContent = 'Sudah Cash Out';
      }

      function startRound() {
        if (running) {
          cashOut();
          return;
        }
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'crash', 'Crash');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          autoActive = false;
          autoBtn.textContent = 'Taruhan Otomatis: OFF';
          return;
        }
        App.Sound.spin();
        activeBet = bet;
        running = true;
        cashedOut = false;
        currentMult = 1.0;

        // Provably fair crash point (house edge ~1%)
        const fair = App.Fair.nextFloat();
        crashPoint = Math.max(1.01, Math.min(100, Number((0.99 / Math.max(0.01, 1 - fair.value)).toFixed(2))));
        startTime = performance.now();

        mainBtn.textContent = 'Cash Out (1.00x)';
        mainBtn.className = 'btn btn-blue btn-lg btn-block';
        mainBtn.disabled = false;
        msgEl.className = 'result-banner info';
        msgEl.textContent = 'Roket meluncur... klik Cash Out sebelum crash!';
        multEl.style.color = '#ffffff';

        const targetAuto = Number(autoCashEl.value) || 0;

        function loop(now) {
          const elapsed = (now - startTime) / 1000;
          currentMult = Number(Math.exp(0.14 * elapsed).toFixed(2));
          if (!cashedOut && targetAuto >= 1.1 && currentMult >= targetAuto && currentMult < crashPoint) {
            currentMult = targetAuto;
            cashOut();
          }
          if (currentMult >= crashPoint) {
            currentMult = crashPoint;
            running = false;
            drawGraph(elapsed, currentMult, true);
            multEl.textContent = `CRASH ${crashPoint.toFixed(2)}x`;
            multEl.style.color = '#ed4163';
            history.unshift(crashPoint);
            renderHistory();
            if (!cashedOut) {
              App.State.settleBet('crash', 'Crash', activeBet, 0, 0, `Crash di ${crashPoint.toFixed(2)}x`);
              msgEl.className = 'result-banner lose';
              msgEl.textContent = `CRASH di ${crashPoint.toFixed(2)}x! Taruhan hangus.`;
            }
            mainBtn.disabled = false;
            mainBtn.className = 'btn btn-primary btn-lg btn-block';
            mainBtn.textContent = 'Mulai Taruhan';
            if (autoActive) {
              autoTimer = setTimeout(() => { if (autoActive) startRound(); }, 1300);
            }
            return;
          }
          drawGraph(elapsed, currentMult, false);
          multEl.textContent = `${currentMult.toFixed(2)}x`;
          if (!cashedOut) mainBtn.textContent = `Cash Out (${currentMult.toFixed(2)}x)`;
          rafId = requestAnimationFrame(loop);
        }
        rafId = requestAnimationFrame(loop);
      }

      mainBtn.addEventListener('click', startRound);
      autoBtn.addEventListener('click', () => {
        autoActive = !autoActive;
        autoBtn.textContent = `Taruhan Otomatis: ${autoActive ? 'ON' : 'OFF'}`;
        autoBtn.className = autoActive ? 'btn btn-danger btn-block' : 'btn btn-secondary btn-block';
        if (autoActive && !running) startRound();
        if (!autoActive && autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      });
    }
  };
})(window.StakeDemo);
