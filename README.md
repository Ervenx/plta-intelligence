# PLTA Intelligence: Simulation System

**Demo:** https://plta-intelligence.vercel.app

![Tampilan halaman utama PLTA Intelligence](docs/screenshot.png)

Proyek ini merupakan sistem simulator Digital Twin berbasis web untuk memodelkan, memprediksi kapasitas daya hidrolika, serta menganalisis risiko operasional Pembangkit Listrik Tenaga Air (PLTA).

## Tech Stack
- Frontend: React.js, Vite, Tailwind CSS, Recharts, Three.js (React Three Fiber)
- Backend: Python, FastAPI, NumPy, Uvicorn
- Deployment: Vercel

## Landasan Teori & Referensi
1. **Makalah Kelompok:** Mengimplementasikan Arsitektur Pemodelan Sistem, Modul Peramalan (Forecasting), dan Manajemen Risiko Stokastik Monte Carlo (1.000 Iterasi) sesuai rancangan tugas kuliah.
2. **Paper Jurnal Internasional:** Mengacu pada studi kasus *Variable Speed Operation* pada Turbin Francis oleh Bortoni et al. (2019) untuk validasi parameter operasional teknis (Head, Flow, Efisiensi).

## Struktur Proyek
```
api/
  simulate.py        Perhitungan daya, forecasting, dan Monte Carlo (FastAPI)
  requirements.txt   Dependency Python
frontend/
  src/App.jsx        Halaman utama: input, model 3D, dan grafik
  public/models/     Model 3D turbin
vercel.json          Konfigurasi deployment
```

## Cara Menjalankan Proyek
Kebutuhan: Python 3.11 atau lebih baru, dan Node.js 22.13 atau lebih baru.

Ambil kodenya:

```bash
git clone https://github.com/Ervenx/plta-intelligence.git
cd plta-intelligence
```

**1. Backend** (terminal pertama, dari folder utama proyek)

```bash
python -m venv venv
venv\Scripts\activate
pip install -r api/requirements.txt
uvicorn api.simulate:app --reload
```

Di macOS atau Linux, ganti baris kedua dengan `source venv/bin/activate`. API berjalan di http://127.0.0.1:8000, dan dokumentasinya bisa dibuka di http://127.0.0.1:8000/docs.

**2. Frontend** (terminal kedua, dari folder utama proyek)

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173. Request ke `/api` otomatis diteruskan ke backend, jadi pastikan backend sudah menyala sebelum menjalankan simulasi.
