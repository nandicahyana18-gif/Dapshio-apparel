# Dapshio Apparel – Toko Baju UMKM

Situs toko statis di GitHub Pages, dengan Cloudflare Worker sebagai server kecilnya. Fitur: katalog, keranjang, **pesanan dengan stok berkurang otomatis**, QRIS dan **unggah bukti bayar**, **cek ongkir dan pilihan kurir**, **pelacakan resi**, **cetak struk, label, dan bukti bayar**, dan **panel admin** (login kata sandi, hanya Anda).

## Isi folder

| File | Fungsi |
|---|---|
| `index.html`, `style.css`, `app.js` | Tampilan toko, keranjang, dan checkout kurir |
| `admin.html`, `admin.js`, `admin.css` | Panel admin (pesanan, produk, stok, foto, pengaturan) |
| `lacak.html`, `lacak.js` | Halaman pembeli: status pesanan, lacak resi, unggah bukti bayar |
| `print.html`, `print.js` | Cetak struk, label pengiriman, dan bukti bayar |
| `config.js` | Nama toko, WhatsApp, alamat Worker (`api`) |
| `products.json` | Katalog contoh (dipakai sebelum admin menyimpan data pertama) |
| `assets/` | `logo.webp` dan `qris.jpg` |
| `worker/worker.js`, `worker/wrangler.toml` | Server Cloudflare |

## Cara kerja data

- Katalog dan pengaturan disimpan di **Cloudflare KV**, foto di **Cloudflare R2**.
- Toko membaca katalog dari Worker. Jika Worker belum diisi, toko memakai `products.json`.
- Admin hanya bisa menyimpan jika sudah login dengan `ADMIN_PASSWORD`. Tanpa login, Worker menolak semua perubahan.

## 1. Pasang di GitHub Pages

1. Buat repository, unggah semua file, lalu aktifkan **Settings > Pages** (branch `main`, folder root).
2. Situs aktif di `https://USERNAME.github.io/NAMA-REPO/`. Panel admin ada di `.../admin.html`.

## 2. Pasang Worker (sekali saja)

Butuh akun Cloudflare dan Node.js. R2 perlu diaktifkan di dashboard Cloudflare (bisa meminta metode pembayaran, ada kuota gratis).

```bash
cd worker
npm install -g wrangler
wrangler login
wrangler kv namespace create STORE        # salin id yang muncul ke wrangler.toml
wrangler r2 bucket create dapshio-img
```

Edit `wrangler.toml`: isi `id` KV, ganti `USERNAME` dan `REPO`. Lalu pasang rahasia dan deploy:

```bash
wrangler secret put ADMIN_PASSWORD      # kata sandi admin, buat panjang dan unik
wrangler secret put RAJAONGKIR_KEY      # untuk cek ongkir (lihat bagian 4)
wrangler deploy
```

Salin alamat Worker (contoh `https://dapshio-ai.nama.workers.dev`) ke `config.js`:

```js
api: 'https://dapshio-ai.nama.workers.dev'
```

Commit `config.js`. Selesai.

## 3. Memakai panel admin

1. Buka `https://USERNAME.github.io/NAMA-REPO/admin.html` dan masuk dengan kata sandi tadi.
2. **Produk**: tambah atau ubah baju, harga, harga coret, label, **berat (gram)**, foto, dan stok per ukuran. Stok 0 berarti habis.
3. **Pengaturan**: teks promo, tagline, nomor WhatsApp, kurir yang ditawarkan, dan kota asal pengiriman.
4. Setiap Simpan langsung tampil di toko. Sesi login berlaku 12 jam. Setelah 5 kali salah sandi, login dikunci 15 menit untuk IP tersebut.

Tab **Pesanan** ada di urutan pertama (lihat bagian 6).

