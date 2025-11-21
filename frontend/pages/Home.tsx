import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Truck, ShieldCheck, Clock, ChevronRight, Package } from 'lucide-react';

const Home: React.FC = () => {
  const [trackingId, setTrackingId] = useState('');
  const navigate = useNavigate();

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingId.trim()) {
      navigate(`/track/${trackingId}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-200 selection:text-orange-900">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 transition-all">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="bg-gradient-to-br from-orange-500 to-red-600 p-2 rounded-lg shadow-sm">
            <Truck className="text-white w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl text-slate-900 tracking-tight">Yalidine</span>
        </div>
        
        <div className="flex items-center gap-3 md:gap-4">
          <button onClick={() => navigate('/admin/dashboard')} className="text-sm font-medium text-slate-500 hover:text-brand-orange transition-colors hidden md:block">Admin Portal</button>
          <button onClick={() => navigate('/operator/register')} className="text-sm font-medium text-slate-500 hover:text-brand-orange transition-colors hidden md:block">Operator Station</button>
          <button onClick={() => navigate('/courier/manifest')} className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2">
            Courier Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 relative overflow-hidden">
        
        {/* Background Accents */}
        <div className="absolute top-20 left-[-10%] w-[500px] h-[500px] bg-orange-200 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-[-10%] w-[500px] h-[500px] bg-blue-200 rounded-full blur-[120px] opacity-20"></div>

        <div className="max-w-4xl w-full text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-sm mb-4">
             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
             <span className="text-xs font-bold text-slate-600 tracking-wide uppercase">Live System Operational</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-[1.1] tracking-tight">
            Next-Gen Logistics for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-red-500 to-orange-600">The Speed of Now</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Experience seamless delivery with AI-optimized routing, real-time RFID verification, and instant tracking updates.
          </p>

          {/* Tracking Input */}
          <div className="max-w-xl mx-auto w-full mt-10">
            <form onSubmit={handleTrack} className="relative flex items-center bg-white rounded-2xl p-2 shadow-2xl shadow-slate-200/50 border border-slate-100 transition-transform focus-within:scale-[1.02]">
              <div className="pl-4 text-slate-400">
                <Package className="w-6 h-6" />
              </div>
              <input
                type="text"
                placeholder="Enter your Parcel ID..."
                className="w-full p-4 text-lg outline-none text-slate-700 placeholder:text-slate-400 bg-transparent font-medium"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
              <button type="button" onClick={handleTrack} className="bg-slate-900 hover:bg-orange-600 text-white px-8 py-3.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-md">
                Track <ChevronRight className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-4 flex justify-center items-center gap-2 text-sm text-slate-400">
                <span>Example ID:</span>
                <button onClick={() => setTrackingId('YL-123456789DZ')} className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600 hover:bg-orange-100 hover:text-orange-600 transition-colors">
                    YL-123456789DZ
                </button>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-32 grid md:grid-cols-3 gap-8 max-w-6xl px-4 w-full">
          {[
            { icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50', title: 'Secure Chain of Custody', desc: 'RFID scanning at every checkpoint ensures 100% package accountability.' },
            { icon: Truck, color: 'text-orange-600', bg: 'bg-orange-50', title: 'Live GPS Fleet', desc: 'Watch your courier move on the map in real-time with precise ETAs.' },
            { icon: Clock, color: 'text-green-600', bg: 'bg-green-50', title: 'AI-Powered Speed', desc: 'Gemini algorithms predict delays and reroute drivers instantly.' }
          ].map((feature, idx) => (
            <div key={idx} className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className={`w-14 h-14 ${feature.bg} rounded-2xl flex items-center justify-center mb-6 ${feature.color}`}>
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-slate-800">{feature.title}</h3>
              <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
      
      <footer className="py-8 text-center text-slate-400 text-sm bg-white border-t border-slate-100">
        <p>&copy; 2024 Yalidine Logistics. Powered by Gemini AI.</p>
      </footer>
    </div>
  );
};

export default Home;