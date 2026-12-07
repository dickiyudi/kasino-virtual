/* ==========================================================================
   games/videopoker.js — Stake Original: VIDEO POKER (Jacks or Better)
   Bagikan 5 kartu, tahan kartu pilihan, ganti sisanya, evaluasi tangan poker.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const SUITS = ['♠', '♥', '♦', '♣'];

  function makeDeck() {
    const deck = [];
    RANKS.forEach((r, idx) => {
      SUITS.forEach(s => deck.push({ rank: r, val: idx + 2, suit: s, red: s === '♥' || s === '♦' }));
    });
    const f = App.Fair.nextFloats(52).values;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(f[i] * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function evaluateHand(hand) {
    const counts = {};
    const suits = new Set();
    const vals = hand.map(c => c.val).sort((a, b) => a - b);
    hand.forEach(c => { counts[c.val] = (counts[c.val] || 0) + 1; suits.add(c.suit); });
    const freq = Object.values(counts).sort((a, b) => b - a);
    const isFlush = suits.size === 1;
    const uniqueVals = [...new Set(vals)];
    const isStraight = uniqueVals.length === 5 && (
      (vals[4] - vals[0] === 4) ||
      (vals.join(',') === '2,3,4,5,14')
    );

    if (isFlush && vals.join(',') === '10,11,12,13,14') return { name: 'Royal Flush', mult: 250 };
    if (isFlush && isStraight) return { name: 'Straight Flush', mult: 50 };
    if (freq[0] === 4) return { name: 'Four of a Kind', mult: 25 };
    if (freq[0] === 3 && freq[1] === 2) return { name: 'Full House', mult: 9 };
    if (isFlush) return { name: 'Flush', mult: 6 };
    if (isStraight) return { name: 'Straight', mult: 4 };
    if (freq[0] === 3) return { name: 'Three of a Kind', mult: 3 };
    if (freq[0] === 2 && freq[1] === 2) return { name: 'Two Pair', mult: 2 };
    if (freq[0] === 2) {
      const pairVal = Number(Object.keys(counts).find(k => counts[k] === 2));
      if (pairVal >= 11) return { name: 'Jacks or Better', mult: 1 };
    }
    return { name: 'Tidak Ada Kombinasi', mult: 0 };
  }

  App.Games.videopoker = {
    cleanup() {},
    render(container) {
      let deck = [];
      let hand = [];
      let held = [false, false, false, false, false];
      let phase = 'idle'; // idle | hold
      let activeBet = 50;

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">♠️ Video Poker</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="vpBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <button id="vpActionBtn" class="btn btn-primary btn-lg btn-block">Bagikan 5 Kartu (Deal)</button>
            <div id="vpMsg" class="result-banner info">Jacks or Better — klik kartu untuk menahan (HOLD).</div>
            <div style="font-size:11px;color:var(--text-muted);line-height:1.7;background:var(--bg-panel);padding:10px;border-radius:8px;">
              <strong>Tabel Bayaran:</strong><br>
              Royal Flush 250x • Straight Flush 50x • 4 of a Kind 25x • Full House 9x • Flush 6x • Straight 4x • 3 of a Kind 3x • Two Pair 2x • Jacks+ 1x
            </div>
          </div>
          <div class="game-board-col">
            <div id="vpCards" class="card-row"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#vpBet');
      const actionBtn = container.querySelector('#vpActionBtn');
      const msgEl = container.querySelector('#vpMsg');
      const cardsEl = container.querySelector('#vpCards');

      App.UI.bindQuickBet(container, betEl);

      function renderCards() {
        cardsEl.innerHTML = '';
        if (hand.length === 0) {
          for (let i = 0; i < 5; i++) cardsEl.innerHTML += `<div class="playing-card back">♠</div>`;
          return;
        }
        hand.forEach((c, idx) => {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;';
          wrap.innerHTML = `
            <span class="pill ${held[idx] ? 'pill-green' : 'pill-blue'}" style="visibility:${held[idx] ? 'visible' : 'hidden'};">TAHAN</span>
            <div class="playing-card ${c.red ? 'red' : ''} ${held[idx] ? 'held' : ''}">
              <div>${c.rank}${c.suit}</div>
              <div class="card-center">${c.suit}</div>
              <div style="text-align:right;">${c.rank}${c.suit}</div>
            </div>
          `;
          wrap.addEventListener('click', () => {
            if (phase !== 'hold') return;
            held[idx] = !held[idx];
            App.Sound.click();
            renderCards();
          });
          cardsEl.appendChild(wrap);
        });
      }

      actionBtn.addEventListener('click', () => {
        if (phase === 'idle') {
          activeBet = Number(betEl.value);
          const res = App.State.placeBet(activeBet, 'videopoker', 'Video Poker');
          if (!res.ok) {
            msgEl.className = 'result-banner lose';
            msgEl.textContent = res.msg;
            return;
          }
          App.Sound.click();
          deck = makeDeck();
          hand = [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()];
          held = [false, false, false, false, false];
          phase = 'hold';
          actionBtn.textContent = 'Ganti Kartu (Draw)';
          actionBtn.className = 'btn btn-blue btn-lg btn-block';
          msgEl.className = 'result-banner info';
          msgEl.textContent = 'Klik kartu yang ingin ditahan, lalu klik Ganti Kartu.';
          renderCards();
        } else {
          App.Sound.spin();
          for (let i = 0; i < 5; i++) {
            if (!held[i]) hand[i] = deck.pop();
          }
          phase = 'idle';
          const ev = evaluateHand(hand);
          const winAmt = Number((activeBet * ev.mult).toFixed(2));
          App.State.settleBet('videopoker', 'Video Poker', activeBet, winAmt, ev.mult, ev.name);
          msgEl.className = ev.mult > 0 ? 'result-banner win' : 'result-banner lose';
          msgEl.textContent = ev.mult > 0
            ? `${ev.name} (${ev.mult}x)! Menang +${winAmt.toLocaleString('id-ID')} koin`
            : `${ev.name}. Coba lagi!`;
          actionBtn.textContent = 'Bagikan 5 Kartu (Deal)';
          actionBtn.className = 'btn btn-primary btn-lg btn-block';
          renderCards();
        }
      });

      renderCards();
    }
  };
})(window.StakeDemo);