**Masuk lewat logo:** di toko, ketuk logo 5 kali dengan cepat (di header atau di banner), lalu Anda diarahkan ke halaman login admin. Ini hanya jalan pintas, keamanannya tetap kata sandi. Centang "Ingat perangkat ini" agar login berlaku 30 hari, sehingga ketuk logo langsung membuka panel. Jangan centang di perangkat bersama.

## 4. Kurir dan ongkir

Ongkir otomatis memakai API RajaOngkir (Komerce). Daftar di rajaongkir.com, ambil API key, lalu pasang sebagai `RAJAONGKIR_KEY`. Cek paket dan biayanya di situs mereka.

- Di admin > Pengaturan, pilih **kota asal** (ketik nama kecamatan) dan centang kurir (JNE, J&T, SiCepat, AnterAja, POS, TIKI, Ninja).
- Pembeli mengisi alamat, mencari kota/kecamatan tujuan, menekan **Cek ongkir**, dan memilih layanan. Ongkir dihitung dari berat tiap baju (isi berat di produk, bawaan 300 g).
- Pesan WhatsApp berisi daftar barang, ongkir, total, dan alamat.
- **Tanpa API key atau kota asal**, toko tetap jalan: pembeli memilih kurir dari daftar (termasuk kurir instan dan ambil di tempat), dan ongkir dikonfirmasi admin lewat WhatsApp.

## 5. Keamanan dan biaya

- Rahasia hanya ada di Cloudflare, tidak di kode GitHub. Jangan tulis kata sandi atau API key di file apa pun.
- Isi `ALLOWED_ORIGIN` dengan domain GitHub Pages Anda saja. Untuk uji lokal tambahkan `http://localhost:8000`, pisahkan dengan koma.
- Pasang batas permintaan di Cloudflare: Security > WAF > Rate limiting rules untuk `/api/dest` dan `/api/shipping`, agar kuota API ongkir tidak habis oleh penyalahgunaan.
- Foto maksimal 1,5 MB (admin memperkecilnya otomatis).
- Untuk uji lokal: `python3 -m http.server` di folder ini, buka `http://localhost:8000`.

## 6. Pesanan, stok otomatis, resi, dan cetak

**Alur pesanan**
1. Pembeli mengisi keranjang, alamat, dan kurir, lalu menekan **Kirim pesanan**. Pesanan tercatat di Worker dengan nomor seperti `DS261220ABCD`. Harga dan ongkir dihitung ulang di server, jadi tidak bisa diubah dari browser.
2. **Stok langsung berkurang** (dicadangkan). Jika stok tidak cukup, pesanan ditolak dan pembeli melihat sisa stok.
3. Pembeli membayar QRIS, lalu membuka **Lacak pesanan** dan mengunggah bukti bayar (nomor pesanan + 4 digit akhir HP). Status berubah menjadi "Cek bukti".
4. Di admin > **Pesanan**, buka pesanan, lihat bukti, ubah status ke **Dibayar**, **Dikemas**, lalu **Dikirim** sambil mengisi nomor resi dan kurir.
5. Pesanan **Batal** (manual) atau belum dibayar setelah `ORDER_TTL_HOURS` jam (otomatis, dicek tiap jam) **mengembalikan stok**.

**Pelacakan resi**: isi resi dan pilih kurir di pesanan. Admin menekan **Cek lacak resi**. Pembeli melihat riwayat perjalanan di halaman Lacak pesanan. Memakai API RajaOngkir (`RAJAONGKIR_KEY`). Untuk JNE, 5 digit akhir HP penerima dikirim otomatis.

**Cetak** (tombol di detail pesanan, tidak bisa dibuka tanpa login admin):
- **Struk**: untuk printer thermal 80 mm, atau kertas biasa.
- **Label**: 100 x 150 mm berisi pengirim, penerima, isi paket, berat, dan nomor resi.
- **Bukti bayar**: A5 berisi ringkasan, foto bukti dari pembeli, dan cap TERVERIFIKASI setelah status Dibayar.
Pilih printer dan ukuran kertas di dialog cetak browser.

