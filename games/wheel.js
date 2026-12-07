/* ==========================================================================
   games/wheel.js — Stake Original: WHEEL
   Roda berputar dengan segmen pengali dan 3 tingkat risiko.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const SEGMENTS = {
    rendah: [1.5, 1.2, 1.2, 0.0, 1.2, 1.5, 1.2, 0.0, 1.2, 1.2],
    sedang: [3.0, 0.0, 1.5, 0.0, 2.0, 0.0, 1.5, 0.0, 2.0, 0.0],
    tinggi: [9.9, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
  };
  let rafId = null;

  App.Games.wheel = {
    cleanup() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    },
    render(container) {
      this.cleanup();
      let risk = 'sedang';
      let angle = 0;
      let spinning = false;

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">🎡 Wheel</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="whBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Tingkat Risiko</span></label>
              <select id="whRisk" class="input-field">
                <option value="rendah">Rendah (Sering Menang)</option>
                <option value="sedang" selected>Sedang (Hingga 3x)</option>
                <option value="tinggi">Tinggi (Jackpot 9.9x)</option>
              </select>
            </div>
            <button id="whSpinBtn" class="btn btn-primary btn-lg btn-block">Putar Roda</button>
            <div id="whMsg" class="result-banner info">Pilih risiko dan putar roda keberuntungan!</div>
          </div>
          <div class="game-board-col">
            <div style="font-size:22px;margin-bottom:4px;color:var(--accent);">▼</div>
            <canvas id="whCanvas" width="320" height="320" style="max-width:100%;height:auto;"></canvas>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#whBet');
      const riskEl = container.querySelector('#whRisk');
      const spinBtn = container.querySelector('#whSpinBtn');
      const msgEl = container.querySelector('#whMsg');
      const canvas = container.querySelector('#whCanvas');
      const ctx = canvas.getContext('2d');

      App.UI.bindQuickBet(container, betEl);

      function colorFor(m) {
        if (m === 0) return '#2f4553';
        if (m >= 9) return '#ed4163';
        if (m >= 3) return '#ffb800';
        if (m >= 2) return '#1475e1';
        return '#00e701';
      }

      function drawWheel() {
        const segs = SEGMENTS[risk];
        const cx = 160, cy = 160, r = 148;
        const arc = (Math.PI * 2) / segs.length;
        ctx.clearRect(0, 0, 320, 320);

        segs.forEach((m, i) => {
          const start = angle + i * arc - Math.PI / 2;
          const end = start + arc;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, start, end);
          ctx.closePath();
          ctx.fillStyle = colorFor(m);
          ctx.fill();
          ctx.strokeStyle = '#0f212e';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(start + arc / 2);
          ctx.fillStyle = (m > 0 && m < 2) ? '#051409' : '#ffffff';
          ctx.font = 'bold 14px Inter, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(m + 'x', r - 18, 5);
          ctx.restore();
        });

        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.fillStyle = '#0f212e';
        ctx.fill();
        ctx.strokeStyle = '#2f4553';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      riskEl.addEventListener('change', () => {
        if (spinning) return;
        risk = riskEl.value;
        drawWheel();
      });

      spinBtn.addEventListener('click', () => {
        if (spinning) return;
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, 'wheel', 'Wheel');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.spin();
        spinning = true;
        spinBtn.disabled = true;
        riskEl.disabled = true;

        const segs = SEGMENTS[risk];
        const fair = App.Fair.nextFloat();
        const targetIdx = Math.floor(fair.value * segs.length);
        const mult = segs[targetIdx];

        const arc = (Math.PI * 2) / segs.length;
        // Agar segmen target berhenti tepat di pointer atas (-PI/2)
        const targetOffset = (Math.PI * 2) - (targetIdx * arc + arc / 2);
        const startAngle = angle % (Math.PI * 2);
        const endAngle = Math.PI * 10 + targetOffset;
        const duration = 2200;
        const t0 = performance.now();

        function animate(now) {
          const p = Math.min(1, (now - t0) / duration);
          const ease = 1 - Math.pow(1 - p, 3);
          angle = startAngle + (endAngle - startAngle) * ease;
          drawWheel();
          if (p < 1) {
            rafId = requestAnimationFrame(animate);
          } else {
            spinning = false;
            spinBtn.disabled = false;
            riskEl.disabled = false;
            const winAmt = Number((bet * mult).toFixed(2));
            App.State.settleBet('wheel', 'Wheel', bet, winAmt, mult, `Risiko ${risk}, ${mult}x`);
            msgEl.className = mult > 0 ? 'result-banner win' : 'result-banner lose';
            msgEl.textContent = mult > 0
              ? `MENANG ${mult}x! (+${winAmt.toLocaleString('id-ID')} koin)`
              : 'Berhenti di 0x. Coba putar lagi!';
          }
        }
        rafId = requestAnimationFrame(animate);
      });

      drawWheel();
    }
  };
})(window.StakeDemo);
