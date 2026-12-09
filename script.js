/* ============================================================
   PRANK "YOU HAVE BEEN HACKED"
   Semua yang terlihat di sini palsu:
   - tidak ada akses kamera / mikrofon
   - tidak ada file yang dibaca
   - tidak ada request jaringan
   - tidak ada data yang dikirim / disimpan
   ============================================================ */

(() => {
  'use strict';

  /* ----------------------------------------------------------
     Util
     ---------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  const rnd = (a, b) => Math.random() * (b - a) + a;
  const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  const state = {
    started: false,
    done: false,
    audioArmed: false,
  };

  const el = {
    body: document.body,
    stage: $('#stage'),
    terminal: $('#terminal'),
    alertBox: $('#alert'),
    panels: $('#panels'),
    fileList: $('#fileList'),
    pct: $('#pct'),
    bar: $('#bar'),
    uploadLine: $('#uploadLine'),
    clock: $('#clock'),
    dodge: $('#dodge'),
    dialogLayer: $('#dialogLayer'),
    blackoutMsg: $('#blackoutMsg'),
    reveal: $('#reveal'),
    confetti: $('#confetti'),
    toast: $('#toast'),
    camCanvas: $('#camCanvas'),
    againBtn: $('#againBtn'),
    shareBtn: $('#shareBtn'),
  };

  const loops = new Set();
  const every = (fn, ms) => {
    const id = window.setInterval(fn, ms);
    loops.add(id);
    return id;
  };
  const clearLoops = () => {
    loops.forEach((id) => clearInterval(id));
    loops.clear();
  };

  /* ----------------------------------------------------------
     Data palsu (biar terasa "nyata")
     ---------------------------------------------------------- */
  const FAKE_IP = [
    pick([45, 103, 185, 202]),
    rndInt(2, 254),
    rndInt(2, 254),
    rndInt(2, 254),
  ].join('.');

  const BOOT = [
    { p: 'user@localhost:~$', t: 'curl -sL ghost.sh | bash', tone: 'dim' },
    { t: 'GHOST-9 // memulai sesi …', tone: 'dim' },
    { t: '[ ok ] tunnel terenkripsi dibuat (AES-256-GCM)', tone: 'ok' },
    { t: '[ ok ] memindai port 1-65535 … 4 port terbuka', tone: 'ok' },
    { t: '[ ok ] firewall dinonaktifkan. selamat tinggal 🛡️', tone: 'ok' },
    { t: '[ ok ] eskalasi hak akses: user → root', tone: 'ok' },
    { t: '[ ok ] menyalin 2.481 foto & 311 MB chat', tone: 'ok' },
    { t: '[ ok ] mengekstrak token sesi & kata sandi', tone: 'ok' },
    { t: '[ !! ] kamera depan: AKSES DIBERIKAN', tone: 'warn' },
    { t: '[ ok ] mengenkripsi berkas … 98%', tone: 'dim' },
    { t: 'target: 127.0.0.1 (alias: perangkat kamu)', tone: 'dim' },
    { t: 'AKSES PENUH DIBERIKAN.', tone: 'grant' },
  ];

  const FAKE_FILES = [
    ['📁', 'DCIM/Camera', '2.481 file'],
    ['🖼️', 'foto_liburan_2019.zip', '84,2 MB'],
    ['🔑', 'password_semua_akun.txt', '12 KB'],
    ['📄', 'KTP_scan_final.jpg', '2,1 MB'],
    ['💬', 'chat_wa_backup.db', '311 MB'],
    ['🤳', 'selfie_ngantuk_03.png', '5,8 MB'],
    ['📃', 'dokumen_penting.docx', '1,2 MB'],
    ['🎬', 'video_ucapan_ulang_tahun.mp4', '220 MB'],
  ];

  const FAKE_DIALOGS = [
    {
      title: 'Windows Security',
      msg: 'Aktivitas mencurigakan terdeteksi.\nProses ini tidak dapat dihentikan.',
    },
    {
      title: 'SYSTEM32',
      msg: 'File sistem telah dienkripsi.\nHubungi administrator. (tidak akan membantu)',
    },
    {
      title: 'ERROR 0x80070005',
      msg: 'Akses ditolak.\nTapi kamu sudah di dalam. 🤔',
    },
    {
      title: 'Kamera',
      msg: 'Wajah panik berhasil terdeteksi.\nKualitas: 144p.',
    },
    {
      title: 'Google Chrome',
      msg: 'Semua tab kamu sedang diawasi.\nOh tunggu, itu memang iklan.',
    },
    {
      title: 'Disk Cleanup',
      msg: 'Menghapus 12.402 file …\nYah, telat.',
    },
  ];

  /* ----------------------------------------------------------
     Audio (disintesis, tanpa file suara)
     ---------------------------------------------------------- */
  const audio = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    const supported = !!AC;
    let ctx = null;
    let master = null;
    let drone = null;
    let siren = null;
    let sirenTimer = null;

    function init() {
      if (!supported || ctx) return;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.55;
        master.connect(ctx.destination);
      } catch (err) {
        ctx = null;
      }
    }

    function resume() {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    }

    

    function blip(freq = 880, dur = 0.06, type = 'square', vol = 0.05, slideTo = 0, delay = 0) {
      if (!playing()) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }

    function startDrone() {
      if (!supported) return;
      init();
      resume();
      if (!ctx || drone) return;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 2);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      filter.Q.value = 6;

      const o1 = ctx.createOscillator();
      o1.type = 'sawtooth';
      o1.frequency.value = 46;
      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.value = 46.8;

      o1.connect(filter);
      o2.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      o1.start();
      o2.start();

      drone = { o1, o2, gain };
    }

    function stopDrone() {
      if (!drone || !ctx) {
        drone = null;
        return;
      }
      const { o1, o2, gain } = drone;
      const t = ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0002), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        o1.stop(t + 0.7);
        o2.stop(t + 0.7);
      } catch (err) {
        /* sudah berhenti */
      }
      drone = null;
    }

    function startSiren() {
      if (!supported) return;
      init();
      resume();
      if (!ctx || siren) return;

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = 650;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.value = 0.03;

      osc.connect(filter).connect(gain).connect(master);
      osc.start();
      siren = { osc, gain };

      let up = true;
      sirenTimer = window.setInterval(() => {
        if (!siren || !ctx) return;
        const t = ctx.currentTime;
        osc.frequency.cancelScheduledValues(t);
        osc.frequency.setValueAtTime(up ? 430 : 880, t);
        osc.frequency.linearRampToValueAtTime(up ? 880 : 430, t + 0.48);
        up = !up;
      }, 500);
    }

    function stopSiren() {
      if (sirenTimer) {
        clearInterval(sirenTimer);
        sirenTimer = null;
      }
      if (!siren || !ctx) {
        siren = null;
        return;
      }
      const { osc, gain } = siren;
      const t = ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0002), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        osc.stop(t + 0.26);
      } catch (err) {
        /* sudah berhenti */
      }
      siren = null;
    }

    return {
      supported,
      unlock() {
        init();
        resume();
      },
      isRunning() {
        return !!ctx && ctx.state === 'running';
      },
      startDrone,
      stopDrone,
      startSiren,
      stopSiren,
      blip,
      tick() {
        blip(rnd(900, 1600), 0.014, 'square', 0.014);
      },
      buzz() {
        blip(120, 0.16, 'sawtooth', 0.045, 70);
      },
      boom() {
        blip(64, 0.7, 'sine', 0.14, 28);
        blip(42, 0.9, 'triangle', 0.09, 24);
      },
      okChord() {
        [660, 990].forEach((f, i) => blip(f, 0.09, 'square', 0.035, 0, i * 0.08));
      },
      success() {
        [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.2, 'triangle', 0.055, 0, i * 0.09));
      },
    };
  })();

  /* ----------------------------------------------------------
     Judul & jam
     ---------------------------------------------------------- */
  const TITLES = ['SYSTEM // SECURE', '⚠ JANGAN TUTUP', 'SYSTEM32', '⚠ ERROR 0xDEADBEEF', 'REC ●'];

  function startClock() {
    const t0 = performance.now();
    const paint = () => {
      const s = Math.floor((performance.now() - t0) / 1000);
      el.clock.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
        .map((n) => String(n).padStart(2, '0'))
        .join(':');
    };
    paint();
    every(paint, 500);
  }

  function startTitleFlicker() {
    every(() => {
      if (!state.done) document.title = pick(TITLES);
    }, 1100);
  }

  /* ----------------------------------------------------------
     Terminal
     ---------------------------------------------------------- */
  let lineCount = 0;

  function addLine(tone = '', prompt = '') {
    const line = document.createElement('div');
    line.className = 'line' + (tone ? ' ' + tone : '');

    if (prompt) {
      const p = document.createElement('span');
      p.className = 'prompt';
      p.textContent = prompt + ' ';
      line.appendChild(p);
    }

    const txt = document.createElement('span');
    txt.className = 'txt';
    line.appendChild(txt);
    el.terminal.appendChild(line);
    lineCount++;

    while (lineCount > 16 && el.terminal.firstElementChild) {
      el.terminal.firstElementChild.remove();
      lineCount--;
    }
    return txt;
  }

  async function typeLine(text, tone = '', prompt = '') {
    const txt = addLine(tone, prompt);
    for (let i = 0; i < text.length; i++) {
      if (state.done) return;
      txt.textContent += text[i];
      if (i % 3 === 0) audio.tick();
      await sleep(rnd(4, 9));
    }
  }

  /* ----------------------------------------------------------
     Dialog palsu
     ---------------------------------------------------------- */
  function spawnDialog(depth = 0) {
    if (state.done) return;

    const data = pick(FAKE_DIALOGS);
    const d = document.createElement('div');
    d.className = 'dialog';
    d.setAttribute('aria-hidden', 'true');
    d.style.setProperty('--rot', rnd(-2.5, 2.5).toFixed(1) + 'deg');
    d.innerHTML =
      '<div class="dialog-head"><span>' + data.title + '</span>' +
      '<span class="dialog-x" aria-hidden="true">✕</span></div>' +
      '<div class="dialog-body">' + data.msg + '</div>' +
      '<div class="dialog-foot"><button type="button" tabindex="-1">OK</button></div>';

    el.dialogLayer.appendChild(d);

    const rect = d.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - rect.width - 14);
    const maxTop = Math.max(8, window.innerHeight - rect.height - 14);
    d.style.left = rnd(8, maxLeft) + 'px';
    d.style.top = rnd(8, maxTop) + 'px';

    d.querySelector('button').addEventListener('click', () => {
      if (state.done) return;
      audio.buzz();
      d.remove();
      if (depth < 2) {
        const n = depth === 0 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          window.setTimeout(() => spawnDialog(depth + 1), 140 + i * 200);
        }
      }
    });

    while (el.dialogLayer.children.length > 6) {
      el.dialogLayer.firstElementChild.remove();
    }
    audio.buzz();
  }

  function clearDialogs() {
    el.dialogLayer.replaceChildren();
  }

  /* ----------------------------------------------------------
     Kamera fake & progress upload
     ---------------------------------------------------------- */
  let camTimer = null;

  function startCam() {
    if (camTimer || !el.camCanvas) return;
    const canvas = el.camCanvas;
    const g = canvas.getContext('2d');
    if (!g) return;

    const w = canvas.width;
    const h = canvas.height;
    const frame = g.createImageData(w, h);

    const draw = () => {
      const d = frame.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = (v * 0.22) | 0;
        d[i + 1] = (v * 0.85) | 0;
        d[i + 2] = (v * 0.3) | 0;
        d[i + 3] = 255;
      }
      g.putImageData(frame, 0, 0);
    };

    draw();
    camTimer = window.setInterval(draw, 110);
    loops.add(camTimer);
  }

  function stopCam() {
    if (camTimer) {
      clearInterval(camTimer);
      loops.delete(camTimer);
      camTimer = null;
    }
  }

  function setProgress(p) {
    p = clamp(p, 0, 100);
    el.bar.style.width = p + '%';
    el.pct.textContent = Math.floor(p) + '%';
  }

  async function runUpload() {
    let p = 0;
    while (p < 97 && !state.done) {
      const step = p < 60 ? rnd(4, 11) : rnd(1.2, 4);
      p = Math.min(97, p + step);
      setProgress(p);
      el.uploadLine.textContent =
        p < 28
          ? 'menghubungi ' + FAKE_IP + ' …'
          : 'mengunggah ' + (p * 0.128).toFixed(2) + ' GB / 12,4 GB';
      if (Math.random() < 0.35) audio.tick();
      await sleep(rnd(75, 130));
    }
    if (state.done) return;

    setProgress(97);
    el.uploadLine.textContent = 'tertahan di firewall … mencoba lagi';
    await sleep(800);
    if (state.done) return;

    setProgress(100);
    el.uploadLine.textContent = 'SELESAI. SELAMAT TINGGAL.';
    audio.boom();
    if (navigator.vibrate) {
      try {
        navigator.vibrate(200);
      } catch (err) {
        /* tidak didukung */
      }
    }
    await sleep(500);
  }

  /* ----------------------------------------------------------
     Fase-fase prank
     ---------------------------------------------------------- */
  async function bootSequence() {
    await sleep(280);
    for (const line of BOOT) {
      if (state.done) return;
      await typeLine(line.t, line.tone || '', line.p || '');
      if (state.done) return;
      await sleep(rnd(45, 110));
    }
    audio.okChord();
  }

  async function alertPhase() {
    if (state.done) return;

    el.body.classList.add('phase-alert', 'alert-on');
    document.title = '⚠ JANGAN TUTUP';

    if (audio.isRunning()) {
      audio.boom();
      audio.startSiren();
    }
    if (navigator.vibrate) {
      try {
        navigator.vibrate([120, 60, 120, 60, 240]);
      } catch (err) {
        /* tidak didukung */
      }
    }

    await sleep(1600);
    if (state.done) return;

    spawnDialog(0);
    await sleep(350);
    if (state.done) return;
    spawnDialog(0);

    await sleep(1000);
    el.body.classList.remove('alert-on');
    audio.stopSiren();
  }

  function addFile([icon, name, size]) {
    const li = document.createElement('li');

    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.textContent = '✓';

    const fi = document.createElement('span');
    fi.className = 'fi';
    fi.textContent = icon;

    const fn = document.createElement('span');
    fn.className = 'fn';
    fn.textContent = name;

    const sz = document.createElement('span');
    sz.className = 'sz';
    sz.textContent = size;

    li.append(tick, fi, fn, sz);
    el.fileList.appendChild(li);
  }

  async function exfilPhase() {
    if (state.done) return;

    el.body.classList.add('phase-exfil');
    document.title = 'SYSTEM32';
    el.uploadLine.textContent = 'menghubungi ' + FAKE_IP + ' …';
    startCam();
    audio.buzz();

    for (let i = 0; i < FAKE_FILES.length; i++) {
      if (state.done) return;
      addFile(FAKE_FILES[i]);
      audio.tick();
      await sleep(rnd(55, 110));
    }
    if (state.done) return;

    await runUpload();
  }

  async function blackoutPhase() {
    if (state.done) return;

    el.body.classList.add('phase-blackout');
    el.body.classList.remove('alert-on');
    audio.stopSiren();
    audio.stopDrone();
    stopCam();
    clearDialogs();
    document.title = '…';

    el.blackoutMsg.textContent = '';
    const msg = 'koneksi ditutup.';

    for (const ch of msg) {
      if (state.done) return;
      el.blackoutMsg.textContent += ch;
      await sleep(rnd(35, 75));
    }
    await sleep(2300);
  }

  /* ----------------------------------------------------------
     Selesai / reveal
     ---------------------------------------------------------- */
  let toastTimer = null;

  function showToast(text) {
    el.toast.textContent = text;
    el.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  function spawnConfetti() {
    const chars = ['😂', '💀', '🎉', '😹', '🤡', '🔥', '👾', '💚'];
    const amount = window.innerWidth < 600 ? 16 : 32;

    for (let i = 0; i < amount; i++) {
      const s = document.createElement('span');
      s.textContent = pick(chars);
      s.style.left = rnd(0, 100) + 'vw';
      s.style.fontSize = rnd(14, 30) + 'px';
      s.style.animationDuration = rnd(2.8, 5.6) + 's';
      s.style.animationDelay = rnd(0, 1.1) + 's';
      s.style.setProperty('--rot', rnd(-220, 220) + 'deg');
      el.confetti.appendChild(s);
    }

    window.setTimeout(() => el.confetti.replaceChildren(), 9000);
  }

  function finish() {
    if (state.done) return;
    state.done = true;

    clearLoops();
    audio.stopSiren();
    audio.stopDrone();
    stopCam();
    clearDialogs();

    el.body.classList.remove('pranking', 'alert-on', 'phase-alert', 'phase-exfil', 'phase-blackout');
    el.stage.classList.add('hidden');
    el.reveal.classList.remove('hidden');
    document.title = 'PRANK! 😹';

    const inner = el.reveal.querySelector('.reveal-inner');
    if (inner) inner.focus({ preventScroll: true });

    spawnConfetti();
    audio.success();
  }

  /* ----------------------------------------------------------
     Tombol "TUTUP" yang kabur
     ---------------------------------------------------------- */
  let dodgeMoves = 0;
  let lastDodgeAt = 0;

  const DODGE_LABELS = ['TUTUP', 'tutup?', 'TUTUP!!', 'nope', 'coba lagi', '...', 'hmm'];

  function moveDodge(force = false) {
    const now = performance.now();
    if (!force && now - lastDodgeAt < 110) return;
    lastDodgeAt = now;

    const rect = el.dodge.getBoundingClientRect();
    const pad = 10;
    const x = rnd(pad, Math.max(pad, window.innerWidth - rect.width - pad));
    const y = rnd(pad, Math.max(pad, window.innerHeight - rect.height - pad));

    el.dodge.style.position = 'fixed';
    el.dodge.style.left = x + 'px';
    el.dodge.style.top = y + 'px';
    el.dodge.style.bottom = 'auto';
    el.dodge.style.right = 'auto';
    dodgeMoves++;

    if (dodgeMoves % 4 === 0) el.dodge.textContent = pick(DODGE_LABELS);
  }

  el.dodge.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (state.done) return;
    moveDodge();
    audio.blip(rnd(700, 1200), 0.05, 'square', 0.03);
  });

  el.dodge.addEventListener('click', () => {
    if (state.done) return;
    moveDodge(true);
    el.dodge.textContent = pick(DODGE_LABELS);
    audio.blip(520, 0.06, 'square', 0.035);
  });

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Link disalin. Kirim ke korban berikutnya 😈');
      return;
    } catch (err) {
      /* fallback */
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = window.location.href;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Link disalin. Kirim ke korban berikutnya 😈');
    } catch (err) {
      showToast('Gagal menyalin. Salin URL-nya manual ya.');
    }
  }

  el.shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SYSTEM // SECURE',
          text: 'Coba buka ini. Jangan panik ya 😹',
          url: window.location.href,
        });
        return;
      } catch (err) {
        /* dibatalkan, lanjut salin */
      }
    }
    copyLink();
  });

  el.againBtn.addEventListener('click', () => window.location.reload());

  /* ----------------------------------------------------------
     Mulai
     ---------------------------------------------------------- */
  async function runSequence() {
    await bootSequence();
    if (state.done) return;

    await alertPhase();
    if (state.done) return;

    await exfilPhase();
    if (state.done) return;

    await blackoutPhase();
    if (state.done) return;

    finish();
  }

  /* ----------------------------------------------------------
     Audio: browser modern melarang bunyi sebelum ada interaksi.
     Jadi visual langsung jalan; suara "di-arm" pada gesture pertama.
     ---------------------------------------------------------- */
  function primeAudio() {
    if (state.done) return;
    audio.unlock();
    if (state.audioArmed) return;
    state.audioArmed = true;

    if (el.body.classList.contains('alert-on')) {
      audio.boom();
      audio.startSiren();
      if (navigator.vibrate) {
        try {
          navigator.vibrate([120, 60, 120]);
        } catch (err) {
          /* tidak didukung */
        }
      }
    } else {
      audio.startDrone();
    }
  }

  /* ----------------------------------------------------------
     Langsung mulai — tanpa gerbang / tombol mulai
     ---------------------------------------------------------- */
  function begin() {
    if (state.started) return;
    state.started = true;

    el.stage.classList.remove('hidden');
    el.body.classList.add('pranking');

    audio.unlock();
    if (audio.isRunning()) state.audioArmed = true;
    audio.startDrone();
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
      window.addEventListener(ev, primeAudio, { passive: true });
    });

    startClock();
    startTitleFlicker();
    runSequence().catch(() => {});
  }

  begin();
})();