**Privasi**: foto bukti bayar disimpan di R2 dengan alamat acak dan hanya bisa dibuka lewat login admin. Alamat dan nomor HP pembeli tidak ditampilkan di halaman lacak publik.

**Batasan yang perlu diketahui**
- Cloudflare KV bukan database transaksi. Jika dua pembeli memesan stok terakhir pada detik yang sama, keduanya bisa lolos. Untuk toko UMKM ini jarang terjadi, dan Anda bisa membatalkan salah satunya (stok kembali).
- KV paket gratis membatasi jumlah penulisan per hari (sekitar 1.000). Tiap pesanan memakai sekitar 3 sampai 4 penulisan, jadi cukup untuk puluhan pesanan per hari. Jika lebih, pakai paket berbayar.
- Pesanan spam bisa menahan stok. Sudah ada batas 8 pesanan per jam per IP dan pembatalan otomatis. Tambahkan Cloudflare Turnstile atau aturan WAF jika perlu.
- Tidak ada barcode di label. Nomor resi dicetak sebagai teks.
- Ganti stok produk lewat admin akan menggantikan stok saat ini dengan angka yang Anda isi.

## 7. Pembayaran online Mayar (otomatis lunas)

Dengan Mayar aktif, pembeli mendapat tombol **Bayar sekarang** (QRIS, VA bank, e-wallet sesuai pengaturan Mayar Anda). Setelah bayar, Mayar memanggil Worker dan pesanan otomatis menjadi **Dibayar**, tanpa Anda cek bukti manual. QRIS toko dan unggah bukti tetap ada sebagai cadangan.

**Pasang (dari folder `worker`)**

```bash
wrangler secret put MAYAR_API_KEY          # tempel API key Mayar saat diminta
wrangler secret put MAYAR_WEBHOOK_SECRET   # kode rahasia buatan Anda, mis. hasil: openssl rand -hex 16
wrangler deploy
```

Lalu di dashboard Mayar buka **Integrasi > Webhook**, isi **URL Webhook**:

```
https://NAMA-WORKER.workers.dev/api/mayar/webhook?s=KODE_RAHASIA_TADI
```

Simpan, lalu tekan uji URL. Pastikan `SITE_URL` di `wrangler.toml` benar, karena pembeli dikembalikan ke `lacak.html` setelah membayar.

**Uji dulu di sandbox**: buat akun di web.mayar.io, pakai API key sandbox, dan buka komentar `MAYAR_BASE` di `wrangler.toml` (`https://api.mayar.io/hl/v1`). Setelah lancar, kembalikan ke produksi dengan API key asli.

**Cara kerja dan pengaman**
- Saat pesanan dibuat, Worker membuat invoice Mayar berisi barang dan ongkir. Masa berlaku invoice sama dengan `ORDER_TTL_HOURS`, jadi sinkron dengan pembatalan otomatis.
- Webhook hanya diterima jika alamatnya memuat kode rahasia Anda (`s=`), dan nomor invoice dikenali. Nominal dari Mayar harus sama dengan total pesanan. Jika beda, pesanan ditandai "Cek bukti" dengan catatan, bukan otomatis lunas.
- Jika pembayaran masuk setelah pesanan sempat dibatalkan, pesanan diberi catatan "DIBAYAR SETELAH DIBATALKAN" untuk Anda tangani (cek stok dan refund).
- Email pembeli wajib diisi saat Mayar aktif (syarat invoice Mayar).
- Dokumentasi Mayar yang saya baca tidak menjelaskan cara "webhook token" dikirim, jadi verifikasi memakai kode rahasia di alamat, bukan token itu.
- Penulisan KV per pesanan bertambah (sekitar 7), jadi batas gratis kira-kira 140 pesanan per hari.
- Cek biaya per transaksi dan jadwal pencairan dana di Mayar sebelum dipakai.
