# Tubes-Aplikasi-Sistem-Embedded
Edge Energy Audit Logger with Store-and-Forward and Voltage Anomaly Detection using FreeRTOS on ESP32, PZEM-004T v3.0, RTC DS3231, MicroSD CSV buffering, and a local Node.js Express dashboard.

# Edge Energy Audit Logger with Store-and-Forward and Voltage Anomaly Detection Using FreeRTOS on ESP32

Prototipe sistem pemantauan kualitas daya dan audit energi berbasis **ESP32** dengan **FreeRTOS dual-core**, pencatatan waktu **RTC DS3231**, penyimpanan lokal **MicroSD (CSV)** dengan mekanisme *store-and-forward*, indikator anomali tegangan, serta *backend* dan *dashboard* lokal **Node.js (Express)** pada port `3000`.

## Fitur Utama
- **Multitasking FreeRTOS Dual-Core:**
  - `sensorTask` (Core 1): akuisisi data sensor setiap 1 detik dan deteksi anomali tegangan dengan indikator LED onboard (`GPIO 2`).
  - `storageTask` & `networkTask` (Core 0): pencatatan arsip CSV, *buffering* saat jaringan terputus, dan sinkronisasi HTTP berkala setiap 30 detik.
- **Store-and-Forward Lokal:** Menyimpan riwayat lengkap dan antrean *offline* ke kartu MicroSD agar data tidak hilang saat koneksi ke server terputus.
- **Dashboard Lokal:** Antarmuka web berbasis Node.js Express yang berjalan di `http://localhost:3000`.
- **Pendekatan Biaya Efisien:** Dirancang dengan target anggaran komponen di kisaran ~Rp300.000.

## Perangkat Keras & Pinout
| Komponen | Antarmuka | Pin / Keterangan |
| :--- | :--- | :--- |
| ESP32 DevKit V1 | Main Controller | Onboard LED di `GPIO 2` |
| PZEM-004T v3.0 + Split-Core CT | Sensor Daya AC | Tegangan, arus, daya, dan energi |
| RTC DS3231 | I2C | `SDA=21`, `SCL=22`, `VCC`, `GND` (pakai sisi SCL/SDA/GND/VCC, bukan 32K/SQW) |
| MicroSD Card Adapter | SPI | `CS=5`, `SCK=18`, `MOSI=23`, `MISO=19` (format FAT32) |

## Arsitektur Perangkat Lunak
- **Firmware ESP32:** `sensorTask` (interval 1 detik) terpisah dari alur penyimpanan & pengiriman HTTP (interval 30 detik, ~0,033 baris/detik).
- **File di MicroSD:**
  - `/audit_log_full.csv` — arsip log lengkap.
  - `/buffer_offline.csv` — antrean data saat pengiriman ke server tertunda.
- **Backend & Frontend Lokal:** Node.js + Express melayani API dan halaman dashboard di `http://localhost:3000`.

## Struktur Repositori (Rekomendasi)
```text
.
├── firmware/          # Kode FreeRTOS ESP32 (sensor, RTC, SD, HTTP)
├── server/            # Backend Node.js Express (port 3000)
├── public/            # File dashboard web (HTML, CSS, JS)
└── README.md

```
Menjalankan Dashboard Lokal
1. Masuk ke folder backend/server dan instal dependensi:

```
npm install
```

2. Jalankan server:
```
node server.js
```

3. Buka http://localhost:3000 di browser.
