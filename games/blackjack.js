/* ==========================================================================
   games/blackjack.js — Stake Original: BLACKJACK
   Deal, Hit, Stand, Double, Split; dealer berhenti di 17; Blackjack bayar 3:2.
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};
window.StakeDemo.Games = window.StakeDemo.Games || {};

(function (App) {
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const SUITS = ['♠', '♥', '♦', '♣'];

  function makeDeck() {
    const deck = [];
    for (const s of SUITS) {
      for (const r of RANKS) {
        const val = r === 'A' ? 11 : ['K', 'Q', 'J'].includes(r) ? 10 : Number(r);
        deck.push({ rank: r, suit: s, val, red: s === '♥' || s === '♦' });
      }
    }
    const fair = App.Fair.nextFloats(52).values;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(fair[i] * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function handValue(hand) {
    let total = 0, aces = 0;
    hand.forEach(c => { total += c.val; if (c.rank === 'A') aces++; });
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
  }

  function cardEl(c, hidden = false) {
    if (hidden) return `<div class="playing-card back">★</div>`;
    return `
      <div class="playing-card ${c.red ? 'red' : ''}">
        <div>${c.rank}${c.suit}</div>
        <div class="card-center">${c.suit}</div>
        <div style="text-align:right;">${c.rank}${c.suit}</div>
      </div>
    `;
  }

  App.Games.blackjack = {
    cleanup() {},
    render(container, opts = {}) {
      const title = opts.title || '🂡 Blackjack';
      let deck = [];
      let dealer = [];
      let hands = []; // mendukung Split (1 atau 2 tangan)
      let activeHandIdx = 0;
      let playing = false;
      let revealDealer = false;

      container.innerHTML = `
        <div class="game-stage-wrap">
          <div class="game-controls-col">
            <h3 style="font-size:17px;font-weight:800;">${title}</h3>
            <div class="form-group">
              <label class="form-label"><span>Jumlah Taruhan (Koin)</span></label>
              <input id="bjBet" class="input-field" type="number" min="1" value="50">
              <div class="bet-quick-row">
                <button type="button" data-q="half">½</button>
                <button type="button" data-q="double">2x</button>
                <button type="button" data-q="min">Min</button>
                <button type="button" data-q="max">Max</button>
              </div>
            </div>
            <button id="bjDealBtn" class="btn btn-primary btn-lg btn-block">Bagikan Kartu (Deal)</button>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button id="bjHitBtn" class="btn btn-blue" disabled>Hit</button>
              <button id="bjStandBtn" class="btn btn-secondary" disabled>Stand</button>
              <button id="bjDoubleBtn" class="btn btn-secondary" disabled>Double</button>
              <button id="bjSplitBtn" class="btn btn-secondary" disabled>Split</button>
            </div>
            <div id="bjMsg" class="result-banner info">Dealer berhenti di 17. Blackjack murni bayar 3:2!</div>
          </div>
          <div class="game-board-col" style="gap:20px;">
            <div style="text-align:center;">
              <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">DEALER (<span id="bjDealerScore">0</span>)</div>
              <div id="bjDealerCards" class="card-row"></div>
            </div>
            <div style="width:100%;height:1px;background:var(--border);"></div>
            <div id="bjPlayerArea" style="display:flex;flex-wrap:wrap;gap:24px;justify-content:center;"></div>
          </div>
        </div>
      `;

      const betEl = container.querySelector('#bjBet');
      const dealBtn = container.querySelector('#bjDealBtn');
      const hitBtn = container.querySelector('#bjHitBtn');
      const standBtn = container.querySelector('#bjStandBtn');
      const doubleBtn = container.querySelector('#bjDoubleBtn');
      const splitBtn = container.querySelector('#bjSplitBtn');
      const msgEl = container.querySelector('#bjMsg');
      const dealerScoreEl = container.querySelector('#bjDealerScore');
      const dealerCardsEl = container.querySelector('#bjDealerCards');
      const playerArea = container.querySelector('#bjPlayerArea');

      App.UI.bindQuickBet(container, betEl);

      function renderTable() {
        dealerCardsEl.innerHTML = dealer.map((c, i) => cardEl(c, !revealDealer && i === 1)).join('');
        dealerScoreEl.textContent = dealer.length
          ? (revealDealer ? handValue(dealer) : dealer[0].val)
          : 0;

        playerArea.innerHTML = hands.map((h, idx) => `
          <div style="text-align:center;padding:10px;border-radius:10px;${playing && idx === activeHandIdx ? 'outline:2px solid var(--accent);background:rgba(0,231,1,0.06);' : ''}">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
              PEMAIN ${hands.length > 1 ? '#' + (idx + 1) : ''} (${handValue(h.cards)}) • ${h.bet} Koin
            </div>
            <div class="card-row">${h.cards.map(c => cardEl(c)).join('')}</div>
          </div>
        `).join('');

        const cur = hands[activeHandIdx];
        dealBtn.disabled = playing;
        hitBtn.disabled = !playing;
        standBtn.disabled = !playing;
        doubleBtn.disabled = !playing || !cur || cur.cards.length !== 2;
        splitBtn.disabled = !playing || hands.length > 1 || !cur || cur.cards.length !== 2 || cur.cards[0].val !== cur.cards[1].val;
      }

      function finishRound() {
        playing = false;
        revealDealer = true;
        const anyAlive = hands.some(h => handValue(h.cards) <= 21);
        while (anyAlive && handValue(dealer) < 17) {
          dealer.push(deck.pop());
        }
        const dVal = handValue(dealer);
        let totalBet = 0;
        let totalWin = 0;
        const notes = [];

        hands.forEach((h, i) => {
          totalBet += h.bet;
          const pVal = handValue(h.cards);
          const isBJ = hands.length === 1 && h.cards.length === 2 && pVal === 21;
          const dealerBJ = dealer.length === 2 && dVal === 21;

          if (pVal > 21) {
            notes.push(`Tangan ${i + 1}: Bust (${pVal})`);
          } else if (isBJ && !dealerBJ) {
            totalWin += h.bet * 2.5; // 3:2
            notes.push(`BLACKJACK 3:2!`);
          } else if (dVal > 21 || pVal > dVal) {
            totalWin += h.bet * 2;
            notes.push(`Tangan ${i + 1}: Menang (${pVal} vs ${dVal})`);
          } else if (pVal === dVal && !(dealerBJ && !isBJ)) {
            totalWin += h.bet;
            notes.push(`Tangan ${i + 1}: Seri (${pVal})`);
          } else {
            notes.push(`Tangan ${i + 1}: Kalah (${pVal} vs ${dVal})`);
          }
        });

        const mult = totalBet > 0 ? totalWin / totalBet : 0;
        App.State.settleBet(opts.gameId || 'blackjack', opts.gameName || 'Blackjack', totalBet, totalWin, mult, notes.join(' | '));
        msgEl.className = totalWin > totalBet ? 'result-banner win' : totalWin === totalBet ? 'result-banner info' : 'result-banner lose';
        msgEl.textContent = `${notes.join(' • ')} — Bayaran: ${totalWin.toLocaleString('id-ID')} koin`;
        renderTable();
      }

      function advanceHand() {
        if (activeHandIdx < hands.length - 1) {
          activeHandIdx++;
          renderTable();
        } else {
          finishRound();
        }
      }

      dealBtn.addEventListener('click', () => {
        const bet = Number(betEl.value);
        const res = App.State.placeBet(bet, opts.gameId || 'blackjack', opts.gameName || 'Blackjack');
        if (!res.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = res.msg;
          return;
        }
        App.Sound.click();
        deck = makeDeck();
        dealer = [deck.pop(), deck.pop()];
        hands = [{ cards: [deck.pop(), deck.pop()], bet }];
        activeHandIdx = 0;
        playing = true;
        revealDealer = false;
        msgEl.className = 'result-banner info';
        msgEl.textContent = 'Pilih Hit, Stand, Double, atau Split.';
        if (handValue(hands[0].cards) === 21) finishRound();
        else renderTable();
      });

      hitBtn.addEventListener('click', () => {
        if (!playing) return;
        App.Sound.click();
        const cur = hands[activeHandIdx];
        cur.cards.push(deck.pop());
        if (handValue(cur.cards) >= 21) advanceHand();
        else renderTable();
      });

      standBtn.addEventListener('click', () => {
        if (!playing) return;
        App.Sound.click();
        advanceHand();
      });

      doubleBtn.addEventListener('click', () => {
        if (!playing) return;
        const cur = hands[activeHandIdx];
        const extra = App.State.placeBet(cur.bet, opts.gameId || 'blackjack', (opts.gameName || 'Blackjack') + ' (Double)');
        if (!extra.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = extra.msg;
          return;
        }
        App.Sound.click();
        cur.bet *= 2;
        cur.cards.push(deck.pop());
        advanceHand();
      });

      splitBtn.addEventListener('click', () => {
        if (!playing || hands.length > 1) return;
        const cur = hands[0];
        const extra = App.State.placeBet(cur.bet, opts.gameId || 'blackjack', (opts.gameName || 'Blackjack') + ' (Split)');
        if (!extra.ok) {
          msgEl.className = 'result-banner lose';
          msgEl.textContent = extra.msg;
          return;
        }
        App.Sound.click();
        const secondCard = cur.cards.pop();
        cur.cards.push(deck.pop());
        hands.push({ cards: [secondCard, deck.pop()], bet: cur.bet });
        renderTable();
      });

      renderTable();
    }
  };
})(window.StakeDemo);
