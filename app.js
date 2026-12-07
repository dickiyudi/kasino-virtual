/* ==========================================================================
   app.js — Router Utama, Katalog Game, Exactplay API, Lobi & Interaksi UI
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};

(function (App) {
  /* Katalog bawaan (13 Originals + Slot + Live Casino + Game Shows + Exactplay Fallback) */
  const BUILTIN_GAMES = [
    { id: 'crash', name: 'Crash', provider: 'StakeSim Originals', category: 'Originals', rtp: 99.0, maxWin: '1000x', pop: 100, icon: '🚀', bg: 'linear-gradient(135deg,#0d3b2e,#0f212e)', isNew: false, desc: 'Grafik pengali terus naik. Klik Cash Out sebelum roket meledak untuk mengunci kemenangan koin virtualmu.' },
    { id: 'mines', name: 'Mines', provider: 'StakeSim Originals', category: 'Originals', rtp: 99.0, maxWin: '500x', pop: 98, icon: '💣', bg: 'linear-gradient(135deg,#1d3557,#0f212e)', isNew: false, desc: 'Buka kotak aman pada grid 5x5 untuk menemukan permata dan hindari bom tersembunyi.' },
    { id: 'plinko', name: 'Plinko', provider: 'StakeSim Originals', category: 'Originals', rtp: 99.0, maxWin: '29x', pop: 96, icon: '🟢', bg: 'linear-gradient(135deg,#134e5e,#0f212e)', isNew: false, desc: 'Jatuhkan bola melalui piramida pin dengan pilihan risiko rendah, sedang, atau tinggi.' },
    { id: 'dice', name: 'Dice', provider: 'StakeSim Originals', category: 'Originals', rtp: 99.0, maxWin: '49.5x', pop: 95, icon: '🎲', bg: 'linear-gradient(135deg,#2c3e50,#0f212e)', isNew: false, desc: 'Atur slider target angka 2-98, pilih Di Atas atau Di Bawah target, lalu lempar dadu.' },
    { id: 'limbo', name: 'Limbo', provider: 'StakeSim Originals', category: 'Originals', rtp: 99.0, maxWin: '1000x', pop: 91, icon: '⚡', bg: 'linear-gradient(135deg,#3a1c71,#0f212e)', isNew: false, desc: 'Tentukan target pengali sendiri. Jika hasil acak lebih tinggi atau sama dengan target, kamu menang!' },
    { id: 'wheel', name: 'Wheel', provider: 'StakeSim Originals', category: 'Originals', rtp: 98.5, maxWin: '9.9x', pop: 88, icon: '🎡', bg: 'linear-gradient(135deg,#522546,#0f212e)', isNew: false, desc: 'Putar roda keberuntungan dengan berbagai tingkat risiko dan segmen pengali.' },
    { id: 'hilo', name: 'Hilo', provider: 'StakeSim Originals', category: 'Originals', rtp: 99.0, maxWin: '500x', pop: 87, icon: '🃏', bg: 'linear-gradient(135deg,#1f4037,#0f212e)', isNew: false, desc: 'Tebak apakah kartu berikutnya lebih tinggi atau lebih rendah. Cash Out kapan saja!' },
    { id: 'keno', name: 'Keno', provider: 'StakeSim Originals', category: 'Originals', rtp: 98.5, maxWin: '800x', pop: 85, icon: '🎱', bg: 'linear-gradient(135deg,#16222a,#3a6073)', isNew: false, desc: 'Pilih hingga 10 angka dari 1-40 lalu cocokkan dengan 20 angka undian acak.' },
    { id: 'blackjack', name: 'Blackjack', provider: 'StakeSim Originals', category: 'Meja', rtp: 99.5, maxWin: '2.5x', pop: 94, icon: '🂡', bg: 'linear-gradient(135deg,#193b2d,#0f212e)', isNew: false, desc: 'Kalahkan kartu dealer mendekati 21. Mendukung Hit, Stand, Double, Split, dan Blackjack 3:2.' },
    { id: 'roulette', name: 'Roulette Eropa', provider: 'StakeSim Originals', category: 'Meja', rtp: 97.3, maxWin: '36x', pop: 93, icon: '🎯', bg: 'linear-gradient(135deg,#5c1a1b,#0f212e)', isNew: false, desc: 'Roulette satu nol (0-36) dengan papan taruhan lengkap merah/hitam, genap/ganjil, dozen, dan angka lurus.' },
    { id: 'baccarat', name: 'Baccarat', provider: 'StakeSim Originals', category: 'Meja', rtp: 98.9, maxWin: '9x', pop: 89, icon: '👑', bg: 'linear-gradient(135deg,#3d2b1f,#0f212e)', isNew: false, desc: 'Pilih Player, Banker, atau Tie dengan aturan kartu ketiga standar internasional.' },
    { id: 'videopoker', name: 'Video Poker', provider: 'StakeSim Originals', category: 'Meja', rtp: 99.1, maxWin: '250x', pop: 84, icon: '♠️', bg: 'linear-gradient(135deg,#1b263b,#415a77)', isNew: true, desc: 'Jacks or Better klasik: tahan kartu terbaikmu dan tukar sisanya demi Royal Flush 250x.' },
    { id: 'dragontower', name: 'Dragon Tower', provider: 'StakeSim Originals', category: 'Originals', rtp: 98.0, maxWin: '1000x', pop: 92, icon: '🐉', bg: 'linear-gradient(135deg,#4b134f,#0f212e)', isNew: true, desc: 'Panjat 9 lantai menara naga dengan memilih kotak telur aman di setiap lantai.' },
    { id: 'slot_fruit', name: 'Klasik Buah 3-Reel', provider: 'Vortex Slots', category: 'Slot', rtp: 96.8, maxWin: '50x + Jackpot', pop: 90, icon: '🍒', bg: 'linear-gradient(135deg,#6a0572,#0f212e)', isNew: false, reels: 3, desc: 'Slot 3 gulungan klasik dengan simbol ceri, lemon, anggur, berlian, dan jackpot 777.' },
    { id: 'slot_mega', name: 'Mega Gem 5-Reel', provider: 'Vortex Slots', category: 'Slot', rtp: 97.2, maxWin: '250x + Jackpot', pop: 94, icon: '💎', bg: 'linear-gradient(135deg,#0f4c75,#0f212e)', isNew: true, reels: 5, desc: 'Slot 5 gulungan modern dengan Autoplay, efek suara, dan kolam jackpot progresif virtual.' },
    { id: 'live_roulette_1', name: 'Lightning Roulette Live', provider: 'Virtual Studio Live', category: 'Live Casino', rtp: 97.3, maxWin: '36x', pop: 91, icon: '🎥', bg: 'linear-gradient(135deg,#3b1d5e,#0f212e)', isNew: false, liveTable: 'live_roulette_1', desc: 'Meja roulette virtual dengan Dealer Clara dan animasi roda langsung.' },
    { id: 'live_bj_1', name: 'VIP Blackjack Studio', provider: 'Virtual Studio Live', category: 'Live Casino', rtp: 99.5, maxWin: '2.5x', pop: 88, icon: '🤵', bg: 'linear-gradient(135deg,#1d4350,#0f212e)', isNew: false, liveTable: 'live_bj_1', desc: 'Meja Blackjack studio virtual bersama Dealer Marco.' },
    { id: 'live_baccarat_1', name: 'Speed Baccarat Salon', provider: 'Virtual Studio Live', category: 'Live Casino', rtp: 98.9, maxWin: '9x', pop: 86, icon: '👩‍💻', bg: 'linear-gradient(135deg,#2c3e50,#4ca1af)', isNew: true, liveTable: 'live_baccarat_1', desc: 'Meja Speed Baccarat bersama Dealer Mei Lin.' },
    { id: 'show_wheel', name: 'Mega Wheel Show', provider: 'Virtual Studio Live', category: 'Game Shows', rtp: 98.5, maxWin: '9.9x', pop: 83, icon: '🎪', bg: 'linear-gradient(135deg,#8e2de2,#0f212e)', isNew: true, gameTarget: 'wheel', desc: 'Acara roda berhadiah cepat bergaya Game Show dengan pengali hingga 9.9x.' }
  ];

  let externalGames = [];
  let currentRoute = 'lobby';
  let filterState = { search: '', category: 'Semua', provider: 'Semua', sort: 'populer' };

  function allGames() {
    return [...BUILTIN_GAMES, ...externalGames];
  }

  /* ================= INTEGRASI API EKSTERNAL (EXACTPLAY) ================= */
  App.Catalog = {
    allGames,
    async loadExternalProviders() {
      const providers = App.State.getData().providers || [];
      const loaded = [];
      for (const pv of providers) {
        try {
          const headers = pv.apiKey ? { 'Authorization': `Bearer ${pv.apiKey}` } : {};
          const res = await fetch(pv.baseUrl, { headers });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const json = await res.json();
          const list = Array.isArray(json) ? json : (json.games || json.data || []);
          list.slice(0, 24).forEach((g, idx) => {
            const gid = g.id || g.slug || g.game_id || `${pv.id}_${idx}`;
            const launch = g.demo_url || g.url || (pv.launcherPattern ? pv.launcherPattern.replace('{id}', gid) : '');
            loaded.push({
              id: `ext_${pv.id}_${gid}`,
              name: g.name || g.title || `${pv.name} Game #${idx + 1}`,
              provider: pv.name,
              category: g.category || 'Slot',
              rtp: Number(g.rtp || 96.5),
              maxWin: g.max_win || '5000x',
              pop: 80 - (idx % 20),
              thumbUrl: g.thumbnail || g.image || g.icon || '',
              icon: '🎮',
              bg: 'linear-gradient(135deg,#1a3a4a,#0f212e)',
              isNew: idx < 4,
              externalUrl: launch,
              desc: `Game demo resmi dari provider ${pv.name}. Dibuka dalam mode DEMO koin virtual.`
            });
          });
        } catch (err) {
          // Fallback ramah jika API sedang offline/CORS agar katalog Exactplay tetap tampil rapi
          if (pv.name.toLowerCase() === 'exactplay') {
            [
              { id: 'ep_zeus', name: 'Gates of Olympus Demo', cat: 'Slot', rtp: 96.5, ic: '⚡' },
              { id: 'ep_sweet', name: 'Sweet Bonanza Demo', cat: 'Slot', rtp: 96.5, ic: '🍭' },
              { id: 'ep_star', name: 'Starlight Princess Demo', cat: 'Slot', rtp: 96.5, ic: '🌟' },
              { id: 'ep_mahjong', name: 'Mahjong Ways Demo', cat: 'Slot', rtp: 96.9, ic: '🀄' }
            ].forEach((fg, i) => {
              loaded.push({
                id: fg.id,
                name: fg.name,
                provider: 'Exactplay',
                category: fg.cat,
                rtp: fg.rtp,
                maxWin: '5000x',
                pop: 86 - i,
                icon: fg.ic,
                bg: 'linear-gradient(135deg,#243b55,#141e30)',
                isNew: true,
                externalUrl: pv.launcherPattern ? pv.launcherPattern.replace('{id}', fg.id) : '',
                fallbackSlot: true,
                desc: 'Game katalog Exactplay (Mode Demo Virtual). Jika iframe provider eksternal tidak tersedia, simulasi slot demo siap dimainkan langsung.'
              });
            });
          }
        }
      }
      externalGames = loaded;
      App.UI.renderSidebarProviders();
      if (currentRoute === 'lobby' || currentRoute === 'catalog') App.Router.go(currentRoute);
    }
  };

  /* ================= HELPER UI, MODAL & TOAST ================= */
  App.UI = {
    toast(msg, type = 'success') {
      const stack = document.getElementById('toastStack');
      if (!stack) return;
      const div = document.createElement('div');
      div.className = `toast ${type === 'error' ? 'error' : type === 'warn' ? 'warn' : ''}`;
      div.textContent = msg;
      stack.appendChild(div);
      setTimeout(() => div.remove(), 3600);
    },
    openModal(title, htmlContent, large = false) {
      const bd = document.getElementById('appModal');
      const box = document.getElementById('appModalBox');
      document.getElementById('appModalTitle').textContent = title;
      document.getElementById('appModalBody').innerHTML = htmlContent;
      box.className = large ? 'modal-box modal-lg' : 'modal-box';
      bd.classList.add('open');
    },
    closeModal() {
      document.getElementById('appModal').classList.remove('open');
      document.getElementById('appModalBody').innerHTML = '';
    },
    bindQuickBet(container, inputEl) {
      container.querySelectorAll('[data-q]').forEach(btn => {
        btn.addEventListener('click', () => {
          const bal = App.State.getUser().balance;
          let cur = Number(inputEl.value) || 10;
          const q = btn.dataset.q;
          if (q === 'half') cur = Math.max(1, Math.floor(cur / 2));
          if (q === 'double') cur = Math.min(bal, Math.floor(cur * 2));
          if (q === 'min') cur = 1;
          if (q === 'max') cur = Math.max(1, Math.floor(bal));
          inputEl.value = cur;
          inputEl.dispatchEvent(new Event('input'));
        });
      });
    },
    syncHeader() {
      const u = App.State.getUser();
      const balEl = document.getElementById('hdrBalance');
      const authBtn = document.getElementById('hdrAuthBtn');
      const notifDot = document.getElementById('hdrNotifDot');
      if (balEl) balEl.textContent = Number(u.balance).toLocaleString('id-ID', { maximumFractionDigits: 2 });
      if (authBtn) authBtn.textContent = `${u.avatar} ${u.username}`;
      if (notifDot) {
        const unread = App.State.getData().notifications.some(n => !n.read);
        notifDot.style.display = unread ? 'block' : 'none';
      }
    },
    renderSidebarProviders() {
      const box = document.getElementById('sidebarProviders');
      if (!box) return;
      const counts = {};
      allGames().forEach(g => { counts[g.provider] = (counts[g.provider] || 0) + 1; });
      box.innerHTML = Object.entries(counts).map(([pv, cnt]) => `
        <button class="nav-item" data-filter-pv="${pv}">
          <span class="nav-item-left"><span>🏢</span><span>${pv}</span></span>
          <span class="nav-count">${cnt}</span>
        </button>
      `).join('');
      box.querySelectorAll('[data-filter-pv]').forEach(btn => {
        btn.addEventListener('click', () => {
          filterState.provider = btn.dataset.filterPv;
          filterState.category = 'Semua';
          App.Router.go('catalog');
          closeMobileSidebar();
        });
      });
    },
    gameCardHTML(g) {
      const favs = App.State.getUser().favorites || [];
      const isFav = favs.includes(g.id);
      return `
        <div class="game-card">
          <div class="game-thumb" style="background:${g.bg};" data-detail-id="${g.id}">
            <span class="game-rtp-badge">RTP ${g.rtp}%</span>
            <button class="fav-btn ${isFav ? 'active' : ''}" data-fav-id="${g.id}" title="Favorit">${isFav ? '♥' : '♡'}</button>
            ${g.thumbUrl
              ? `<img src="${g.thumbUrl}" alt="${g.name}" onerror="this.style.display='none'">`
              : `<div class="game-thumb-art">${g.icon}</div>`}
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${g.name}</div>
            <div class="game-card-provider">${g.provider}</div>
            <div class="game-card-actions">
              <button class="btn btn-primary btn-sm btn-block" data-play-id="${g.id}">Main</button>
            </div>
          </div>
        </div>
      `;
    },
    bindGameCards(scope) {
      scope.querySelectorAll('[data-fav-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const added = App.State.toggleFavorite(btn.dataset.favId);
          btn.classList.toggle('active', added);
          btn.textContent = added ? '♥' : '♡';
          App.UI.toast(added ? 'Ditambahkan ke Favorit!' : 'Dihapus dari Favorit.', 'success');
        });
      });
      scope.querySelectorAll('[data-detail-id]').forEach(el => {
        el.addEventListener('click', () => {
          const g = allGames().find(x => x.id === el.dataset.detailId);
          if (!g) return;
          App.UI.openModal(`${g.icon} ${g.name}`, `
            <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:14px;">
              <div style="width:120px;height:96px;border-radius:10px;background:${g.bg};display:grid;place-items:center;font-size:44px;">${g.icon}</div>
              <div style="flex:1;min-width:200px;">
                <div style="margin-bottom:6px;"><span class="pill pill-green">${g.category}</span> <span class="pill pill-blue">${g.provider}</span></div>
                <p style="font-size:13px;color:var(--text-muted);">${g.desc}</p>
              </div>
            </div>
            <div class="kpi-grid" style="margin-bottom:14px;">
              <div class="kpi-card"><div class="kpi-label">RTP Teoritis</div><div class="kpi-value accent" style="font-size:18px;">${g.rtp}%</div></div>
              <div class="kpi-card"><div class="kpi-label">Kemenangan Maks</div><div class="kpi-value" style="font-size:18px;">${g.maxWin}</div></div>
            </div>
            <button id="mdPlayNowBtn" class="btn btn-primary btn-lg btn-block">Mainkan Sekarang (Koin Virtual)</button>
          `);
          document.getElementById('mdPlayNowBtn').addEventListener('click', () => {
            App.UI.closeModal();
            App.Router.launchGame(g.id);
          });
        });
      });
      scope.querySelectorAll('[data-play-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          App.Router.launchGame(btn.dataset.playId);
        });
      });
    }
  };

  /* ================= RENDER LOBI & KATALOG ================= */
  function renderLobby(container) {
    const games = allGames();
    const originals = games.filter(g => g.provider === 'StakeSim Originals');
    const slots = games.filter(g => g.category === 'Slot');
    const live = games.filter(g => g.category === 'Live Casino');
    const newest = games.filter(g => g.isNew);
    const provCounts = {};
    games.forEach(g => { provCounts[g.provider] = (provCounts[g.provider] || 0) + 1; });

    container.innerHTML = `
      <div class="hero-banner">
        <img class="hero-bg-img" src="assets/hero-banner.jpg" alt="Banner Kasino Virtual" onerror="this.style.display='none'">
        <div class="hero-overlay">
          <div class="hero-tag">🪙 MODE DEMO • 100% KOIN VIRTUAL GRATIS</div>
          <h1 class="hero-title">Mainkan 13 Originals, Slot, Live Casino & Sportsbook Tanpa Risiko!</h1>
          <p class="hero-desc">Mulai dengan 1.000 Koin Virtual gratis, klaim bonus harian, naik level VIP, dan verifikasi setiap hasil dengan Provably Fair SHA-256.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" id="heroPlayCrash">🚀 Main Crash Sekarang</button>
            <button class="btn btn-blue btn-lg" id="heroOpenSports">⚽ Buka Sportsbook</button>
            <button class="btn btn-secondary btn-lg" id="heroClaimDaily">🎁 Bonus Harian</button>
          </div>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">⚡ StakeSim Originals</h2>
        <button class="btn btn-secondary btn-sm" data-cat-jump="Originals">Lihat Semua</button>
      </div>
      <div class="game-row">${originals.map(App.UI.gameCardHTML).join('')}</div>

      <div class="section-header">
        <h2 class="section-title">🎰 Slot Populer & Exactplay</h2>
        <button class="btn btn-secondary btn-sm" data-cat-jump="Slot">Lihat Semua</button>
      </div>
      <div class="game-row">${slots.map(App.UI.gameCardHTML).join('')}</div>

      <div class="section-header">
        <h2 class="section-title">🎥 Live Casino Virtual</h2>
        <button class="btn btn-secondary btn-sm" id="jumpLiveBtn">Buka Lobi Live</button>
      </div>
      <div class="game-row">${live.map(App.UI.gameCardHTML).join('')}</div>

      <div class="section-header">
        <h2 class="section-title">✨ Rilisan Baru</h2>
        <button class="btn btn-secondary btn-sm" data-cat-jump="Semua">Jelajahi Katalog</button>
      </div>
      <div class="game-row">${newest.map(App.UI.gameCardHTML).join('')}</div>

      <div class="section-header">
        <h2 class="section-title">🏢 Provider Game</h2>
      </div>
      <div class="provider-grid">
        ${Object.entries(provCounts).map(([pv, cnt]) => `
          <div class="provider-card" data-pv-card="${pv}">
            <strong>${pv}</strong>
            <span class="pill pill-green">${cnt} Game</span>
          </div>
        `).join('')}
      </div>
    `;

    App.UI.bindGameCards(container);
    container.querySelector('#heroPlayCrash').addEventListener('click', () => App.Router.launchGame('crash'));
    container.querySelector('#heroOpenSports').addEventListener('click', () => App.Router.go('sportsbook'));
    container.querySelector('#heroClaimDaily').addEventListener('click', () => {
      const r = App.State.claimDailyBonus();
      App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
    });
    container.querySelector('#jumpLiveBtn').addEventListener('click', () => App.Router.go('livecasino'));
    container.querySelectorAll('[data-cat-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        filterState.category = btn.dataset.catJump;
        filterState.provider = 'Semua';
        App.Router.go('catalog');
      });
    });
    container.querySelectorAll('[data-pv-card]').forEach(el => {
      el.addEventListener('click', () => {
        filterState.provider = el.dataset.pvCard;
        filterState.category = 'Semua';
        App.Router.go('catalog');
      });
    });
  }

  function renderCatalog(container) {
    const games = allGames();
    const providers = ['Semua', ...new Set(games.map(g => g.provider))];
    const categories = ['Semua', 'Originals', 'Slot', 'Live Casino', 'Meja', 'Game Shows', 'Favorit'];
    const favs = App.State.getUser().favorites || [];

    let list = games.filter(g => {
      if (filterState.category === 'Favorit' && !favs.includes(g.id)) return false;
      else if (filterState.category !== 'Semua' && filterState.category !== 'Favorit' && g.category !== filterState.category) return false;
      if (filterState.provider !== 'Semua' && g.provider !== filterState.provider) return false;
      if (filterState.search && !g.name.toLowerCase().includes(filterState.search.toLowerCase())) return false;
      return true;
    });

    if (filterState.sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (filterState.sort === 'rtp') list.sort((a, b) => b.rtp - a.rtp);
    else list.sort((a, b) => b.pop - a.pop);

    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">🎮 Katalog Game (${list.length})</h2>
        <button class="btn btn-secondary btn-sm" id="catBackLobby">← Kembali ke Lobi</button>
      </div>
      <div class="filter-bar">
        <input id="catSearch" placeholder="Cari nama game..." value="${filterState.search}" style="flex:1;min-width:160px;">
        <select id="catCategory">${categories.map(c => `<option value="${c}" ${filterState.category === c ? 'selected' : ''}>Kategori: ${c}</option>`).join('')}</select>
        <select id="catProvider">${providers.map(p => `<option value="${p}" ${filterState.provider === p ? 'selected' : ''}>Provider: ${p}</option>`).join('')}</select>
        <select id="catSort">
          <option value="populer" ${filterState.sort === 'populer' ? 'selected' : ''}>Urut: Populer</option>
          <option value="az" ${filterState.sort === 'az' ? 'selected' : ''}>Urut: A - Z</option>
          <option value="rtp" ${filterState.sort === 'rtp' ? 'selected' : ''}>Urut: RTP Tertinggi</option>
        </select>
      </div>
      ${list.length === 0
        ? '<div class="panel"><p style="color:var(--text-muted);">Tidak ada game yang cocok dengan filter ini.</p></div>'
        : `<div class="game-grid">${list.map(App.UI.gameCardHTML).join('')}</div>`}
    `;

    App.UI.bindGameCards(container);
    container.querySelector('#catBackLobby').addEventListener('click', () => App.Router.go('lobby'));
    container.querySelector('#catSearch').addEventListener('input', (e) => { filterState.search = e.target.value; renderCatalog(container); });
    container.querySelector('#catCategory').addEventListener('change', (e) => { filterState.category = e.target.value; renderCatalog(container); });
    container.querySelector('#catProvider').addEventListener('change', (e) => { filterState.provider = e.target.value; renderCatalog(container); });
    container.querySelector('#catSort').addEventListener('change', (e) => { filterState.sort = e.target.value; renderCatalog(container); });
  }

  /* ================= ROUTER UTAMA ================= */
  function cleanupAllGames() {
    Object.values(App.Games || {}).forEach(g => { if (g && typeof g.cleanup === 'function') g.cleanup(); });
  }

  App.Router = {
    go(route, param = null) {
      cleanupAllGames();
      currentRoute = route;
      const main = document.getElementById('mainContent');
      document.querySelectorAll('.nav-item, .top-nav button').forEach(el => {
        el.classList.toggle('active', el.dataset.route === route);
      });

      if (route === 'lobby') renderLobby(main);
      else if (route === 'catalog') renderCatalog(main);
      else if (route === 'sportsbook') App.Games.sportsbook.render(main);
      else if (route === 'livecasino') App.Games.livecasino.render(main, param);
      else if (route === 'wallet') App.Pages.renderWallet(main);
      else if (route === 'promos') App.Pages.renderPromos(main);
      else if (route === 'vip') App.Pages.renderVip(main);
      else if (route === 'account') App.Pages.renderAccount(main, param || 'profile');
      else if (route === 'history') App.Pages.renderAccount(main, 'history');
      else if (route === 'fair') App.Pages.renderFair(main);
      else if (route === 'forum') App.Pages.renderForumHelp(main, 'forum');
      else if (route === 'help') App.Pages.renderForumHelp(main, 'help');
      else if (route === 'admin') App.Admin.render(main);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    launchGame(gameId) {
      cleanupAllGames();
      const g = allGames().find(x => x.id === gameId);
      if (!g) return;

      // Game eksternal (Exactplay / Custom Provider) dibuka di Modal Iframe dengan label DEMO
      if (g.externalUrl) {
        App.UI.openModal(`${g.name} — ${g.provider} [DEMO]`, `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <span class="pill pill-gold">MODE DEMO • KOIN VIRTUAL</span>
            <button id="extFallbackPlay" class="btn btn-primary btn-sm">Mainkan Versi Slot Virtual Lokal</button>
          </div>
          <div style="width:100%;height:460px;background:#0b1822;border:1px solid var(--border);border-radius:10px;overflow:hidden;">
            <iframe src="${g.externalUrl}" style="width:100%;height:100%;border:0;" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>
          </div>
          <p style="font-size:12px;color:var(--text-muted);margin-top:8px;">Jika game eksternal diblokir oleh kebijakan server pihak ketiga, klik tombol <strong>Mainkan Versi Slot Virtual Lokal</strong> di atas.</p>
        `, true);
        document.getElementById('extFallbackPlay').addEventListener('click', () => {
          App.UI.closeModal();
          this.launchGame('slot_mega');
        });
        return;
      }

      const main = document.getElementById('mainContent');
      currentRoute = 'game_' + gameId;
      main.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <button id="gmBackBtn" class="btn btn-secondary btn-sm">← Kembali ke Lobi</button>
          <div style="display:flex;gap:8px;align-items:center;">
            <span class="pill pill-green">RTP ${g.rtp}%</span>
            <button id="gmFairBtn" class="btn btn-secondary btn-sm">🛡️ Provably Fair</button>
          </div>
        </div>
        <div id="gmMount"></div>
      `;
      main.querySelector('#gmBackBtn').addEventListener('click', () => this.go('lobby'));
      main.querySelector('#gmFairBtn').addEventListener('click', () => this.go('fair'));
      const mount = main.querySelector('#gmMount');

      if (g.liveTable) { App.Games.livecasino.render(mount, g.liveTable); return; }
      if (g.reels) { App.Games.slots.render(mount, { reels: g.reels, title: `${g.icon} ${g.name}`, gameId: g.id }); return; }
      const target = g.gameTarget || g.id;
      if (App.Games[target]) App.Games[target].render(mount);
      else App.Games.slots.render(mount, { reels: 3, title: g.name });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /* ================= SIDEBAR MOBILE & AUTH MODAL ================= */
  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  function openAuthModal() {
    const u = App.State.getUser();
    const users = App.State.getUsers();
    App.UI.openModal('Masuk / Daftar Akun Koin Virtual', `
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">
        Buat akun lokal baru (langsung dapat 1.000 Koin Virtual) atau pindah ke akun yang sudah ada.
      </p>
      <div class="form-group" style="margin-bottom:10px;">
        <label class="form-label"><span>Nama Pemain</span></label>
        <input id="authName" class="input-field" placeholder="Contoh: SultanKoin" value="">
      </div>
      <div class="form-group" style="margin-bottom:12px;">
        <label class="form-label"><span>Avatar</span></label>
        <select id="authAvatar" class="input-field">
          ${['🦊','🐯','🐉','🦅','💎','🤖','👾','🦁'].map(av => `<option value="${av}">${av} Avatar</option>`).join('')}
        </select>
      </div>
      <button id="authSubmitBtn" class="btn btn-primary btn-block">Masuk / Buat Akun</button>
      <div style="margin-top:16px;font-size:12px;color:var(--text-muted);margin-bottom:6px;">Akun Tersimpan (Klik untuk Ganti):</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${users.map(pl => `<button class="btn ${pl.id === u.id ? 'btn-primary' : 'btn-secondary'} btn-sm" data-sw-user="${pl.username}">${pl.avatar} ${pl.username}</button>`).join('')}
      </div>
    `);
    document.getElementById('authSubmitBtn').addEventListener('click', () => {
      const r = App.State.switchOrCreateUser(document.getElementById('authName').value, document.getElementById('authAvatar').value);
      App.UI.toast(r.msg, r.ok ? 'success' : 'error');
      if (r.ok) { App.UI.closeModal(); App.Router.go(currentRoute === 'lobby' ? 'lobby' : 'wallet'); }
    });
    document.querySelectorAll('[data-sw-user]').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = App.State.switchOrCreateUser(btn.dataset.swUser);
        App.UI.toast(r.msg, 'success');
        App.UI.closeModal();
        App.Router.go('lobby');
      });
    });
  }

  /* ================= INISIALISASI APLIKASI ================= */
  window.addEventListener('DOMContentLoaded', () => {
    App.State.init();
    document.body.classList.toggle('no-anim', !App.State.getSettings().animations);

    // Header & Sidebar events
    document.getElementById('hamburgerBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarBackdrop').classList.toggle('open');
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);
    document.getElementById('brandLogo').addEventListener('click', () => App.Router.go('lobby'));

    document.getElementById('hdrBalanceBtn').addEventListener('click', () => App.Router.go('wallet'));
    document.getElementById('hdrPlusBtn').addEventListener('click', () => {
      const r = App.State.freeRefill();
      App.UI.toast(r.msg, r.ok ? 'success' : 'warn');
      if (!r.ok) App.Router.go('wallet');
    });
    document.getElementById('hdrWalletBtn').addEventListener('click', () => App.Router.go('wallet'));
    document.getElementById('hdrAuthBtn').addEventListener('click', openAuthModal);
    document.getElementById('hdrChatBtn').addEventListener('click', () => App.Chat.toggle());
    document.getElementById('hdrSoundBtn').addEventListener('click', () => {
      const cur = App.State.getSettings().sound;
      App.State.setSettings({ sound: !cur });
      document.getElementById('hdrSoundBtn').textContent = !cur ? '🔊' : '🔇';
    });
    document.getElementById('hdrNotifBtn').addEventListener('click', () => {
      const notes = App.State.getData().notifications;
      App.State.markNotificationsRead();
      App.UI.openModal('🔔 Notifikasi', notes.length === 0 ? '<p>Belum ada notifikasi.</p>' :
        notes.map(n => `<div class="kpi-card" style="margin-bottom:8px;"><div>${n.text}</div><div style="font-size:11px;color:var(--text-dim);margin-top:4px;">${new Date(n.time).toLocaleString('id-ID')}</div></div>`).join('')
      );
    });

    // Global Search
    document.getElementById('hdrSearchInput').addEventListener('input', (e) => {
      filterState.search = e.target.value;
      filterState.category = 'Semua';
      filterState.provider = 'Semua';
      App.Router.go('catalog');
    });

    // Navigation buttons
    document.querySelectorAll('[data-route]').forEach(btn => {
      btn.addEventListener('click', () => {
        const route = btn.dataset.route;
        const cat = btn.dataset.cat;
        if (cat) {
          filterState.category = cat;
          filterState.provider = 'Semua';
          filterState.search = '';
        }
        App.Router.go(route);
        closeMobileSidebar();
      });
    });

    // Modal close
    document.getElementById('appModalClose').addEventListener('click', App.UI.closeModal);
    document.getElementById('appModal').addEventListener('click', (e) => {
      if (e.target.id === 'appModal') App.UI.closeModal();
    });

    // Pengingat waktu bermain
    let elapsedMin = 0;
    setInterval(() => {
      elapsedMin++;
      const limit = App.State.getUser().timeReminderMin || 30;
      if (elapsedMin > 0 && elapsedMin % limit === 0) {
        App.UI.toast(`⏰ Pengingat: Kamu sudah bermain selama ${elapsedMin} menit. Istirahat sejenak ya!`, 'warn');
      }
    }, 60000);

    App.Chat.init();
    App.UI.syncHeader();
    App.UI.renderSidebarProviders();
    App.Router.go('lobby');
    App.Catalog.loadExternalProviders();
  });
})(window.StakeDemo);
