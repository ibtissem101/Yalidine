import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, endpoints } from '../services/api';
import { mapBackendParcelToFrontend } from '../utils/mappers';
import { Parcel, ParcelStatus } from '../types';
import { 
  ArrowLeft, 
  Package, 
  MapPin, 
  Calendar, 
  Truck, 
  Box, 
  Clock, 
  Activity, 
  Thermometer, 
  Zap, 
  Lock, 
  Unlock,
  ShieldCheck
} from 'lucide-react';
import LeafletMap from '../components/LeafletMap';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Tracking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'status' | 'smart'>('status');

  useEffect(() => {
    if (id) {
      const fetchParcel = async () => {
        try {
          const data = await api.get<any>(endpoints.parcels.get(id));
          setParcel(mapBackendParcelToFrontend(data));
        } catch (error) {
          console.error("Failed to fetch parcel", error);
          setParcel(null);
        } finally {
          setLoading(false);
        }
      };
      fetchParcel();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-200 border-t-brand-orange"></div>
            <p className="text-slate-500 font-medium">Locating parcel...</p>
        </div>
      </div>
    );
  }

  if (!parcel) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md w-full">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Parcel Not Found</h2>
            <p className="text-slate-500 mb-8">We couldn't find any shipment with the ID <span className="font-mono font-bold text-slate-700">{id}</span>.</p>
            <button onClick={() => navigate('/')} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Return Home
            </button>
        </div>
      </div>
    );
  }

  const currentStatusIndex = [
    ParcelStatus.REGISTERED,
    ParcelStatus.WAREHOUSE_IN,
    ParcelStatus.SORTED,
    ParcelStatus.IN_TRANSIT,
    ParcelStatus.OUT_FOR_DELIVERY,
    ParcelStatus.DELIVERED
  ].indexOf(parcel.status);

  const progress = Math.max(5, (currentStatusIndex / 5) * 100);
  
  const isSealBroken = parcel.telemetry?.some(t => t.is_seal_broken);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12 font-sans">
      <header className="bg-white/80 backdrop-blur border-b border-slate-200 px-4 py-4 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
            <button onClick={() => navigate('/')} className="text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100">
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back</span>
            </button>
            <div className="text-center">
                <h1 className="font-bold text-lg text-slate-800 tracking-tight">Tracking <span className="font-mono text-brand-orange">{parcel.id}</span></h1>
            </div>
            <div className="w-20"></div> 
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
        
        {/* Status Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-10 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <Truck className="w-64 h-64 transform translate-x-10 -translate-y-10" />
            </div>

            <div className="relative z-10">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                                {parcel.status === ParcelStatus.DELIVERED ? 'Completed' : 'In Progress'}
                            </span>
                            <span className="text-slate-400 text-sm">•</span>
                            <span className="text-slate-500 text-sm">Updated 2m ago</span>
                        </div>
                        <h2 className="text-4xl font-extrabold text-slate-900 flex items-center gap-3 tracking-tight">
                            {parcel.status.replace(/_/g, ' ')}
                        </h2>
                    </div>
                    
                    {/* Tabs Switcher */}
                    <div className="bg-slate-100 p-1 rounded-xl flex">
                        <button 
                            onClick={() => setActiveTab('status')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                                activeTab === 'status' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Status & Map
                        </button>
                        <button 
                            onClick={() => setActiveTab('smart')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${
                                activeTab === 'smart' ? 'bg-white text-brand-orange shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <Activity className="w-4 h-4" /> Smart Monitor
                        </button>
                    </div>
                </div>

                {/* Progress Visualization */}
                <div className="relative mb-8 px-2">
                    <div className="h-3 bg-slate-100 rounded-full w-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <div className="absolute top-[-6px] left-0 w-full flex justify-between">
                        {[
                            { s: ParcelStatus.REGISTERED, label: 'Picked Up' },
                            { s: ParcelStatus.IN_TRANSIT, label: 'In Transit' },
                            { s: ParcelStatus.DELIVERED, label: 'Delivered' }
                        ].map((step, idx) => {
                           const stepIndex = [ParcelStatus.REGISTERED, ParcelStatus.IN_TRANSIT, ParcelStatus.DELIVERED].indexOf(step.s);
                           const isCompleted = currentStatusIndex >= stepIndex * 2; 
                           return (
                               <div key={idx} className="flex flex-col items-center transform -translate-x-1/2 first:translate-x-0 last:translate-x-0">
                                   <div className={`h-6 w-6 rounded-full border-[3px] flex items-center justify-center z-10 transition-colors duration-500 ${isCompleted ? 'bg-white border-orange-500' : 'bg-slate-50 border-slate-300'}`}>
                                       {isCompleted && <div className="h-2.5 w-2.5 rounded-full bg-orange-500" />}
                                   </div>
                                   <span className={`text-xs font-bold mt-3 ${isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>{step.label}</span>
                               </div>
                           )
                        })}
                    </div>
                </div>
            </div>
        </div>

        {/* --- TAB: STATUS (Standard) --- */}
        {activeTab === 'status' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <Box className="w-5 h-5 text-brand-orange" /> Shipment Overview
                        </h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <p className="text-xs text-slate-500 uppercase font-bold">Sender</p>
                                <p className="font-bold text-slate-800">{parcel.sender.name}</p>
                                <p className="text-sm text-slate-500">{parcel.sender.address}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-slate-500 uppercase font-bold">Recipient</p>
                                <p className="font-bold text-slate-800">{parcel.recipient.name}</p>
                                <p className="text-sm text-slate-500">{parcel.recipient.address}</p>
                            </div>
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-3 gap-4">
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Weight</p>
                                <p className="font-medium text-slate-800">{parcel.details.weight} kg</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Dims</p>
                                <p className="font-medium text-slate-800">{parcel.details.dimensions}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">COD</p>
                                <p className="font-bold text-brand-orange">{parcel.details.codAmount.toLocaleString()} DZD</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-brand-orange" /> Event History
                        </h3>
                        <div className="relative pl-4 border-l-2 border-slate-100 space-y-8 py-2">
                            {parcel.history.map((event, idx) => (
                                <div key={event.id} className="relative group">
                                    <div className={`absolute -left-[23px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm transition-colors ${idx === 0 ? 'bg-brand-orange ring-4 ring-orange-100' : 'bg-slate-300'}`}></div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                                        <div>
                                            <p className={`font-bold text-sm ${idx === 0 ? 'text-slate-900' : 'text-slate-600'}`}>{event.status.replace(/_/g, ' ')}</p>
                                            <p className="text-sm text-slate-500">{event.description}</p>
                                            <div className="flex items-center gap-1 mt-1 text-xs font-medium text-slate-400">
                                                <MapPin className="w-3 h-3" /> {event.location}
                                            </div>
                                        </div>
                                        <span className="text-xs font-mono text-slate-400 whitespace-nowrap bg-slate-50 px-2 py-1 rounded self-start">
                                            {new Date(event.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-[500px] sticky top-24">
                        <LeafletMap 
                            center={[parcel.currentLocation.lat, parcel.currentLocation.lng]} 
                            zoom={13}
                            markers={[{ lat: parcel.currentLocation.lat, lng: parcel.currentLocation.lng, title: "Current Location", type: 'courier' }]}
                        />
                        <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-100 shadow-lg z-10">
                            <div className="flex items-center gap-3">
                                <div className="bg-orange-100 p-2 rounded-full">
                                    <MapPin className="w-5 h-5 text-brand-orange" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 font-bold uppercase">Current Location</p>
                                    <p className="font-bold text-slate-800 text-sm">{parcel.currentLocation.name}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- TAB: SMART IOT (Hackathon Feature) --- */}
        {activeTab === 'smart' && (
            <div className="animate-in fade-in slide-in-from-right-4 space-y-6">
                
                {/* Security & Trust Score Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Digital Seal */}
                    <div className={`p-6 rounded-2xl border shadow-sm flex items-center gap-4 ${isSealBroken ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                         <div className={`p-3 rounded-full ${isSealBroken ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                             {isSealBroken ? <Unlock className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
                         </div>
                         <div>
                             <p className={`text-xs font-bold uppercase ${isSealBroken ? 'text-red-600' : 'text-emerald-600'}`}>Digital Smart Seal</p>
                             <h3 className={`text-2xl font-black ${isSealBroken ? 'text-red-800' : 'text-emerald-800'}`}>
                                 {isSealBroken ? 'TAMPERED' : 'SECURE'}
                             </h3>
                             <p className="text-xs text-slate-500 mt-1">
                                 {isSealBroken ? 'Light detected inside package!' : 'Circuit continuity intact.'}
                             </p>
                         </div>
                    </div>

                    {/* Trust Score */}
                    <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center gap-4">
                         <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                             <ShieldCheck className="w-8 h-8" />
                         </div>
                         <div>
                             <p className="text-xs font-bold uppercase text-blue-600">Trust Score</p>
                             <h3 className="text-2xl font-black text-slate-800">98/100</h3>
                             <p className="text-xs text-slate-500 mt-1">Based on sensor data & handling.</p>
                         </div>
                    </div>
                    
                    {/* Last Sync */}
                    <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center gap-4">
                         <div className="p-3 rounded-full bg-orange-50 text-brand-orange">
                             <Activity className="w-8 h-8" />
                         </div>
                         <div>
                             <p className="text-xs font-bold uppercase text-brand-orange">IoT Telemetry</p>
                             <h3 className="text-xl font-black text-slate-800">Active</h3>
                             <p className="text-xs text-slate-500 mt-1">Updating every 5 mins via 4G.</p>
                         </div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Temperature Chart */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-80 flex flex-col">
                         <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                             <Thermometer className="w-5 h-5 text-orange-500" /> Temperature History (°C)
                         </h3>
                         <div className="flex-1 w-full">
                            {parcel.telemetry && parcel.telemetry.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={parcel.telemetry}>
                                        <defs>
                                            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                                                <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="timestamp" tickFormatter={(t) => new Date(t).getHours() + 'h'} tick={{fontSize: 10}} />
                                        <YAxis domain={[10, 40]} tick={{fontSize: 10}} />
                                        <Tooltip contentStyle={{borderRadius: '12px'}} />
                                        <Area type="monotone" dataKey="temperature" stroke="#f97316" fillOpacity={1} fill="url(#colorTemp)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm">No temperature data available</div>
                            )}
                         </div>
                    </div>

                    {/* Shock/G-Force Chart */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-80 flex flex-col">
                         <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                             <Zap className="w-5 h-5 text-purple-500" /> Impact/Shock Events (G-Force)
                         </h3>
                         <div className="flex-1 w-full">
                             {parcel.telemetry && parcel.telemetry.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={parcel.telemetry}>
                                        <XAxis dataKey="timestamp" tickFormatter={(t) => new Date(t).getHours() + 'h'} tick={{fontSize: 10}} />
                                        <YAxis hide />
                                        <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px'}} />
                                        <Bar dataKey="shock_g" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                             ) : (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm">No shock data available</div>
                             )}
                         </div>
                    </div>
                </div>

            </div>
        )}

      </main>
    </div>
  );
};

export default Tracking;