from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np

app = FastAPI(title="PLTA Intelligence API")

# Izinkan React (Frontend) untuk berkomunikasi dengan API Python ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Struktur Data Input dari Frontend
class SimulationInput(BaseModel):
    h: float          # Tinggi Jatuh Air (meter)
    q: float          # Debit Air (m3/s)
    efficiency: float # Efisiensi (%)

# Endpoint Utama untuk Menjalankan Simulasi
@app.post("/api/simulate")
def run_simulation(data: SimulationInput):
    # Konstanta Fisika
    RHO = 1000  # Massa jenis air (kg/m^3)
    G = 9.81    # Gravitasi (m/s^2)
    ETA = data.efficiency / 100.0 # Konversi persen ke desimal
    
    # Fungsi penghitung Daya (Output dalam Megawatt)
    def calculate_power_mw(flow_q):
        power_watts = RHO * G * flow_q * data.h * ETA
        return power_watts / 1_000_000

    # ==========================================
    # 1. ENGINE FORECASTING (Linear Trend Pendek)
    # ==========================================
    # Memproyeksikan debit air 6 bulan ke depan (skenario penurunan trend perlahan)
    forecast_results = []
    months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    for i, month in enumerate(months):
        # Asumsi linear trend: debit terkoreksi -1.5% setiap bulannya 
        projected_q = data.q * (1 - (i * 0.015))
        forecast_results.append({
            "time": month,
            "power": round(calculate_power_mw(projected_q), 2)
        })

    # ==========================================
    # 2. ENGINE MONTE CARLO (1.000 Iterasi)
    # ==========================================
    # Simulasi ketidakpastian debit air (Distribusi Normal)
    np.random.seed(42) # Seed agar hasil konsisten saat demo
    
    # Menghasilkan 1000 skenario debit air dengan standar deviasi 15% dari input awal
    simulated_q_arrays = np.random.normal(loc=data.q, scale=data.q * 0.15, size=1000)
    
    # Kalkulasi daya untuk ke-1000 skenario tersebut
    simulated_power_mw = [calculate_power_mw(q) for q in simulated_q_arrays]
    
    # Mengambil nilai persentil distribusi untuk digambar di grafik kurva React
    percentiles = [10, 30, 50, 70, 90]
    monte_carlo_results = []
    
    for p in percentiles:
        val = np.percentile(simulated_power_mw, p)
        monte_carlo_results.append({
            "prob": f"{p}%",
            "value": round(val, 2)
        })

    # Mengembalikan hasil akhir ke Frontend
    return {
        "status": "success",
        "base_power_mw": round(calculate_power_mw(data.q), 2),
        "forecast_data": forecast_results,
        "monte_carlo_data": monte_carlo_results
    }