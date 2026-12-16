# Laporan Praktik Keamanan — Pertemuan 12

Nama: Ahmad Hardiansyah
NIM: 12523016
Repository GitHub: https://github.com/AhmadHardiansyah/WST_Pertemuan_12_Lab_Keamanan_Mahasiswa

## 1. Dependency audit
Perintah yang dijalankan: `bun install` dan `bun audit` (Bun v1.4.4)
Hasil asli (temuan / tidak ada temuan / gagal mengakses registry): `bun install` menampilkan `No packages! Deleted empty lockfile`, sehingga `bun audit` berhenti dengan pesan `error: missing lockfile, nothing to audit` (exit code 1) karena `package.json` tidak mencantumkan dependency maupun devDependency.
Analisis: Proyek latihan ini sengaja tidak memasang pustaka pihak ketiga sehingga tidak memiliki `bun.lock` untuk diaudit terhadap advisory. Sebagai latihan membaca hasil scanner pada `simulasi/CONTOH_LAPORAN_AUDIT.md`, untuk temuan `sample-parser` (v1.0.0, severity `High`) tindakan yang tepat adalah memeriksa detail advisory, melakukan pembaruan versi yang aman (tidak asal melakukan upgrade mayor yang berisiko merusak kompatibilitas), lalu menjalankan pengujian ulang (`bun test`). Untuk `sample-helper` (v2.1.0, severity `Moderate`), perlu ditinjau apakah paket/fungsi yang terdampak benar-benar dipakai dan seberapa besar dampaknya pada aplikasi.
Tindakan: Tidak menambahkan paket sembarangan hanya demi menghilangkan error lockfile; hasil pemeriksaan asli dicatat apa adanya sesuai kondisi repository.
Bukti pemeriksaan ulang: Output terminal `bun install` dan `bun audit` telah didokumentasikan (screenshot terminal).

## 2. Konfigurasi rahasia
Temuan:
1. File `config/demo-credentials.txt` menyimpan nilai kredensial dummy (`DEMO_API_TOKEN=DEMO_ONLY_NOT_A_REAL_TOKEN_123` dan `DEMO_PASSWORD=DEMO_ONLY_DO_NOT_USE`) secara langsung (*hardcoded*) di dalam repository Git. Pola ini berbahaya jika digunakan untuk informasi sungguhan karena kredensial akan terekam permanen di riwayat commit Git dan dapat dilihat oleh siapa pun yang memiliki akses ke repository.
2. File `.env.example` (yang ikut di-commit sebagai template) berisi nilai password contoh (`latihan_lokal_saja`, `contoh_root_lokal`) yang sebaiknya dibedakan secara jelas sebagai placeholder agar tidak disalahgunakan.

Bukti: Pemeriksaan isi `config/demo-credentials.txt`, `.env.example`, `.gitignore`, dan `compose.yaml`.
Perbaikan:
1. Menghapus nilai `DEMO_API_TOKEN` dan `DEMO_PASSWORD` dari `config/demo-credentials.txt` dan menggantinya dengan catatan bahwa rahasia harus dikelola melalui `.env` lokal atau Secrets CI/CD.
2. Mengubah `MYSQL_PASSWORD` dan `MYSQL_ROOT_PASSWORD` di `.env.example` menjadi placeholder (`<isi_password_database>` dan `<isi_password_root>`), sementara nilai lokal tetap disimpan hanya di `.env` yang tidak ikut di-commit.

Verifikasi Git: `git status` menunjukkan `.env` tidak muncul di daftar file yang dilacak maupun di-commit (commit `bec669f` mengirim 19 file tanpa `.env`), dan `git check-ignore -v .env` menghasilkan `.gitignore:1:.env  .env`.

## 3. Validasi dan tampilan web
Hasil `bun test` sebelum: `2 pass, 8 fail` (10 expect() calls pada `tests/validation.test.ts`). Tes yang gagal meliputi normalisasi spasi luar, penolakan nama kosong, penolakan nama di atas 60 karakter, serta penolakan harga negatif, pecahan, nol, `NaN`, dan lebih dari satu miliar.
Masalah yang ditemukan:
1. `validateProductName` di `src/validation.ts` belum melakukan `.trim()`, belum menolak string kosong, dan belum membatasi panjang maksimal 60 karakter.
2. `validatePrice` di `src/validation.ts` belum memvalidasi `Number.isFinite`, `Number.isInteger`, batas bawah `> 0`, dan batas atas `<= 1_000_000_000`.
3. `public/index.html` menggunakan `li.innerHTML` untuk menampilkan `product.name`, sehingga input HTML/JavaScript dari pengguna ikut dieksekusi oleh browser (**Cross-Site Scripting / XSS**), terbukti saat input `<img src=x onerror="alert('XSS')">` memicu popup di browser.
4. Pada lingkungan Docker lokal, koneksi `Bun.SQL` ke MySQL 8.4 sempat gagal dengan `ERR_MYSQL_PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` karena koneksi antar-container belum menggunakan TLS.

