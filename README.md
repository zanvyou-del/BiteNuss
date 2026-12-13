# BiteNus — Crave. Click. Crunch (BINUS Medan Campus Pre-Order)

Platform Pre-Order (PO) kuliner mahasiswa BINUS University @Medan dengan dukungan **Firebase (Authentication, Cloud Firestore, Firebase Storage)** dan **Mode Lokal otomatis (`localStorage`)** sebagai fallback ketika konfigurasi Firebase belum diisi.

---

## Fitur Utama

- **Hero Spotlight Carousel:** Auto-slide menu paling populer, kuota tersisa, bahan utama, dan ulasan BINUSIAN.
- **Katalog PO & Filter Real-Time:** Pencarian menu/penjual/jurusan dan filter kategori (*Open PO Hari Ini*, *Ready Besok*, *Teman Nugas*, *Lauk Anak Kost*, *Dessert & Bakery*).
- **Checkout Pre-Order Transaksional:** Hitung total otomatis, pilih varian, sesi ambil kampus, titik drop-off, metode bayar (QRIS/COD), serta pengurangan kuota otomatis.
- **Akun BINUSIAN (`@binus.ac.id`):** Register, Sign In, Sign Out, dan **Demo Sign In** (`ara.wijaya@binus.ac.id` / `bitenus2026`).
- **Pesanan Saya & Ulasan Pembeli:** Lacak status pesanan, batalkan pesanan (kuota kembali otomatis), serta beri rating & ulasan setelah pesanan selesai.
- **Student Entrepreneur (Buka Kloter PO) & Seller Hub:**
  - Upload foto makanan asli (otomatis terunggah ke Firebase Storage atau terkompresi di Mode Lokal) atau pilih preset foto.
  - Kelola kloter PO sendiri (Buka/Tutup PO, +5 Kuota, Hapus PO).
  - Auto-Rekap pesanan masuk dengan KPI omzet, ubah status pesanan real-time, dan **Export Rekap CSV**.
- **The Craving Board (Titip PO):** Request menu baru dan voting (upvote) bersama BINUSIAN lainnya.

---

## Struktur File

- `index.html` — Struktur halaman editorial BiteNus
- `styles.css` — Custom CSS (tema *Espresso, Cream & Crimson*)
- `firebase-config.js` — Konfigurasi Firebase Web App
- `firebase-service.js` — Service data & autentikasi (Firebase Cloud + fallback `localStorage`)
- `app.js` — Controller tampilan & interaksi UI
- `firestore.rules` — Aturan keamanan Cloud Firestore
- `storage.rules` — Aturan keamanan upload foto Firebase Storage
- `firebase.json` — Konfigurasi Firebase Hosting

---

## Cara Menjalankan Langsung (Mode Lokal / Demo)

Tanpa setup apa pun, aplikasi sudah langsung berfungsi:
1. Buka `index.html` langsung di browser (atau gunakan VS Code Live Server / `python -m http.server`).
2. Indikator di bagian atas Spotlight akan menampilkan **Mode Lokal (Demo)** dan semua data tersimpan persisten di `localStorage` browser.
3. Klik **Sign In** -> **Demo Sign In: Ara** (atau daftar akun baru `@binus.ac.id`) untuk mencoba seluruh fitur.

---

## Cara Menghubungkan ke Firebase Cloud

1. Buka [Firebase Console](https://console.firebase.google.com/) dan klik **Add project**.
2. Di dashboard project, klik ikon **Web (`</>`)** untuk mendaftarkan Web App lalu salin objek `firebaseConfig`.
3. Buka file `firebase-config.js` dan tempelkan nilai `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, dan `appId` milikmu.
4. Aktifkan layanan berikut di Firebase Console:
   - **Authentication** -> Sign-in method -> aktifkan **Email/Password**.
   - **Cloud Firestore** -> Create database -> pilih lokasi terdekat (mis. `asia-southeast2` Jakarta).
   - **Storage** *(opsional, disarankan)* -> Get started untuk menyimpan foto upload penjual.
5. Terapkan aturan keamanan dari file `firestore.rules` dan `storage.rules` (koleksi Firestore memakai prefix `bitenus_*`: `bitenus_users`, `bitenus_menus`, `bitenus_orders`, `bitenus_wishlist`, `bitenus_reviews`, `bitenus_newsletter`; jika memakai 1 project Firebase bersama Studee, gunakan file `../firestore-combined.rules`):
   - Bisa copy-paste isi file melalui tab **Rules** di Firebase Console, atau lewat Firebase CLI:
     ```bash
     firebase login
     firebase init
     firebase deploy --only firestore:rules,storage:rules
     ```
6. Muat ulang halaman — indikator otomatis berubah menjadi **Firebase Cloud** (titik hijau) dan data katalog awal akan terisi otomatis saat user pertama kali Sign In.

---

## Deploy Online (Gratis)

```bash
npm install -g firebase-tools
firebase login
firebase use <PROJECT_ID_KAMU>
firebase deploy
```
Atau cukup unggah folder `BiteNus` ini ke **Netlify Drop**, **Vercel**, atau **GitHub Pages** karena tidak memerlukan proses build.
