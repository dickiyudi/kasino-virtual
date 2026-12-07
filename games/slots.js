/* ==========================================================================
   games/slots.js — Mesin Slot Virtual (3 Gulungan & 5 Gulungan + Autoplay)
   Simbol buah & angka, garis pembayaran, jackpot progresif virtual, suara.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const SYMBOLS = [
    { icon: '🍒', name: 'Ceri', mult3: 3, mult5: 10 },
    { icon: '🍋', name: 'Lemon', mult3: 4, mult5: 15 },
    { icon: '🍇', name: 'Anggur', mult3: 6, mult5: 25 },
    { icon: '🔔', name: 'Lonceng', mult3: 10, mult5: 45 },
    { icon: '💎', name: 'Berlian', mult3: 20, mult5: 100 },
    { icon: '7️⃣', name: 'Tujuh Jackpot', mult3: 50, mult5: 250 }
  ];

  let autoTimer = null;
  let spinTimer = null;
  let jackpotPool = 12500;

  App.Games.slots = {
    cleanup() {
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      if (spinTimer) { clearInterval(spinTimer); spinTimer = null; }
    },
    render(container, opts = {}) {
      this.cleanup();
      let reelsCount = opts.reels || 3;
      const title = opts.title || (reelsCount === 5 ? '💎 Mega Gem 5-Reel Slot' : '🍒 Klasik Buah 3-Reel Slot');
      let spinning = false;
      let autoPlay = false;

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">${title}</h3>
            <div class="form-group">
              <label class="form-label"><span>Mode Mesin Slot</span></label>
              <select id="slMode" class="input-field">
                <option value="3" ${reelsCount === 3 ? 'selected' : ''}>3 Gulungan (Klasik Buah)</option>
                <option value="5" ${reelsCount === 5 ? 'selected' : ''}>5 Gulungan (Mega Jackpot)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label"><span>Taruhan per Spin (Koin)</span></label>
              <input id="slBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <button id="slSpinBtn" class="btn btn-primary btn-lg btn-block">🎰 SPIN</button>
            <button id="slAutoBtn" class="btn btn-secondary btn-block">Autoplay: OFF</button>
            <div id="slMsg" class="result-banner info">Cocokkan simbol pada garis tengah untuk menang besar!</div>
          </div>
          <div class="game-board-col">
            <div class="slot-machine">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span class="pill pill-gold">🏆 JACKPOT VIRTUAL</span>
                <strong id="slJackpot" style="color:var(--warning);font-size:18px;">${jackpotPool.toLocaleString('id-ID')} Koin</strong>
              </div>
              <div id="slReels" class="slot-reels"></div>
              <div style="font-size:11px;color:var(--text-muted);display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                <span>🍒 3x/10x</span><span>🍋 4x/15x</span><span>🍇 6x/25x</span><span>🔔 10x/45x</span><span>💎 20x/100x</span><span>7️⃣ 50x/Jackpot</span>
              </div>
            </div>
          </div>
        </div>
      `;

      const modeEl = container.querySelector('#slMode');
      const betEl = container.querySelector('#slBet');
      const spinBtn = container.querySelector('#slSpinBtn');
      const autoBtn = container.querySelector('#slAutoBtn');
      const msgEl = container.querySelector('#slMsg');
      const reelsEl = container.querySelector('#slReels');
      const jackpotEl = container.querySelector('#slJackpot');

      App.UI.bindQuickBet(container, betEl);

      function renderReels(icons, isSpinning = false) {
        reelsEl.style.gridTemplateColumns = `repeat(${reelsCount}, 1fr)`;
        reelsEl.innerHTML = icons.map(ic =>
          `<div class="slot-reel ${isSpinning ? 'spinning' : ''}">${ic}</div>`
        ).join('');
      }

      modeEl.addEventListener('change', () => {
        if (spinning) return;
        reelsCount = Number(modeEl.value);
        renderReels(Array(reelsCount).fill('7️⃣'));
      });

      function pickWeighted(f) {
        if (f < 0.30) return SYMBOLS[0];
        if (f < 0.55) return SYMBOLS[1];
        if (f < 0.74) return SYMBOLS[2];
        if (f < 0.87) return SYMBOLS[3];
        if (f < 0.95) return SYMBOLS[4];
        return SYMBOLS[5];
      }

      function doSpin() {
        if (spinning) return;
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, opts.gameId || 'slots', title);
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          autoPlay = false;
          autoBtn.textContent = 'Autoplay: OFF';
          return;
        }
        App.Sound.spin();
        spinning = true;
        spinBtn.disabled = true;
        jackpotPool = Number((jackpotPool + bet * 0.05).toFixed(0));
        jackpotEl.textContent = `${jackpotPool.toLocaleString('id-ID')} Koin`;

        let ticks = 0;
        spinTimer = setInterval(() => {
          ticks++;
          const temp = Array.from({ length: reelsCount }, () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].icon);
          renderReels(temp, true);
          if (ticks >= 10) {
            clearInterval(spinTimer);
            spinTimer = null;
            const fair = App.Fair.nextFloats(reelsCount).values;
            const finalSyms = fair.map(pickWeighted);
            renderReels(finalSyms.map(s => s.icon), false);

            // Evaluasi garis pembayaran
            const counts = {};
            finalSyms.forEach(s => { counts[s.icon] = (counts[s.icon] || 0) + 1; });
            const bestIcon = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
            const bestCount = counts[bestIcon];
            const symObj = SYMBOLS.find(s => s.icon === bestIcon);

            let mult = 0;
            let note = 'Belum cocok';
            if (reelsCount === 3) {
              if (bestCount === 3) { mult = symObj.mult3; note = `3x ${symObj.name}`; }
              else if (bestCount === 2) { mult = 1.2; note = `2x ${symObj.name}`; }
            } else {
              if (bestCount === 5) { mult = symObj.mult5; note = `5x ${symObj.name} JACKPOT!`; }
              else if (bestCount === 4) { mult = symObj.mult3 * 1.5; note = `4x ${symObj.name}`; }
              else if (bestCount === 3) { mult = symObj.mult3; note = `3x ${symObj.name}`; }
            }

            let winAmt = Number((bet * mult).toFixed(2));
            if (bestIcon === '7️⃣' && bestCount === reelsCount) {
              winAmt += jackpotPool;
              jackpotPool = 10000;
              jackpotEl.textContent = `${jackpotPool.toLocaleString('id-ID')} Koin`;
            }

            App.State.settleBet(opts.gameId || 'slots', title, bet, winAmt, mult, note);
            msgEl.className = winAmt > 0 ? 'result-banner win' : 'result-banner lose';
            msgEl.textContent = winAmt > 0
              ? `MENANG! ${note} (+${winAmt.toLocaleString('id-ID')} koin)`
              : 'Belum beruntung. Putar lagi!';

            spinning = false;
            spinBtn.disabled = false;
            if (autoPlay) {
              autoTimer = setTimeout(() => { if (autoPlay) doSpin(); }, 900);
            }
          }
        }, 70);
      }

      spinBtn.addEventListener('click', doSpin);
      autoBtn.addEventListener('click', () => {
        autoPlay = !autoPlay;
        autoBtn.textContent = `Autoplay: ${autoPlay ? 'ON' : 'OFF'}`;
        autoBtn.className = autoPlay ? 'btn btn-danger btn-block' : 'btn btn-secondary btn-block';
        if (autoPlay && !spinning) doSpin();
        if (!autoPlay && autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      });

      renderReels(Array(reelsCount).fill('7️⃣'));
    }
  };
})(window.StakeDemo);
