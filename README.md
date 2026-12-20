# StoryShare PWA

Submission **Proyek Kedua** untuk kelas *Belajar Pengembangan Web Intermediate* Dicoding.
StoryShare adalah SPA berbagi cerita berbasis peta yang dapat dipasang sebagai aplikasi,
bekerja sebagian saat offline, dan menyimpan arsip pribadi di perangkat.

## Fitur submission

### Fitur Submission 1 yang dipertahankan

- Hash-based SPA dengan route guard autentikasi dan custom View Transition.
- Arsitektur MVP: model API, view templates, dan presenter per halaman.
- Daftar cerita dari Story API, marker dan popup Leaflet, sinkronisasi daftar dengan peta, serta tiga tile layer.
- Tambah cerita lewat upload foto atau kamera, dengan lokasi dipilih melalui klik peta.
- Aksesibilitas: semantic HTML, labels, focus states, skip link, keyboard navigation, dan reduced-motion support.

### PWA dan offline

- `manifest.webmanifest` lengkap: name, icon 192/512 maskable, screenshots, shortcuts, theme/background color.
- Service worker mem-cache app shell, Vite build assets, foto runtime, dan `GET /v1/stories` dengan strategi network-first.
- Saat offline, app shell dan cerita API yang telah dicache tetap dapat dibuka.
- Prompt instalasi kustom dengan `beforeinstallprompt`.

### Push notification

- Toggle aktif/nonaktif di halaman **Pengaturan**.
- Subscription browser dikirim ke `POST /notifications/subscribe` milik Story API.
- Service worker menampilkan title, body, icon, image, dan action dari payload push secara dinamis.
- Klik notifikasi membuka route detail cerita terkait (`#/story/:id`) bila ID tersedia.

### IndexedDB dan sinkronisasi

- Simpan, baca, dan hapus cerita melalui halaman **Tersimpan**.
- Search dan sorting koleksi lokal.
- Cerita baru yang dibuat saat offline disimpan sebagai antrian (deskripsi, foto Blob, lokasi, token) di IndexedDB.
- Antrian disinkronkan otomatis saat koneksi pulih dari halaman maupun Background Sync service worker.

## Jalankan lokal

```bash
npm install
npm run dev
npm run build
npm run preview
```

- Story API default: `https://story-api.dicoding.dev/v1`
- Untuk mock/local API: `VITE_STORY_API_BASE=http://127.0.0.1:4100/v1 npm run dev`
- Leaflet memakai OpenStreetMap dan Esri (satelit + peta gelap), sehingga tidak membutuhkan API key peta.

## Struktur utama

```text
src/
├── public/
│   ├── sw.js                  # Cache, push, click action, background sync
│   ├── manifest.webmanifest
│   ├── icons/                 # 192/512 maskable app icons
│   └── screenshots/           # Screenshot untuk manifest
└── scripts/
    ├── models/                # API Story, IndexedDB, offline sync
    ├── presenters/            # Home, auth, add, detail, saved, settings
    ├── views/                 # Template halaman
    └── utils/                 # Peta, motion, PWA, notifications
```

## Deployment

Deploy folder `dist/` ke Netlify, GitHub Pages, atau Firebase Hosting. Setelah deployment,
isi `APP_URL` di `STUDENT.txt` dengan URL publik HTTPS aplikasi.
