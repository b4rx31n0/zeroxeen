<div align="center">

  <img src="screenshots/monitoring.png" alt="zeroxeen dashboard" width="100%" style="max-width: 860px; border-radius: 14px;">

  <br/><br/>

  # zeroxeen

  **Panel server Android yang ringan, modern, dan gampang dipakai.**  
  Jalankan dashboard server, terminal, file manager, dan web hosting langsung dari HP.

  <p>
    <img src="https://img.shields.io/badge/name-zeroxeen-0EA5E9?style=flat-square" alt="zeroxeen">
    <img src="https://img.shields.io/badge/Android-7.0--16-10B981?style=flat-square&logo=android&logoColor=white" alt="Android">
    <img src="https://img.shields.io/badge/runtime-native-8B5CF6?style=flat-square" alt="Native">
    <img src="https://img.shields.io/badge/UI-modern-111827?style=flat-square" alt="UI">
    <img src="https://img.shields.io/badge/maintainer-barxein-F97316?style=flat-square" alt="barxein">
  </p>

</div>

---

## Tentang zeroxeen

**zeroxeen** adalah modifikasi panel server Android berbasis proyek open-source LenzNode, dengan branding baru, UI yang lebih rapi, dan alur yang lebih simpel untuk dipakai sehari-hari.

Fokus utamanya:
- gampang dijalankan di HP,
- enak dipakai lewat browser,
- mudah untuk hosting web sederhana.

> Mod oleh **barxein** · berbasis [LenzNode](https://github.com/Lenzx999/LenzNode) (MIT).

---

## Fitur Utama

- **Dashboard real-time**: CPU, RAM, storage, suhu, baterai, dan status server.
- **Terminal web**: jalankan perintah langsung dari browser.
- **File Manager**: upload, edit, kelola, dan bagikan file.
- **Hosting Web Cepat**: ada panduan cepat + tombol salin perintah di dashboard.
- **Akses lokal/jaringan**: buka dari HP yang sama atau perangkat lain dalam satu Wi‑Fi.
- **Mode APK & Termux**: fleksibel sesuai kebutuhan perangkat.

---

## Cara Paling Gampang (Termux + Browser)

Ini cara cepat kalau mau langsung jalan tanpa ribet build APK.

1. Install **Termux** (disarankan dari F-Droid).
2. Masuk ke folder project, lalu jalankan:

```bash
pkg install nodejs -y
bash run.sh
```

3. Buka dashboard lewat browser:
- HP yang sama: `http://127.0.0.1:8080`
- HP/laptop lain (1 Wi‑Fi): `http://IP-HP:8080`

**Login default:** `admin` / `admin123`  
(Ganti password setelah login.)

---

## Hosting Web Cepat

Di dashboard zeroxeen sudah ada kartu **“Hosting Web Cepat”**, tapi intinya begini:

1. Simpan file web (`index.html`, css, js) ke `~/workspace/www`
2. Jalankan di Terminal:

```bash
mkdir -p ~/workspace/www && cd ~/workspace/www && npx --yes serve -l 3000 .
```

3. Buka:
- `http://127.0.0.1:3000` (di HP yang sama)
- `http://IP-HP:3000` (dari perangkat lain 1 Wi‑Fi)

---

## Build APK (GitHub Actions)

Repo ini sudah punya workflow build APK.

1. Push ke GitHub.
2. Buka tab **Actions**.
3. Jalankan workflow **Build zeroxeen Android APKs**.
4. Download artifact APK:
   - `*-arm64-v8a*.apk` (disarankan)
   - `*-armeabi-v7a*.apk` (HP 32-bit)

> Cocok untuk Android 7.0–16 (tergantung device).

---

## Struktur Penting

```text
.
├── android-app/      # Source APK Android
├── panel/            # Web dashboard (UI + server)
├── scripts/          # Script bantu
├── run.sh            # Launcher cepat (Linux/Termux)
├── start.sh          # Launcher utama
└── install.sh        # Installer Termux
```

---

## Catatan

- Untuk server tetap hidup, izinkan Termux/Zeroxeen berjalan tanpa batasan baterai.
- Kalau pakai Termux di Android baru, instal juga `Termux:API` agar info baterai/sensor lebih lengkap.
- Project ini adalah modifikasi kustom; gunakan dengan bijak.

---

<div align="center">

**zeroxeen** by **barxein**  
<sub>Simple server panel for your Android.</sub>

</div>
