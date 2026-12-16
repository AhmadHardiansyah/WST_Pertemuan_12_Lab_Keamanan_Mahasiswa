# Panduan Praktik (Mahasiswa)

## Pengertian singkat
- **Dependency**: pustaka dari pihak lain yang membantu aplikasi.
- **Audit dependency**: pemeriksaan apakah versi pustaka memiliki kerentanan yang sudah diketahui.
- **Secret**: informasi sensitif seperti password, token, atau kunci akses.
- **Environment variable**: konfigurasi yang dikirim ke aplikasi dari lingkungan tempat aplikasi dijalankan.
- **Validasi input**: memastikan data pengguna sesuai aturan sebelum diproses.
- **SQL Injection**: risiko ketika input diperlakukan sebagai bagian dari perintah database, bukan sebagai nilai data.
- **Cross-Site Scripting (XSS)**: risiko saat teks yang berasal dari pengguna diperlakukan sebagai kode halaman web.
- **Continuous Integration (CI)**: pemeriksaan otomatis setiap perubahan kode yang dikirim ke repository.
- **GitHub Actions**: layanan GitHub untuk menjalankan pekerjaan otomatis.

## Challenge 1 — Dependency audit
1. Jalankan `bun install` untuk menghasilkan `bun.lock` (jika belum ada).
2. Jalankan `bun audit`. Catat hasilnya, termasuk **jika tidak ada kerentanan**.
3. Jika ada temuan, baca saran, pilih pembaruan yang sesuai, lalu `bun test` dan audit ulang. Jangan asal menjalankan pembaruan mayor.
4. Jika **tidak ada temuan**, analisis contoh laporan pada `simulasi/CONTOH_LAPORAN_AUDIT.md` sebagai latihan membaca severity.

## Challenge 2 — Rahasia dan konfigurasi
1. Periksa `.env.example`, `.gitignore`, `compose.yaml`, dan `config/demo-credentials.txt`.
2. Cari data konfigurasi yang tidak selayaknya ada dalam repository.
3. Perbaiki pemisahan nilai dummy/contoh dari nilai yang seharusnya privat.
4. Buktikan dengan `git status` atau `git check-ignore -v .env` bahwa `.env` tidak ikut di-commit.
5. **Jangan mengunggah berkas rahasia ke GitHub**, termasuk sebagai percobaan. Semua contoh di sini dummy.

## Challenge 3 — Validasi input & tampilan aman
1. Jalankan `bun test` dan baca nama pengujian yang gagal.
2. Periksa fungsi di `src/validation.ts`; perbaiki agar memenuhi aturan yang diuji tanpa mengubah file tes.
3. Periksa cara halaman `public/index.html` menampilkan teks dari pengguna. Gunakan teknik penyajian teks yang tidak menjalankan HTML dari pengguna.
4. Jalankan `bun test` kembali. Uji lewat browser lokal dan catat bukti sebelum/sesudah.
5. Query di `src/index.ts` sudah menggunakan *parameterized query*; jelaskan mengapa pendekatan ini lebih aman daripada merangkai SQL dari string input.

## Challenge 4 — Pemeriksaan GitHub Actions
1. Pelajari `.github/workflows/security.yml`.
2. Periksa apakah perintah test dan audit sudah dijalankan pada push dan pull request.
3. Buat commit, push ke repository milik sendiri, buka tab Actions, lalu baca hasilnya.
4. Jika audit tidak dapat menghubungi registry, catat sebagai **pemeriksaan gagal/tidak dapat dilakukan**, bukan bukti bahwa project aman.
5. Jangan menganggap pipeline hijau berarti seluruh sistem terbukti bebas kerentanan.

## Pengumpulan
- URL repository GitHub.
- File `LAPORAN_MAHASISWA.md` terisi.
- Bukti terminal (`bun test`, `bun audit`, `git status`) dan GitHub Actions.
- Penjelasan perubahan kode (Git diff/commit).

### Rubrik
- Audit dependency dan analisis: 20 poin
- Pengelolaan konfigurasi rahasia: 20 poin
- Validasi masukan dan tampilan: 25 poin
- GitHub Actions: 20 poin
- Laporan serta verifikasi: 15 poin
