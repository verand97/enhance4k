# Enhance4K – Website AI Video Enhancer 4K

Enhance4K adalah **website video enhancer 4K** berbasis konsep *AI super resolution* untuk meningkatkan kualitas video lama atau buram menjadi setara **Ultra HD (3840 × 2160)**.  
Project ini berisi:

- **Frontend**: Landing page modern dengan form upload video, pilihan profil, progress bar, dan link unduhan.
- **Backend**: Server Node.js + Express dengan endpoint upload video dan **simulasi** pemrosesan AI (file disalin ke folder `processed`).

> Catatan: Project ini adalah demo. Logika AI asli (model deep learning super resolution) belum diintegrasikan – Anda dapat menambahkan pipeline AI sendiri di endpoint `/api/enhance`.

---

## Fitur Utama

- **Upload Video ke Server (hingga 1GB)** – Mendukung MP4, MKV, MOV, WebM.
- **Output 4K UHD** – Resolusi terkunci ke 3840 × 2160 untuk kualitas maksimal (disimulasikan).
- **UI Modern & Responsif**:
  - Hero section sinematik.
  - Dropzone drag-and-drop untuk upload.
  - Progress bar pseudo-real time.
  - Pilihan profil: Balanced, Cinematic Detail, Clean & Smooth.
- **API Sederhana** – Mudah disambungkan ke pipeline AI di cloud.

---

## Instalasi

Pastikan Anda memiliki **Node.js 18+** terpasang.

```bash
cd c:\Users\verand\dev\enhance4k
npm install
```

---

## Menjalankan Aplikasi

### Mode pengembangan

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`, dan:

- Frontend tersedia di `http://localhost:3000/`
- Endpoint API:
  - `GET /api/health` – Cek status server.
  - `POST /api/enhance` – Upload & simulasi enhance video 4K.

### Mode produksi sederhana

```bash
npm start
```

---

## Alur Penggunaan

1. Buka `http://localhost:3000` di browser.
2. **Unggah video lama/buram** (drag & drop atau pilih dari perangkat).
3. Pilih **profil pemrosesan** (Balanced / Cinematic Detail / Clean & Smooth).
4. Klik **“Enhance ke 4K Sekarang”**.
5. Tunggu progress bar selesai (simulasi).
6. Klik link unduhan untuk mendapatkan video hasil **“enhance 4K”** (saat ini masih berupa salinan file asli sebagai placeholder).

File hasil akan tersimpan di folder:

- `processed/<nama_file>_enhanced4k.ext`

---

## Struktur Proyek

```text
enhance4k/
  package.json      # Dependensi & script Node.js
  server.js         # Server Express + API upload/simulasi enhance
  README.md         # Dokumentasi ini
  public/
    index.html      # Landing page & UI utama
    app.js          # Logika interaksi frontend (upload, progress, panggil API)
    styles.css      # Sedikit styling tambahan di atas Tailwind CDN
  uploads/          # (otomatis dibuat) tempat file upload sementara
  processed/        # (otomatis dibuat) tempat file hasil simulasi 4K
```

---

## Menghubungkan ke AI Super Resolution Sungguhan

Untuk mengintegrasikan model AI yang nyata:

1. Buka file `server.js`.
2. Di dalam handler `POST /api/enhance`, ganti bagian:
   - Salin file menggunakan `fs.createReadStream().pipe(fs.createWriteStream(...))`
3. Tambahkan pemanggilan pipeline AI Anda, misalnya:
   - Memanggil service Python (FastAPI/Flask) yang menjalankan model super resolution.
   - Mengirim video ke layanan cloud (mis. endpoint REST yang mengembalikan file 4K).
4. Setelah proses selesai, simpan output di `processed/<nama>_enhanced4k.ext` dan kirim URL yang sama ke frontend.

---

## Lisensi

MIT. Silakan digunakan, dimodifikasi, dan dikembangkan sesuai kebutuhan Anda.

