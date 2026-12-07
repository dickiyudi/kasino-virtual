/* ==========================================================================
   core/state.js — Dompet Koin Virtual, Akun, VIP, Vault, Tantangan & Admin
   Semua data tersimpan aman di localStorage (dengan fallback memori).
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};

(function (App) {
  const STORAGE_KEY = 'stakesim_virtual_demo_v1';

  const VIP_LEVELS = [
    { name: 'Bronze',   minWager: 0,      rakeback: 0.01, reload: 50,   monthly: 200,  color: '#cd7f32' },
    { name: 'Silver',   minWager: 2500,   rakeback: 0.02, reload: 150,  monthly: 600,  color: '#c0c0c0' },
    { name: 'Gold',     minWager: 10000,  rakeback: 0.03, reload: 350,  monthly: 1500, color: '#ffd700' },
    { name: 'Platinum', minWager: 35000,  rakeback: 0.05, reload: 800,  monthly: 4000, color: '#74b9ff' },
    { name: 'Diamond',  minWager: 100000, rakeback: 0.08, reload: 2000, monthly: 10000, color: '#00e701' }
  ];

  const DEFAULT_CHALLENGES = [
    { id: 'ch_crash_5', title: 'Pilot Crash', desc: 'Mainkan 5 ronde Crash', game: 'crash', target: 5, reward: 250 },
    { id: 'ch_mines_5', title: 'Penjinak Bom', desc: 'Mainkan 5 ronde Mines', game: 'mines', target: 5, reward: 250 },
    { id: 'ch_dice_10', title: 'Raja Dadu', desc: 'Lempar Dice 10 kali', game: 'dice', target: 10, reward: 300 },
    { id: 'ch_slot_8', title: 'Pemutar Gulungan', desc: 'Putar Slot 8 kali', game: 'slots', target: 8, reward: 350 },
    { id: 'ch_sport_2', title: 'Analis Olahraga', desc: 'Pasang 2 taruhan Sportsbook', game: 'sportsbook', target: 2, reward: 400 }
  ];

  function createPlayer(username, avatar = '🦊') {
    const now = new Date().toISOString();
    return {
      id: 'usr_' + Math.random().toString(36).slice(2, 9),
      username,
      avatar,
      joinedAt: now,
      balance: 1000,
      vault: 0,
      totalWagered: 0,
      totalWon: 0,
      rakebackPool: 0,
      lastDailyBonus: null,
      lastReload: null,
      lastMonthly: null,
      dailyWagerDate: now.slice(0, 10),
      dailyWagered: 0,
      dailyLimit: 50000,
      timeReminderMin: 30,
      favorites: ['crash', 'mines', 'plinko', 'dice'],
      gameCounts: {},
      challengeProgress: {},
      claimedChallenges: [],
      muted: false,
      fair: {
        serverSeed: App.Fair ? App.Fair.randomHex(32) : 'demo_server_seed_init_12345',
        clientSeed: 'pemain_' + Math.random().toString(36).slice(2, 8),
        nonce: 0
      },
      transactions: [
        { id: 'tx_init', type: 'Bonus Awal', amount: 1000, detail: 'Saldo koin virtual selamat datang', time: now }
      ],
      bets: []
    };
  }

  function defaultData() {
    const mainPlayer = createPlayer('PemainDemo', '🦊');
    const bot1 = createPlayer('RakaJaya', '🐯'); bot1.totalWagered = 14800; bot1.totalWon = 15200; bot1.balance = 3240;
    const bot2 = createPlayer('SintaPro', '🐉'); bot2.totalWagered = 9200; bot2.totalWon = 8700; bot2.balance = 1950;
    const bot3 = createPlayer('BudiSpin', '🦅'); bot3.totalWagered = 4600; bot3.totalWon = 4900; bot3.balance = 2480;
    const bot4 = createPlayer('NadiaVIP', '💎'); bot4.totalWagered = 28500; bot4.totalWon = 29100; bot4.balance = 5120;

    return {
      activeUserId: mainPlayer.id,
      users: [mainPlayer, bot1, bot2, bot3, bot4],
      settings: { sound: true, animations: true, language: 'id' },
      adminCode: null,
      bonuses: {
        dailyBonus: 500,
        freeRefill: 1000,
        refillThreshold: 100,
        racePrizePool: 25000
      },
      providers: [
        {
          id: 'exactplay',
          name: 'Exactplay',
          baseUrl: 'https://gameserver.exactplay.com/api/v1/games',
          apiKey: '',
          launcherPattern: 'https://gameserver.exactplay.com/demo/{id}'
        }
      ],
      chat: [
        { id: 'm1', user: 'Sistem', vip: 'MOD', text: 'Selamat datang di ruang chat Koin Virtual! Ketik /tip @nama jumlah untuk kirim koin.', time: new Date().toISOString(), rain: false },
        { id: 'm2', user: 'RakaJaya', vip: 'Gold', text: 'Baru tembus 8.5x di Crash! Seru banget mode koin virtual ini.', time: new Date().toISOString(), rain: false },
        { id: 'm3', user: 'NadiaVIP', vip: 'Platinum', text: 'Jangan lupa klaim bonus harian & cek tantangan hari ini ya!', time: new Date().toISOString(), rain: false }
      ],
      sportsBets: [],
      notifications: [
        { id: 'n1', text: 'Selamat datang! Kamu mendapat 1.000 Koin Virtual gratis.', time: new Date().toISOString(), read: false }
      ]
    };
  }

  let data = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        data = JSON.parse(raw);
        if (!data || !Array.isArray(data.users) || data.users.length === 0) data = defaultData();
      } else {
        data = defaultData();
      }
    } catch (e) {
      data = defaultData();
    }
    save();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
    if (App.UI && App.UI.syncHeader) App.UI.syncHeader();
  }

  function getUser() {
    let u = data.users.find(x => x.id === data.activeUserId);
    if (!u) { u = data.users[0]; data.activeUserId = u.id; }
    const today = new Date().toISOString().slice(0, 10);
    if (u.dailyWagerDate !== today) {
      u.dailyWagerDate = today;
      u.dailyWagered = 0;
    }
    return u;
  }

  function getVipInfo(wagered) {
    let current = VIP_LEVELS[0];
    let next = VIP_LEVELS[1];
    for (let i = 0; i < VIP_LEVELS.length; i++) {
      if (wagered >= VIP_LEVELS[i].minWager) {
        current = VIP_LEVELS[i];
        next = VIP_LEVELS[i + 1] || null;
      }
    }
    const progress = next
      ? Math.min(100, ((wagered - current.minWager) / (next.minWager - current.minWager)) * 100)
      : 100;
    return { current, next, progress };
  }

  App.State = {
    VIP_LEVELS,
    DEFAULT_CHALLENGES,
    init: load,
    save,
    getData: () => data,
    getUser,
    getUsers: () => data.users,
    getSettings: () => data.settings,
    getBonuses: () => data.bonuses,
    getVipInfo: (u) => getVipInfo((u || getUser()).totalWagered),
    getFairData: () => getUser().fair,
    incrementNonce() {
      getUser().fair.nonce += 1;
      save();
    },
    rotateSeeds(newClientSeed) {
      const u = getUser();
      const oldServer = u.fair.serverSeed;
      u.fair.serverSeed = App.Fair.randomHex(32);
      if (newClientSeed && newClientSeed.trim()) u.fair.clientSeed = newClientSeed.trim();
      u.fair.nonce = 0;
      save();
      return oldServer;
    },
    setSettings(partial) {
      Object.assign(data.settings, partial);
      document.body.classList.toggle('no-anim', !data.settings.animations);
      save();
    },
    switchOrCreateUser(username, avatar) {
      const clean = (username || '').trim();
      if (!clean) return { ok: false, msg: 'Nama pemain tidak boleh kosong.' };
      let existing = data.users.find(u => u.username.toLowerCase() === clean.toLowerCase());
      if (existing) {
        data.activeUserId = existing.id;
        save();
        return { ok: true, msg: `Berhasil masuk sebagai ${existing.username}.` };
      }
      const nu = createPlayer(clean, avatar || '🦊');
      data.users.unshift(nu);
      data.activeUserId = nu.id;
      save();
      return { ok: true, msg: `Akun ${nu.username} dibuat dengan 1.000 koin virtual!` };
    },
    updateProfile(username, avatar, dailyLimit, timeReminderMin) {
      const u = getUser();
      if (username && username.trim()) u.username = username.trim();
      if (avatar) u.avatar = avatar;
      if (dailyLimit >= 100) u.dailyLimit = Number(dailyLimit);
      if (timeReminderMin >= 5) u.timeReminderMin = Number(timeReminderMin);
      save();
    },
    addNotification(text) {
      data.notifications.unshift({ id: 'n_' + Date.now(), text, time: new Date().toISOString(), read: false });
      if (data.notifications.length > 30) data.notifications.pop();
      save();
    },
    markNotificationsRead() {
      data.notifications.forEach(n => { n.read = true; });
      save();
    },
    /* Mulai taruhan (memotong saldo) */
    placeBet(amount, gameId, gameName) {
      const u = getUser();
      const bet = Number(amount);
      if (!Number.isFinite(bet) || bet <= 0) return { ok: false, msg: 'Masukkan jumlah taruhan yang valid.' };
      if (bet > u.balance) return { ok: false, msg: 'Saldo koin tidak cukup. Gunakan Isi Ulang Gratis jika di bawah 100.' };
      if (u.dailyWagered + bet > u.dailyLimit) {
        return { ok: false, msg: `Melewati batas taruhan harian (${u.dailyLimit.toLocaleString('id-ID')} koin). Ubah di Pengaturan.` };
      }
      u.balance = Number((u.balance - bet).toFixed(2));
      u.totalWagered = Number((u.totalWagered + bet).toFixed(2));
      u.dailyWagered = Number((u.dailyWagered + bet).toFixed(2));
      const vip = getVipInfo(u.totalWagered).current;
      u.rakebackPool = Number((u.rakebackPool + bet * vip.rakeback).toFixed(2));
      u.gameCounts[gameId] = (u.gameCounts[gameId] || 0) + 1;
      u.challengeProgress[gameId] = (u.challengeProgress[gameId] || 0) + 1;
      u.transactions.unshift({
        id: 'tx_' + Date.now() + Math.random().toString(36).slice(2, 5),
        type: 'Taruhan',
        amount: -bet,
        detail: gameName || gameId,
        time: new Date().toISOString()
      });
      if (u.transactions.length > 150) u.transactions.pop();
      save();
      return { ok: true, bet };
    },
    /* Selesaikan ronde game (mencatat riwayat & payout) */
    settleBet(gameId, gameName, bet, payout, multiplier, meta = '') {
      const u = getUser();
      const winAmt = Number((payout || 0).toFixed(2));
      if (winAmt > 0) {
        u.balance = Number((u.balance + winAmt).toFixed(2));
        u.totalWon = Number((u.totalWon + winAmt).toFixed(2));
        u.transactions.unshift({
          id: 'tx_' + Date.now() + Math.random().toString(36).slice(2, 5),
          type: 'Kemenangan',
          amount: winAmt,
          detail: `${gameName} (${Number(multiplier).toFixed(2)}x)`,
          time: new Date().toISOString()
        });
        if (multiplier >= 5 || winAmt >= bet * 5) App.Sound.bigWin();
        else App.Sound.win();
      } else {
        App.Sound.lose();
      }
      u.bets.unshift({
        id: 'bet_' + Date.now() + Math.random().toString(36).slice(2, 5),
        gameId,
        gameName,
        bet,
        multiplier: Number((multiplier || 0).toFixed(2)),
        payout: winAmt,
        profit: Number((winAmt - bet).toFixed(2)),
        meta,
        time: new Date().toISOString()
      });
      if (u.bets.length > 200) u.bets.pop();

      /* Random Drops (peluang 4% tiap ronde) */
      if (Math.random() < 0.04) {
        const dropAmt = [50, 100, 150, 250][Math.floor(Math.random() * 4)];
        u.balance = Number((u.balance + dropAmt).toFixed(2));
        u.transactions.unshift({
          id: 'tx_drop_' + Date.now(),
          type: 'Bonus Drop',
          amount: dropAmt,
          detail: 'Hadiah acak saat bermain!',
          time: new Date().toISOString()
        });
        this.addNotification(`🎁 DROP ACAK! Kamu mendapat +${dropAmt} Koin Virtual!`);
        if (App.UI && App.UI.toast) App.UI.toast(`🎁 DROP ACAK! +${dropAmt} Koin Virtual!`, 'success');
      }
      save();
    },
    freeRefill() {
      const u = getUser();
      if (u.balance >= data.bonuses.refillThreshold) {
        return { ok: false, msg: `Isi ulang gratis tersedia bila saldo di bawah ${data.bonuses.refillThreshold} koin.` };
      }
      const amt = data.bonuses.freeRefill;
      u.balance = Number((u.balance + amt).toFixed(2));
      u.transactions.unshift({
        id: 'tx_refill_' + Date.now(),
        type: 'Isi Ulang Gratis',
        amount: amt,
        detail: 'Isi ulang koin virtual gratis',
        time: new Date().toISOString()
      });
      save();
      App.Sound.win();
      return { ok: true, msg: `+${amt.toLocaleString('id-ID')} Koin Virtual ditambahkan!` };
    },
    claimDailyBonus() {
      const u = getUser();
      const today = new Date().toISOString().slice(0, 10);
      if (u.lastDailyBonus === today) return { ok: false, msg: 'Bonus harian sudah diklaim hari ini. Kembali lagi besok!' };
      const amt = data.bonuses.dailyBonus;
      u.lastDailyBonus = today;
      u.balance = Number((u.balance + amt).toFixed(2));
      u.transactions.unshift({
        id: 'tx_daily_' + Date.now(),
        type: 'Bonus Harian',
        amount: amt,
        detail: 'Klaim bonus harian',
        time: new Date().toISOString()
      });
      save();
      App.Sound.win();
      return { ok: true, msg: `Bonus harian +${amt.toLocaleString('id-ID')} koin berhasil diklaim!` };
    },
    claimVipPerk(kind) {
      const u = getUser();
      const vip = getVipInfo(u.totalWagered).current;
      const today = new Date().toISOString().slice(0, 10);
      const month = today.slice(0, 7);
      if (kind === 'rakeback') {
        if (u.rakebackPool < 1) return { ok: false, msg: 'Belum ada rakeback yang bisa diklaim.' };
        const amt = Number(u.rakebackPool.toFixed(2));
        u.rakebackPool = 0;
        u.balance = Number((u.balance + amt).toFixed(2));
        u.transactions.unshift({ id: 'tx_rb_' + Date.now(), type: 'VIP Rakeback', amount: amt, detail: `Level ${vip.name}`, time: new Date().toISOString() });
        save();
        App.Sound.win();
        return { ok: true, msg: `Rakeback +${amt.toLocaleString('id-ID')} koin diklaim!` };
      }
      if (kind === 'reload') {
        if (u.lastReload === today) return { ok: false, msg: 'Reload harian sudah diklaim hari ini.' };
        u.lastReload = today;
        u.balance = Number((u.balance + vip.reload).toFixed(2));
        u.transactions.unshift({ id: 'tx_rl_' + Date.now(), type: 'VIP Reload Harian', amount: vip.reload, detail: `Level ${vip.name}`, time: new Date().toISOString() });
        save();
        App.Sound.win();
        return { ok: true, msg: `Reload VIP +${vip.reload.toLocaleString('id-ID')} koin diklaim!` };
      }
      if (kind === 'monthly') {
        if (u.lastMonthly === month) return { ok: false, msg: 'Bonus bulanan sudah diklaim bulan ini.' };
        u.lastMonthly = month;
        u.balance = Number((u.balance + vip.monthly).toFixed(2));
        u.transactions.unshift({ id: 'tx_mo_' + Date.now(), type: 'VIP Bonus Bulanan', amount: vip.monthly, detail: `Level ${vip.name}`, time: new Date().toISOString() });
        save();
        App.Sound.bigWin();
        return { ok: true, msg: `Bonus Bulanan VIP +${vip.monthly.toLocaleString('id-ID')} koin diklaim!` };
      }
      return { ok: false, msg: 'Jenis bonus tidak dikenali.' };
    },
    claimChallenge(chId) {
      const u = getUser();
      const ch = DEFAULT_CHALLENGES.find(c => c.id === chId);
      if (!ch) return { ok: false, msg: 'Tantangan tidak ditemukan.' };
      if (u.claimedChallenges.includes(chId)) return { ok: false, msg: 'Sudah diklaim.' };
      if ((u.challengeProgress[ch.game] || 0) < ch.target) return { ok: false, msg: 'Tantangan belum selesai.' };
      u.claimedChallenges.push(chId);
      u.balance = Number((u.balance + ch.reward).toFixed(2));
      u.transactions.unshift({ id: 'tx_ch_' + Date.now(), type: 'Bonus Tantangan', amount: ch.reward, detail: ch.title, time: new Date().toISOString() });
      save();
      App.Sound.win();
      return { ok: true, msg: `Tantangan selesai! +${ch.reward} koin diklaim.` };
    },
    vaultTransfer(dir, amount) {
      const u = getUser();
      const amt = Number(amount);
      if (!Number.isFinite(amt) || amt <= 0) return { ok: false, msg: 'Jumlah tidak valid.' };
      if (dir === 'deposit') {
        if (amt > u.balance) return { ok: false, msg: 'Saldo dompet tidak cukup.' };
        u.balance = Number((u.balance - amt).toFixed(2));
        u.vault = Number((u.vault + amt).toFixed(2));
        u.transactions.unshift({ id: 'tx_vd_' + Date.now(), type: 'Simpan Brankas', amount: -amt, detail: 'Masuk ke Vault', time: new Date().toISOString() });
      } else {
        if (amt > u.vault) return { ok: false, msg: 'Saldo brankas tidak cukup.' };
        u.vault = Number((u.vault - amt).toFixed(2));
        u.balance = Number((u.balance + amt).toFixed(2));
        u.transactions.unshift({ id: 'tx_vw_' + Date.now(), type: 'Ambil Brankas', amount: amt, detail: 'Keluar dari Vault', time: new Date().toISOString() });
      }
      save();
      return { ok: true, msg: 'Transfer brankas berhasil!' };
    },
    toggleFavorite(gameId) {
      const u = getUser();
      const idx = u.favorites.indexOf(gameId);
      if (idx >= 0) u.favorites.splice(idx, 1);
      else u.favorites.push(gameId);
      save();
      return idx < 0;
    },
    tipPlayer(targetName, amount) {
      const u = getUser();
      const amt = Number(amount);
      if (!Number.isFinite(amt) || amt <= 0) return { ok: false, msg: 'Jumlah tip tidak valid.' };
      if (amt > u.balance) return { ok: false, msg: 'Saldo tidak cukup untuk mengirim tip.' };
      const target = data.users.find(x => x.username.toLowerCase() === targetName.toLowerCase());
      if (!target) return { ok: false, msg: `Pemain @${targetName} tidak ditemukan.` };
      if (target.id === u.id) return { ok: false, msg: 'Tidak bisa mengirim tip ke diri sendiri.' };
      u.balance = Number((u.balance - amt).toFixed(2));
      target.balance = Number((target.balance + amt).toFixed(2));
      u.transactions.unshift({ id: 'tx_tip_' + Date.now(), type: 'Tip Keluar', amount: -amt, detail: `Ke @${target.username}`, time: new Date().toISOString() });
      target.transactions.unshift({ id: 'tx_tipin_' + Date.now(), type: 'Tip Masuk', amount: amt, detail: `Dari @${u.username}`, time: new Date().toISOString() });
      save();
      return { ok: true, msg: `Berhasil kirim tip ${amt} koin ke @${target.username}!` };
    },
    triggerRain(totalCoins = 200) {
      const recipients = data.users.filter(u => !u.muted);
      const each = Number((totalCoins / Math.max(1, recipients.length)).toFixed(2));
      recipients.forEach(u => {
        u.balance = Number((u.balance + each).toFixed(2));
        u.transactions.unshift({ id: 'tx_rain_' + Date.now() + u.id, type: 'Chat Rain', amount: each, detail: 'Koin gratis di ruang chat', time: new Date().toISOString() });
      });
      data.chat.push({
        id: 'm_rain_' + Date.now(),
        user: 'Sistem Rain 🌧️',
        vip: 'RAIN',
        text: `Hujan koin! ${totalCoins} Koin dibagikan merata (+${each} koin per pemain aktif)!`,
        time: new Date().toISOString(),
        rain: true
      });
      save();
      App.Sound.win();
      return each;
    }
  };
})(window.StakeDemo);
