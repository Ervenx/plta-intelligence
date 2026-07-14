import React, { useState, Suspense } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Zap, Settings, Play, Database, BarChart3, ArrowRight, Loader2, Lightbulb, AlertTriangle } from 'lucide-react';
import { FaFan } from 'react-icons/fa6'; 

// --- IMPORT LIBRARY 3D ---
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html } from '@react-three/drei';

// --- KOMPONEN 3D MODEL ---
function PLTAModel() {
  const { scene } = useGLTF('/models/turbin_mini.glb');
  return <primitive object={scene} scale={1.5} position={[0, -1, 0]} />;
}

// --- KOMPONEN LOADING 3D ---
function CanvasLoader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center text-[#0070F3] bg-white/90 p-4 rounded-xl shadow-lg backdrop-blur-sm border border-blue-50">
        <Loader2 className="w-8 h-8 animate-spin mb-2" />
        <span className="text-sm font-bold whitespace-nowrap">Memuat Aset 3D...</span>
      </div>
    </Html>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  // STATE INPUT PARAMETER
  const [head, setHead] = useState(40);
  const [flow, setFlow] = useState(120);
  const [efficiency, setEfficiency] = useState(85);

  // STATE OUTPUT DARI PYTHON
  const [basePower, setBasePower] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [monteCarloData, setMonteCarloData] = useState([]);

  // FUNGSI UNTUK MERANGKAI KESIMPULAN TEKS (AI INSIGHT)
  const generateInsightText = () => {
    if (!basePower || monteCarloData.length === 0) return null;

    const worstCase = monteCarloData[0].value; 
    const bestCase = monteCarloData[monteCarloData.length - 1].value;

    if (head < 30 || efficiency < 80) {
      return {
        type: 'warning',
        title: 'Peringatan Operasional (Kondisi Kritis)',
        text: `Berdasarkan simulasi, sistem mendeteksi penurunan performa akibat Head yang rendah (${head} m) atau efisiensi yang kurang optimal. Estimasi daya saat ini anjlok ke angka ${basePower} MW. Simulasi Monte Carlo menunjukkan probabilitas 10% (skenario kemarau/terburuk) daya dapat menyusut hingga ${worstCase} MW. Disarankan untuk memantau elevasi waduk dan melakukan inspeksi kavitasi pada turbin.`
      };
    } else {
      return {
        type: 'optimal',
        title: 'Status Operasional Optimal',
        text: `Sistem beroperasi pada parameter yang sangat baik dengan estimasi daya dasar sebesar ${basePower} MW. Hasil peramalan (Forecasting) menunjukkan tren yang stabil. Berdasarkan 1.000 iterasi Monte Carlo, probabilitas 90% menjamin bahwa pasokan daya tidak akan turun di bawah ${worstCase} MW, dan memiliki potensi puncak hingga ${bestCase} MW jika debit air melimpah. Tidak ada tindakan korektif mendesak yang diperlukan.`
      };
    }
  };

  const insight = generateInsightText(); // Menyimpan hasil fungsi agar lebih efisien dipanggil di UI

  const handleRunSimulation = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ h: head, q: flow, efficiency: efficiency }),
      });

      if (!response.ok) throw new Error("Gagal mengambil data dari server");

      const data = await response.json();

      if (data.status === "success") {
        setBasePower(data.base_power_mw);
        setForecastData(data.forecast_data);
        setMonteCarloData(data.monte_carlo_data);
        setHasRun(true);
        
        setTimeout(() => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }, 300);
      }
    } catch (error) {
      console.error(error);
      alert("Gagal terhubung ke Backend! Pastikan server Python (Uvicorn) sudah menyala.");
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToSetup = () => {
    document.getElementById('setup-section').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-[#151515] selection:bg-[#0070F3] selection:text-white pb-20" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      
      {/* NAVBAR */}
      <nav className="bg-white border-b border-gray-100 fixed w-full top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-[#0070F3] p-1.5 rounded-md shadow-sm flex items-center justify-center">
              <FaFan className="w-5 h-5 text-white animate-[spin_3s_linear_infinite]" />
            </div>
            <div className="flex flex-col leading-tight">
              <h1 className="text-[17px] font-bold text-[#0070F3]">PLTA Intelligence</h1>
              <span className="text-[11px] text-gray-500 font-semibold tracking-wide">Forecasting & Monte Carlo</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-gray-600">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0070F3]"></span>
              <span>Hydro Core</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
              <span>Intelligence Layer</span>
            </div>
            <div className="px-3 py-1 bg-gray-50 rounded-md text-gray-500 border border-gray-200 text-xs">
              v1.0
            </div>
          </div>
        </div>
      </nav>

      {/* SECTION 1: HERO */}
      <section className="pt-32 lg:pt-40 pb-20 px-6 max-w-[1400px] mx-auto min-h-[90vh] flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* KOLOM KIRI (Teks) */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F59E0B] border border-orange-400 shadow-sm mb-6 lg:mb-8">
              <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
              <span className="text-[11px] font-bold text-white tracking-wider uppercase">Simulasi Pemodelan PLTA • v1.0 — Single Page App</span>
            </div>
            
            <h1 className="text-[4rem] lg:text-[4.5rem] font-black tracking-tighter text-[#151515] mb-2 leading-[1.05]">
              PLTA <span className="italic text-[#0070F3] font-bold tracking-normal pr-2" style={{ fontFamily: "'Playfair Display', serif" }}>Intelligence</span><br />
              Forecasting &<br />
              Monte Carlo
            </h1>
            
            <h2 className="text-[#F59E0B] font-bold text-3xl lg:text-4xl tracking-tight mb-6">
              Simulation System
            </h2>
            
            <p className="text-xl lg:text-2xl text-gray-500 max-w-xl mb-10 font-medium leading-relaxed">
              Satu halaman, tiga section. Masukkan data debit air, jalankan <span className="font-bold text-[#0070F3]">forecasting</span> + <span className="font-bold text-[#F59E0B]">Monte Carlo</span>, dan dapatkan KPI daya megawatt serta rekomendasi operasional secara instan.
            </p>
            
            <button 
              onClick={scrollToSetup}
              className="px-8 py-3.5 bg-[#0070F3] text-white rounded-xl font-bold text-lg hover:bg-[#005bb5] transition-all shadow-[0_8px_20px_-6px_rgba(0,112,243,0.5)] flex items-center justify-center gap-3 group"
            >
              Mulai Simulasi <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* KOLOM KANAN (Gambar Bendungan Melayang) */}
          <div className="lg:col-span-6 relative h-[400px] lg:h-[500px] w-full flex items-center justify-end">
            <div className="relative w-full lg:w-[90%] h-full max-h-[400px] bg-gray-100 rounded-[2rem] overflow-hidden shadow-2xl z-10 border border-gray-200 ml-auto">
              <img 
                src="https://fatek.umsu.ac.id/wp-content/uploads/2023/08/apa-itu-pembangkit-listrik-tenaga-air.jpg" 
                alt="Bendungan PLTA" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              <div className="absolute bottom-6 right-6 flex flex-col gap-3 items-end">
                <div className="bg-white/20 backdrop-blur-md border border-white/30 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span> Monte Carlo • 1.000×
                </div>
                <div className="bg-white/20 backdrop-blur-md border border-white/30 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg">
                  <span className="text-[#F59E0B]">★</span> Forecasting Live
                </div>
              </div>
            </div>

            <div className="absolute top-8 left-0 lg:left-4 z-20 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
              <p className="text-[10px] font-extrabold text-gray-400 tracking-widest uppercase mb-1">Forecast Horizon</p>
              <p className="text-sm font-bold text-gray-800"><span className="text-[#F59E0B]">6 Bulan</span> • CI 90%</p>
            </div>

            <div className="absolute -bottom-6 left-4 lg:-left-8 z-30 bg-white p-6 rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.2)] border border-gray-100 w-[280px] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500">
              <div className="flex justify-between items-center mb-4">
                <p className="text-[10px] font-extrabold text-gray-400 tracking-widest uppercase">Estimasi Daya Dasar</p>
                <span className="bg-[#e6f3fc] text-[#0070F3] text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                  ▲ Live
                </span>
              </div>
              <div className="flex items-baseline gap-1 mb-6">
                <h3 className="text-4xl font-black text-[#0070F3] tracking-tighter">
                  {basePower ? basePower : "41.1"}
                </h3>
                <span className="text-sm font-bold text-gray-500">MW</span>
              </div>
              <div className="w-full h-12 flex items-end">
                <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
                  <path d="M0,20 Q10,15 20,22 T40,18 T60,25 T80,10" fill="none" stroke="#0070F3" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M80,10 L90,12 L100,8" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* PILL/BADGES BAGIAN BAWAH HERO */}
        <div className="flex flex-wrap justify-start lg:justify-center gap-3 lg:gap-4 mt-20 pt-8 border-t border-gray-100">
          <span className="px-5 py-2 rounded-full border border-[#0070F3]/20 bg-[#e6f3fc] text-[#0070F3] text-xs font-bold">Linear & Seasonal Forecasting</span>
          <span className="px-5 py-2 rounded-full border border-[#F59E0B]/20 bg-[#fff4e0] text-[#F59E0B] text-xs font-bold">1.000+ Monte Carlo Iterations</span>
          <span className="px-5 py-2 rounded-full border border-[#0070F3]/20 bg-[#e6f3fc] text-[#0070F3] text-xs font-bold">Power Equation P = ρ·g·Q·H·η</span>
          <span className="px-5 py-2 rounded-full border border-[#F59E0B]/20 bg-[#fff4e0] text-[#F59E0B] text-xs font-bold">Schematic PLTA Viewer</span>
          <span className="px-5 py-2 rounded-full border border-[#0070F3]/20 bg-[#e6f3fc] text-[#0070F3] text-xs font-bold">AI Operational Recommendation</span>
        </div>
      </section>

      {/* SECTION 2: DIGITAL TWIN & INPUT */}
      <section id="setup-section" className="py-24 px-6 bg-[#F8FAFC] border-y border-gray-200">
        <div className="max-w-[1400px] mx-auto space-y-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-4 text-[#151515] tracking-tight">Konfigurasi Digital Twin</h2>
            <p className="text-lg text-gray-500 font-medium">Tinjau struktur aset 3D bendungan dan masukkan parameter operasional terkini.</p>
          </div>

          <div className="w-full h-[500px] bg-white border border-gray-200 rounded-3xl relative overflow-hidden shadow-sm group cursor-move">
            <div className="absolute top-6 left-6 flex gap-2 z-10 pointer-events-none">
              <span className="bg-[#e6f3fc] text-xs font-bold px-4 py-2 rounded-lg text-[#0070F3] shadow-sm border border-blue-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0070F3] animate-pulse"></span>
                Interactive 3D Scene
              </span>
            </div>
            {/* CANVAS OPTIMASI */}
            <Canvas dpr={1} camera={{ position: [8, 5, 8], fov: 45 }}>
              <color attach="background" args={['#ffffff']} />
              <ambientLight intensity={0.8} />
              <directionalLight position={[10, 10, 5]} intensity={1.5} />
              <Suspense fallback={<CanvasLoader />}>
                <PLTAModel />
              </Suspense>
              <OrbitControls autoRotate autoRotateSpeed={0.5} enableZoom={true} makeDefault />
            </Canvas>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-8 md:p-10 shadow-lg relative z-30 transform -translate-y-6">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-100 pb-6">
              <div className="p-2 bg-[#fff4e0] rounded-lg"><Settings className="w-6 h-6 text-[#F59E0B]" /></div>
              <h3 className="text-2xl font-bold text-[#151515]">Input Parameter Engine</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
              <div className="group">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Tinggi Jatuh Air (H)</label>
                <div className="relative">
                  <input type="number" value={head} onChange={(e) => setHead(Number(e.target.value))} className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl pl-5 pr-12 py-4 font-bold text-xl text-[#151515] focus:ring-2 focus:ring-[#0070F3] focus:border-[#0070F3] focus:outline-none transition-all shadow-inner" />
                  <span className="absolute right-5 top-4 text-gray-400 text-sm font-bold">m</span>
                </div>
              </div>
              <div className="group">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Debit Air (Q)</label>
                <div className="relative">
                  <input type="number" value={flow} onChange={(e) => setFlow(Number(e.target.value))} className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl pl-5 pr-12 py-4 font-bold text-xl text-[#151515] focus:ring-2 focus:ring-[#0070F3] focus:border-[#0070F3] focus:outline-none transition-all shadow-inner" />
                  <span className="absolute right-5 top-4 text-gray-400 text-sm font-bold">m³/s</span>
                </div>
              </div>
              <div className="group">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Efisiensi Sistem (η)</label>
                <div className="relative">
                  <input type="number" value={efficiency} onChange={(e) => setEfficiency(Number(e.target.value))} className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl pl-5 pr-12 py-4 font-bold text-xl text-[#151515] focus:ring-2 focus:ring-[#0070F3] focus:border-[#0070F3] focus:outline-none transition-all shadow-inner" />
                  <span className="absolute right-5 top-4 text-gray-400 text-sm font-bold">%</span>
                </div>
              </div>
            </div>
            <button onClick={handleRunSimulation} disabled={isLoading} className={`w-full md:w-auto md:px-16 py-4 rounded-xl font-bold text-white text-lg flex justify-center items-center gap-3 transition-all shadow-md mx-auto ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#F59E0B] hover:bg-[#d98a09] hover:shadow-xl hover:-translate-y-0.5 active:scale-95'}`}>
              {isLoading ? <><div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div> Mengkalkulasi Data API...</> : <><Play className="w-5 h-5 fill-current" /> Jalankan Engine Simulasi</>}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 3: HASIL SIMULASI & AI INSIGHT */}
      <section className="py-24 px-6 min-h-[70vh] bg-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl md:text-4xl font-black flex items-center gap-4 text-[#151515] tracking-tight">
              <Activity className="w-8 h-8 text-[#0070F3]" /> Output Intelligence
            </h2>
          </div>
          {!hasRun ? (
            <div className="w-full border-2 border-dashed border-gray-200 rounded-3xl p-16 md:p-24 flex flex-col items-center justify-center text-center bg-[#F8FAFC]">
              <div className="bg-white p-5 rounded-full shadow-sm border border-gray-100 mb-6"><BarChart3 className="w-10 h-10 text-gray-300" /></div>
              <h3 className="text-2xl font-bold text-[#151515] mb-3">Belum Ada Visualisasi Data</h3>
              <p className="text-lg text-gray-500 max-w-xl font-medium">Tinjau parameter historis dan klik "Jalankan Engine Simulasi" untuk merender grafik prediksi.</p>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* GRAFIK FORECASTING */}
                <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow">
                  <div className="flex items-start justify-between mb-8">
                    <div><h3 className="text-xl font-bold text-[#151515]">Forecasting Daya Output</h3><p className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Estimasi Tren 6 Bulan</p></div>
                    <span className="bg-[#e6f3fc] text-[#0070F3] text-xs font-bold px-3 py-1.5 rounded-lg">Regresi Linier</span>
                  </div>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={forecastData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#a0aec0', fontSize: 13, fontWeight: 700}} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#a0aec0', fontSize: 13, fontWeight: 700}} />
                        <Tooltip cursor={{stroke: '#e2e8f0'}} contentStyle={{ borderRadius: '12px', border: '1px solid #f0f0f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', fontWeight: 'bold' }} />
                        <Line type="monotone" dataKey="power" stroke="#0070F3" strokeWidth={4} dot={{ r: 5, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 8, fill: '#F59E0B', stroke: '#fff' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                {/* GRAFIK MONTE CARLO */}
                <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow">
                  <div className="flex items-start justify-between mb-8">
                    <div><h3 className="text-xl font-bold text-[#151515]">Monte Carlo Probability</h3><p className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Distribusi Peluang Daya</p></div>
                    <span className="bg-[#fff4e0] text-[#F59E0B] text-xs font-bold px-3 py-1.5 rounded-lg">1.000 Iterasi</span>
                  </div>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monteCarloData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="prob" axisLine={false} tickLine={false} tick={{fill: '#a0aec0', fontSize: 13, fontWeight: 700}} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#a0aec0', fontSize: 13, fontWeight: 700}} />
                        <Tooltip cursor={{stroke: '#e2e8f0'}} contentStyle={{ borderRadius: '12px', border: '1px solid #f0f0f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', fontWeight: 'bold' }} />
                        <Area type="monotone" dataKey="value" stroke="#F59E0B" strokeWidth={4} fillOpacity={0.15} fill="#F59E0B" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* FITUR BARU: AI OPERATIONAL INSIGHT (WARNA SESUAI PRD) */}
              {insight && (
                <div className={`p-8 rounded-3xl border flex gap-5 items-start shadow-sm mt-4 transition-all duration-500 ${insight.type === 'warning' ? 'bg-[#fff4e0] border-[#F59E0B]/30' : 'bg-[#e6f3fc] border-[#0070F3]/30'}`}>
                  
                  <div className={`p-4 rounded-2xl flex-shrink-0 ${insight.type === 'warning' ? 'bg-[#F59E0B]/20 text-[#F59E0B]' : 'bg-[#0070F3]/20 text-[#0070F3]'}`}>
                    {insight.type === 'warning' ? <AlertTriangle className="w-8 h-8" /> : <Lightbulb className="w-8 h-8" />}
                  </div>
                  
                  <div>
                    <h4 className={`text-xl font-black mb-3 tracking-tight ${insight.type === 'warning' ? 'text-[#F59E0B]' : 'text-[#0070F3]'}`}>
                      {insight.title}
                    </h4>
                    <p className="text-gray-600 font-medium leading-relaxed text-lg">
                      {insight.text}
                    </p>
                  </div>
                  
                </div>
              )}

            </div>
          )}
        </div>
      </section>
    </div>
  );
}