Perubahan yang dibuat:
1. `src/validation.ts`: menambahkan normalisasi `.trim()`, validasi panjang `1..60` karakter pada `validateProductName`, serta pengecekan `Number.isFinite`, `Number.isInteger`, dan rentang `1..1_000_000_000` pada `validatePrice`.
2. `public/index.html`: mengganti `li.innerHTML` menjadi `li.textContent` sehingga teks dari pengguna dirender murni sebagai teks biasa dan tidak dieksekusi sebagai HTML/script.
3. `src/index.ts`: menambahkan `allowPublicKeyRetrieval: true` pada konfigurasi koneksi `SQL` untuk kebutuhan koneksi lokal MySQL 8.4 di Docker Compose.

Hasil `bun test` setelah: `10 pass, 0 fail` (10 expect() calls across 1 file). Pengujian di browser (`http://localhost:3000/`) setelah rebuild Docker menunjukkan payload XSS tampil aman sebagai teks biasa tanpa mengeksekusi script, dan produk valid (`buku — Rp500`) berhasil ditambahkan.
Penjelasan keamanan query database: Query pada `src/index.ts` menggunakan *parameterized query* melalui *tagged template literal* `Bun.SQL` (`await db\`INSERT INTO products (name, price) VALUES (${name}, ${price})\``). Pendekatan ini lebih aman daripada merangkai SQL dari string input karena nilai `${name}` dan `${price}` dikirim sebagai parameter terpisah dari struktur perintah SQL. Driver database tidak akan menafsirkan isi input pengguna sebagai sintaks atau perintah SQL, sehingga mencegah serangan **SQL Injection**.

## 4. GitHub Actions
URL workflow run: https://github.com/AhmadHardiansyah/WST_Pertemuan_12_Lab_Keamanan_Mahasiswa/actions/runs/49764186373
Status dan langkah yang diperiksa:
- `Ambil kode dari repository`: berhasil (centang hijau)
- `Siapkan Bun`: berhasil (centang hijau)
- `Pasang dependency dan buat lockfile jika diperlukan` (`bun install`): berhasil (centang hijau)
- `Jalankan pengujian` (`bun test`): berhasil (centang hijau)
- `Audit dependency` (`bun audit` v1.4.5): gagal (exit code 1) dengan pesan `error: missing lockfile, nothing to audit`

Bukti perbaikan jika pernah gagal: Langkah `Jalankan pengujian` (`bun test`) sudah lolos di GitHub Actions setelah perbaikan `src/validation.ts`. Langkah `Audit dependency` gagal bukan karena adanya kerentanan paket, melainkan karena `package.json` bawaan praktikum belum mencantumkan paket dependency sehingga `bun install` menghapus lockfile kosong dan `bun audit` tidak menemukan lockfile untuk diaudit. Sesuai panduan, kondisi ini dicatat sebagai pemeriksaan audit tidak dapat dijalankan/gagal, bukan dianggap aman tanpa pemeriksaan.

## 5. Penggunaan bantuan AI (jika ada)
Alat: Antigravity (Gemini 4 Hydrogen)
Pertanyaan/perintah yang diberikan: Penjelasan tugas di folder praktikum, diagnosis error Docker dan `ERR_MYSQL_PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`, perbaikan validasi input (`src/validation.ts`), pencegahan XSS (`public/index.html`), perapian konfigurasi rahasia, serta panduan Git dan penyusunan laporan.
Bagian yang digunakan: Langkah pengerjaan, perubahan kode di `src/index.ts`, `src/validation.ts`, `public/index.html`, perapian `config/demo-credentials.txt` dan `.env.example`, serta struktur isi laporan.
Cara saya memverifikasi: Menjalankan langsung seluruh perintah di PowerShell (`docker compose up -d --build`, `bun install`, `bun audit`, `bun test`, `git status`, `git check-ignore -v .env`), menguji langsung form dan daftar produk di `http://localhost:3000/` serta endpoint `/products`, dan memeriksa jalannya workflow pada tab Actions di GitHub.

## Kesimpulan
Audit dependency (`bun audit`) memiliki keterbatasan karena hanya memeriksa kerentanan yang sudah diketahui pada pustaka pihak ketiga yang tercatat di lockfile; ia tidak dapat mendeteksi kerentanan *zero-day*, celah pada kode buatan sendiri (seperti XSS), maupun kesalahan konfigurasi rahasia—dan jika tidak ada paket di `package.json`, audit tidak dapat dijalankan. Pengujian otomatis (`bun test`) dan pipeline CI yang hijau juga hanya memverifikasi skenario yang sudah ditulis di dalam file tes, sehingga tidak menjamin seluruh sistem bebas dari kerentanan. Karena itu, otomatisasi CI/CD tetap harus dilengkapi dengan review kode manual, validasi input di backend, penyajian output yang aman di frontend, serta pengelolaan rahasia yang ketat.
