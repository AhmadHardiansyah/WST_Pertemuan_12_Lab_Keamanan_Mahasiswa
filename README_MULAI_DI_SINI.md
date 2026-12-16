# WEB SOFTWARE TOOLS — Pertemuan 12
## Security Audit Challenge: Mini Product Service V3

**Untuk mahasiswa. Tidak memuat kunci jawaban.**

### Tujuan
Memeriksa keamanan dependency, konfigurasi rahasia, validasi input, tampilan browser, dan GitHub Actions. Istilah dijelaskan pada `PANDUAN_PRAKTIK.md`.

### Persyaratan
- Bun versi terbaru yang mendukung `Bun.SQL` dan MySQL
- Docker Desktop dan Docker Compose
- Git serta akun GitHub (untuk tugas otomatisasi)
- Koneksi internet saat audit dependency dan menjalankan GitHub Actions

### Cara menjalankan
1. Salin `.env.example` menjadi `.env` (Windows PowerShell: `Copy-Item .env.example .env`). Jangan commit `.env`.
2. Dari folder ini jalankan `docker compose up -d --build`.
3. Buka `http://localhost:3000/` untuk halaman latihan, atau `http://localhost:3000/products` untuk data.
4. Pemeriksaan log: `docker compose logs -f app`.
5. Hentikan: `docker compose down`. **Jangan gunakan `down -v`** kecuali memang ingin menghapus data latihan.
6. Untuk pengujian lokal tanpa Docker: `bun test` (menguji validasi secara terpisah).
7. Untuk pemeriksaan dependency: `bun install`, lalu `bun audit` (memerlukan internet dan `bun.lock`).

> Keamanan: `compose.yaml` hanya mengekspos aplikasi di `127.0.0.1` (komputer sendiri). Jangan deploy kode latihan yang belum diperbaiki ke internet. Semua kredensial yang disebutkan hanyalah dummy untuk praktikum.

### Berkas penting
- `src/index.ts`: server Bun dan pemanggilan database
- `src/validation.ts`: latihan validasi masukan
- `public/index.html`: latihan menyajikan data secara aman di browser
- `compose.yaml`: Bun + MySQL
- `config/demo-credentials.txt`: **kredensial dummy yang sengaja ditaruh keliru untuk latihan**, bukan kredensial sungguhan
- `tests/validation.test.ts`: pengujian yang **tidak boleh diubah**
- `.github/workflows/security.yml`: pipeline pemeriksaan keamanan awal
- `LAPORAN_MAHASISWA.md`: laporan hasil pekerjaan

### Aturan
Kerjakan secara individu atau sesuai arahan dosen. Jangan mengubah folder `tests`. Dilarang menggunakan data pribadi atau kredensial sungguhan. Perbaiki masalah dengan memahami penyebabnya, lalu buktikan melalui pengujian dan Git.
