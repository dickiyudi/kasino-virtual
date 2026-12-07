/* ==========================================================================
   core/fair.js — Sistem Provably Fair (SHA-256 Pure JS + Verifikasi)
   ========================================================================== */
window.StakeDemo = window.StakeDemo || {};

(function (App) {
  /* Implementasi SHA-256 murni agar berjalan stabil di semua browser termasuk file:// */
  function sha256(ascii) {
    function rightRotate(v, amt) { return (v >>> amt) | (v << (32 - amt)); }
    const maxWord = Math.pow(2, 32);
    const words = [];
    const asciiBitLength = ascii.length * 8;
    let hash = sha256.h = sha256.h || [];
    let k = sha256.k = sha256.k || [];
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    const h = hash.slice(0, 8);
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = h.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = h[0], e = h[4];
        const temp1 = h[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & h[5]) ^ ((~e) & h[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h.unshift((temp1 + temp2) | 0);
        h[4] = (h[4] + temp1) | 0;
        h.pop();
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
    }
    let result = '';
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (h[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function randomHex(len = 32) {
    const chars = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * 16)];
    return s;
  }

  App.Fair = {
    sha256,
    randomHex,
    /* Menghasilkan float deterministik [0, 1) dari serverSeed, clientSeed, nonce, dan cursor */
    floatFrom(serverSeed, clientSeed, nonce, cursor = 0) {
      const digest = sha256(`${serverSeed}:${clientSeed}:${nonce}:${cursor}`);
      const intVal = parseInt(digest.slice(0, 8), 16);
      return intVal / 0x100000000;
    },
    /* Mengambil float baru sambil menaikkan nonce pemain */
    nextFloat(cursor = 0) {
      const fair = App.State.getFairData();
      const val = this.floatFrom(fair.serverSeed, fair.clientSeed, fair.nonce, cursor);
      App.State.incrementNonce();
      return { value: val, serverHash: sha256(fair.serverSeed), clientSeed: fair.clientSeed, nonce: fair.nonce };
    },
    /* Menghasilkan daftar float untuk satu ronde (misal Mines/Keno/Deck) */
    nextFloats(count) {
      const fair = App.State.getFairData();
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push(this.floatFrom(fair.serverSeed, fair.clientSeed, fair.nonce, i));
      }
      App.State.incrementNonce();
      return { values: arr, serverHash: sha256(fair.serverSeed), clientSeed: fair.clientSeed, nonce: fair.nonce };
    },
    /* Verifikasi hasil untuk berbagai game */
    verify(game, serverSeed, clientSeed, nonce) {
      const f = this.floatFrom(serverSeed, clientSeed, nonce, 0);
      const hash = sha256(serverSeed);
      const dice = Number((f * 100).toFixed(2));
      const crash = Math.max(1.0, Number((0.99 / Math.max(0.0001, 1 - f)).toFixed(2)));
      const limbo = Math.max(1.0, Number((0.99 / Math.max(0.0001, f)).toFixed(2)));
      const roulette = Math.floor(f * 37);
      return {
        serverHash: hash,
        float: Number(f.toFixed(6)),
        dice,
        crash: Math.min(crash, 1000),
        limbo: Math.min(limbo, 1000),
        roulette,
        game
      };
    }
  };
})(window.StakeDemo);
