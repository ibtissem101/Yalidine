
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api, endpoints } from '../../services/api';
import { mapBackendParcelToFrontend } from '../../utils/mappers';
import { Parcel, ParcelStatus } from '../../types';
import { 
  Truck, 
  MapPin, 
  Phone, 
  Navigation, 
  CheckCircle2, 
  Clock, 
  Package,
  History,
  Calendar,
  Banknote
} from 'lucide-react';

const CourierManifest: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [manifest, setManifest] = useState<Parcel[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchManifest = async () => {
      try {
        const data = await api.get<any[]>(endpoints.parcels.list);
        const mapped = data.map(mapBackendParcelToFrontend);
        // For demo purposes, showing all parcels or you could filter by courierId
        // const myRoute = mapped.filter(p => p.courierId === 'COU-001');
        setManifest(mapped);
      } catch (error) {
        console.error("Failed to fetch manifest", error);
      }
    };
    fetchManifest();
  }, []);

  const pending = manifest.filter(p => p.status !== ParcelStatus.DELIVERED && p.status !== ParcelStatus.FAILED);
  const completed = manifest.filter(p => p.status === ParcelStatus.DELIVERED || p.status === ParcelStatus.FAILED);

  return (
    <Layout role="courier" title="My Route">
      <div className="max-w-2xl mx-auto pb-20">
        
        {/* Tabs */}
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200 mb-6">
            <button 
                onClick={() => setActiveTab('active')}
                className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    activeTab === 'active' 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
            >
                <Truck className="w-4 h-4" /> Active Route ({pending.length})
            </button>
            <button 
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    activeTab === 'history' 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
            >
                <History className="w-4 h-4" /> History ({completed.length})
            </button>
        </div>

        {/* --- ACTIVE ROUTE TAB --- */}
        {activeTab === 'active' && (
            <div className="space-y-6">
                {/* Header Summary */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 shadow-xl shadow-slate-200/50">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Current Run</p>
                        <h2 className="text-2xl font-black">Route #402B</h2>
                    </div>
                    <div className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-full text-xs font-bold text-green-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> In Progress
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 border-t border-slate-700/50 pt-4">
                    <div>
                        <p className="text-xs text-slate-400 uppercase font-bold">Pending</p>
                        <p className="text-3xl font-black">{pending.length}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400 uppercase font-bold">Estimated Finish</p>
                        <p className="text-3xl font-black text-brand-orange">17:30</p>
                    </div>
                </div>
                </div>

                {/* Stops List */}
                <div className="space-y-4">
                    {pending.length > 0 && <h3 className="font-bold text-slate-800 px-2 text-sm uppercase tracking-wider">Priority Delivery Sequence</h3>}
                    
                    {pending.map((parcel, index) => (
                        <div 
                        key={parcel.id}
                        onClick={() => navigate(`/courier/deliver/${parcel.id}`)} 
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm active:scale-95 transition-transform cursor-pointer relative overflow-hidden group"
                        >
                        {/* Route Sequence Number */}
                        <div className="absolute top-0 left-0 bg-slate-100 px-3 py-1 rounded-br-xl text-xs font-bold text-slate-600 border-r border-b border-slate-200">
                            Stop #{index + 1}
                        </div>

                        <div className="flex justify-between items-start mt-4 mb-3">
                            <div>
                                <h4 className="font-bold text-lg text-slate-900 group-hover:text-brand-orange transition-colors">{parcel.recipient.name}</h4>
                                <div className="flex items-start gap-2 text-slate-500 mt-1">
                                    <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-brand-orange" />
                                    <p className="text-sm leading-tight">{parcel.recipient.address}</p>
                                </div>
                            </div>
                            {parcel.details.codAmount > 0 && (
                                <div className="bg-orange-50 text-orange-700 px-2 py-1 rounded-lg text-xs font-bold flex flex-col items-end">
                                    <span>COD</span>
                                    <span>{parcel.details.codAmount} DZD</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 mt-4">
                            <button className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors" onClick={(e) => e.stopPropagation()}>
                                <Phone className="w-4 h-4" /> Call
                            </button>
                            <button className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-md" onClick={(e) => e.stopPropagation()}>
                                <Navigation className="w-4 h-4" /> Navigate
                            </button>
                        </div>
                        </div>
                    ))}
                    
                    {pending.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
                            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle2 className="w-10 h-10 text-green-500" />
                            </div>
                            <h3 className="text-xl font-black text-slate-800">You're All Done!</h3>
                            <p className="text-sm text-slate-500 mt-1">No pending deliveries for today.</p>
                            <button onClick={() => setActiveTab('history')} className="mt-6 text-brand-orange font-bold text-sm hover:underline">
                                View Completed Jobs
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* --- HISTORY TAB --- */}
        {activeTab === 'history' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                
                {/* History Summary */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                     <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                         <p className="text-xs font-bold text-slate-400 uppercase">Total Delivered</p>
                         <p className="text-2xl font-black text-slate-900">{completed.length}</p>
                     </div>
                     <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                         <p className="text-xs font-bold text-slate-400 uppercase">COD Collected</p>
                         <p className="text-2xl font-black text-green-600">
                             {completed.reduce((sum, p) => sum + (p.status === ParcelStatus.DELIVERED ? p.details.codAmount : 0), 0)} <span className="text-xs text-slate-400">DZD</span>
                         </p>
                     </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-2 mb-4 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase px-2">Today's Log</span>
                    <Calendar className="w-4 h-4 text-slate-400" />
                </div>

                {completed.map(parcel => (
                    <div key={parcel.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
                        <div>
                            <p className="font-bold text-slate-800">{parcel.recipient.name}</p>
                            <div className="flex items-center gap-2 text-xs mt-1">
                                <span className="font-mono text-slate-400">{parcel.id}</span>
                                <span className="text-slate-300">•</span>
                                <span className="text-slate-500">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            {parcel.status === ParcelStatus.DELIVERED ? (
                                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded flex items-center gap-1 mb-1">
                                    <CheckCircle2 className="w-3 h-3" /> Delivered
                                </span>
                            ) : (
                                <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded flex items-center gap-1 mb-1">
                                    Failed
                                </span>
                            )}
                            {parcel.details.codAmount > 0 && parcel.status === ParcelStatus.DELIVERED && (
                                <div className="flex items-center justify-end gap-1 text-xs font-bold text-slate-600">
                                    <Banknote className="w-3 h-3 text-green-600" />
                                    {parcel.details.codAmount}
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {completed.length === 0 && (
                     <div className="text-center py-12 opacity-50">
                         <History className="w-12 h-12 mx-auto mb-2" />
                         <p className="font-bold">No history yet</p>
                     </div>
                )}
            </div>
        )}

      </div>
    </Layout>
  );
};

export default CourierManifest;
