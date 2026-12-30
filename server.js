const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data_log.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Muat riwayat log jika file sudah ada
let logs = [];
if (fs.existsSync(DATA_FILE)) {
  try {
    logs = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    logs = [];
  }
}

// Endpoint penerima data dari ESP32 (Online maupun Sync Susulan)
app.post('/api/energy', (req, res) => {
  const entry = {
    ...req.body,
    received_at: new Date().toISOString()
  };

  logs.push(entry);

  // Urutkan berdasarkan timestamp dari RTC agar data susulan masuk sesuai urutan waktu asli
  logs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  // Batasi maksimal 500 entri terakhir di memori agar tetap ringan
  if (logs.length > 500) {
    logs = logs.slice(logs.length - 500);
  }

  fs.writeFileSync(DATA_FILE, JSON.stringify(logs, null, 2));
  console.log(`[DATA MASUK] ${entry.timestamp} | ${entry.voltage}V | ${entry.power}W`);
  res.status(200).json({ status: 'ok' });
});

// Endpoint untuk diambil oleh halaman dashboard
app.get('/api/logs', (req, res) => {
  res.json(logs);
});

// Endpoint untuk mereset data saat simulasi demo
app.delete('/api/logs', (req, res) => {
  logs = [];
  if (fs.existsSync(DATA_FILE)) fs.unlinkSync(DATA_FILE);
  res.json({ status: 'cleared' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
