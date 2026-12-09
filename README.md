# SYSTEM // SECURE — prank "you have been hacked"

Website prank statis. Begitu link dibuka, **langsung** masuk ke layar seolah-olah
sedang diretas: terminal palsu, teks raksasa **YOU HAVE BEEN HACKED**, sirene,
file "dicuri", kamera fake, popup error, dan progress upload palsu. Di akhir
muncul layar **PRANK!** yang menjelaskan semuanya.

> Ini 100% prank. Tidak ada peretasan, tidak ada data yang diambil.

## Alur (±15 detik)

1. **Boot terminal palsu** — baris "hacking" diketik cepat (~5 detik).
2. **YOU HAVE BEEN HACKED** — layar merah, glitch, shake, sirene, getaran (~3 detik).
3. **Popup error palsu** muncul dan bisa bertambah kalau di-OK.
4. **Panel exfil** — file "dicuri", kamera fake (noise + face tracking),
   progress upload tertahan di 97% lalu selesai (~4 detik).
5. **Blackout** — tulisan "koneksi ditutup." lalu jeda ±2,3 detik.
6. **PRANK!** — penjelasan bahwa semuanya palsu, confetti, tombol ulangi/bagikan/keluar.

Semua fase berjalan otomatis. Tidak ada gerbang atau tombol mulai.

## Soal suara (penting)

Browser modern (Chrome, Safari, Firefox) **melarang audio berbunyi sebelum ada
interaksi**. Jadi:

- Buka link → visual langsung jalan (tetap seram).
- Tap/klik/tekan tombol apa pun → audio otomatis aktif (drone/sirene).
- Kalau dibuka di tab background, browser bisa menunda animasi; pindah ke tab
  itu untuk memulai.

Tidak ada cara legal untuk melewati aturan autoplay ini tanpa meminta izin
(yang justru merusak kejutan).

## Tidak bisa dihentikan dari dalam halaman

- **ESC dihapus** — tidak ada tombol berhenti.
- **Tombol TUTUP kabur unlimited** — diklik berapa kali pun cuma pindah posisi,
  labelnya berganti-ganti (`tutup?`, `nope`, `coba lagi`, …).
- **Tombol mute dihapus** — suara tidak bisa dimatikan dari halaman.

Untuk keluar: tutup tab, reload browser, atau turunkan volume device. Kalau
dibiarkan, prank selesai sendiri ±15 detik dan berakhir di layar PRANK.

## Kenapa aman

- Tidak memanggil kamera/mikrofon (`getUserMedia` tidak dipakai sama sekali).
- Tidak membaca file, tidak ada upload, tidak ada request keluar.
- Semua suara disintesis pakai Web Audio API (tanpa file audio).
- IP, nama file, dan angka dibuat acak / ditulis manual.
- Tanpa cookie, analytics, atau penyimpanan data.
- Popup "password 123456" sudah dihapus; dialog yang tersisa:
  Windows Security, SYSTEM32, ERROR 0x80070005, Kamera, Google Chrome, Disk Cleanup.

Efek kilat dijaga di bawah ~2 kedip/detik (batas umum 3/detik). Tetap:
jangan kirim ke orang yang sensitif terhadap cahaya/kejutan, dan jangan pakai
di acara publik tanpa pengawasan.

## Struktur

```
index.html   markup panggung prank + layar reveal
style.css    semua tampilan + animasi (glitch, scanline, shake, dll.)
script.js    alur prank, audio sintesis, dialog palsu, progress, kamera fake
README.md    dokumen ini
```

## Kustomisasi cepat

- `script.js` → `BOOT`: baris terminal palsu.
- `script.js` → `FAKE_FILES`: daftar file yang "dicuri".
- `script.js` → `FAKE_DIALOGS`: isi popup error.
- `script.js` → `bootSequence()` / `alertPhase()` / `exfilPhase()`: durasi fase.
- `script.js` → `moveDodge()`: perilaku tombol TUTUP.
- `style.css` → `:root`: warna hijau/merah, font monospace.

Semua teks berbahasa Indonesia; ganti bebas kalau mau versi Inggris.

## Deploy nanti (kalau sudah siap)

1. Push folder ini ke repo GitHub.
2. Di Vercel: **Add New → Project → Import** repo tadi.
3. Framework preset: **Other**. Build command kosong, output directory `.`
   (Vercel juga mendeteksi otomatis karena ini HTML statis).
4. Deploy. Selesai.

Atau lewat CLI: `npx vercel` di folder ini.
