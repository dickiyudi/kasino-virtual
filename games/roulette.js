/* ==========================================================================
   games/roulette.js — Stake Original: ROULETTE EROPA (0 - 36)
   Roda kanvas berputar animasi + meja taruhan lengkap aturan Eropa.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const WHEEL_ORDER = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
    5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
  ];
  const RED_NUMS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  let rafId = null;

  function numColor(n) {
    if (n === 0) return 'green';
    return RED_NUMS.has(n) ? 'red' : 'black';
  }

  App.Games.roulette = {
    cleanup() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    },
    render(container, opts = {}) {
      this.cleanup();
      const title = opts.title || '🎯 Roulette Eropa';
      let selectedBet = { type: 'color', value: 'red', label: 'Merah (2x)' };
      let wheelAngle = 0;
      let spinning = false;

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">${title}</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="rlBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Pilihan Taruhan Aktif</div>
              <div id="rlSelLabel" class="kpi-value accent" style="font-size:16px;">Merah (2x)</div>
            </div>
            <button id="rlSpinBtn" class="btn btn-primary btn-lg btn-block">Putar Roda</button>
            <div id="rlMsg" class="result-banner info">Pilih angka 0-36 (36x) atau taruhan luar (2x / 3x).</div>
          </div>
          <div class="game-board-col" style="gap:14px;">
            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center;">
              <div style="text-align:center;">
                <div style="color:var(--accent);font-size:16px;">▼</div>
                <canvas id="rlCanvas" width="210" height="210"></canvas>
              </div>
              <div id="rlLastBall" style="width:76px;height:76px;border-radius:50%;background:var(--bg-card);border:3px solid var(--border);display:grid;place-items:center;font-size:26px;font-weight:900;">0</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
              <button class="btn btn-secondary btn-sm rl-out" data-type="number" data-val="0" data-lbl="Angka 0 (36x)">0 (Hijau)</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="color" data-val="red" data-lbl="Merah (2x)">Merah 2x</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="color" data-val="black" data-lbl="Hitam (2x)">Hitam 2x</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="parity" data-val="even" data-lbl="Genap (2x)">Genap 2x</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="parity" data-val="odd" data-lbl="Ganjil (2x)">Ganjil 2x</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="half" data-val="low" data-lbl="1-18 (2x)">1-18</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="half" data-val="high" data-lbl="19-36 (2x)">19-36</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="dozen" data-val="1" data-lbl="1st 12 (3x)">1-12 (3x)</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="dozen" data-val="2" data-lbl="2nd 12 (3x)">13-24 (3x)</button>
              <button class="btn btn-secondary btn-sm rl-out" data-type="dozen" data-val="3" data-lbl="3rd 12 (3x)">25-36 (3x)</button>
            </div>
            <div id="rlGrid" class="roulette-numbers"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#rlBet');
      const selLabel = container.querySelector('#rlSelLabel');
      const spinBtn = container.querySelector('#rlSpinBtn');
      const msgEl = container.querySelector('#rlMsg');
      const lastBall = container.querySelector('#rlLastBall');
      const gridEl = container.querySelector('#rlGrid');
      const canvas = container.querySelector('#rlCanvas');
      const ctx = canvas.getContext('2d');

      App.UI.bindQuickBet(container, betEl);

      function drawWheel() {
        const cx = 105, cy = 105, r = 98;
        const arc = (Math.PI * 2) / 37;
        ctx.clearRect(0, 0, 210, 210);
        WHEEL_ORDER.forEach((n, i) => {
          const start = wheelAngle + i * arc - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, start, start + arc);
          ctx.closePath();
          const c = numColor(n);
          ctx.fillStyle = c === 'green' ? '#009432' : c === 'red' ? '#c0392b' : '#1e272e';
          ctx.fill();
          ctx.strokeStyle = '#0f212e';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
        ctx.beginPath();
        ctx.arc(cx, cy, 38, 0, Math.PI * 2);
        ctx.fillStyle = '#1a2c38';
        ctx.fill();
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Render 1-36 grid
      for (let n = 1; n <= 36; n++) {
        const btn = document.createElement('button');
        btn.className = `r-cell ${numColor(n)}`;
        btn.textContent = n;
        btn.addEventListener('click', () => {
          selectedBet = { type: 'number', value: n, label: `Angka ${n} (36x)` };
          selLabel.textContent = selectedBet.label;
          container.querySelectorAll('.r-cell').forEach(el => el.classList.remove('selected'));
          btn.classList.add('selected');
        });
        gridEl.appendChild(btn);
      }

      container.querySelectorAll('.rl-out').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedBet = { type: btn.dataset.type, value: btn.dataset.val, label: btn.dataset.lbl };
          selLabel.textContent = selectedBet.label;
          container.querySelectorAll('.r-cell').forEach(el => el.classList.remove('selected'));
        });
      });

      function evaluate(n) {
        const c = numColor(n);
        if (selectedBet.type === 'number') return Number(selectedBet.value) === n ? 36 : 0;
        if (selectedBet.type === 'color') return c === selectedBet.value ? 2 : 0;
        if (selectedBet.type === 'parity') {
          if (n === 0) return 0;
          return (selectedBet.value === 'even' ? n % 2 === 0 : n % 2 === 1) ? 2 : 0;
        }
        if (selectedBet.type === 'half') {
          if (n === 0) return 0;
          return (selectedBet.value === 'low' ? n <= 18 : n >= 19) ? 2 : 0;
        }
        if (selectedBet.type === 'dozen') {
          const d = Number(selectedBet.value);
          if (d === 1 && n >= 1 && n <= 12) return 3;
          if (d === 2 && n >= 13 && n <= 24) return 3;
          if (d === 3 && n >= 25 && n <= 36) return 3;
        }
        return 0;
      }

      spinBtn.addEventListener('click', () => {
        if (spinning) return;
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, opts.gameId || 'roulette', opts.gameName || 'Roulette Eropa');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.spin();
        spinning = true;
        spinBtn.disabled = true;

        const fair = App.Fair.nextFloat();
        const resultNum = Math.floor(fair.value * 37);
        const wheelIdx = WHEEL_ORDER.indexOf(resultNum);
        const arc = (Math.PI * 2) / 37;
        const targetOffset = (Math.PI * 2) - (wheelIdx * arc + arc / 2);
        const startA = wheelAngle % (Math.PI * 2);
        const endA = Math.PI * 10 + targetOffset;
        const t0 = performance.now();

        function anim(now) {
          const p = Math.min(1, (now - t0) / 2100);
          const ease = 1 - Math.pow(1 - p, 3);
          wheelAngle = startA + (endA - startA) * ease;
          drawWheel();
          if (p < 1) {
            rafId = requestAnimationFrame(anim);
          } else {
            spinning = false;
            spinBtn.disabled = false;
            const c = numColor(resultNum);
            lastBall.textContent = resultNum;
            lastBall.style.background = c === 'green' ? '#009432' : c === 'red' ? '#c0392b' : '#1e272e';
            const mult = evaluate(resultNum);
            const winAmt = Number((bet * mult).toFixed(2));
            App.State.settleBet(opts.gameId || 'roulette', opts.gameName || 'Roulette Eropa', bet, winAmt, mult, `Hasil ${resultNum} (${c})`);
            msgEl.className = mult > 0 ? 'result-banner win' : 'result-banner lose';
            msgEl.textContent = mult > 0
              ? `Bola jatuh di ${resultNum}! Menang ${mult}x (+${winAmt.toLocaleString('id-ID')} koin)`
              : `Bola jatuh di ${resultNum}. Coba lagi!`;
          }
        }
        rafId = requestAnimationFrame(anim);
      });

      drawWheel();
    }
  };
})(window.StakeDemo);
