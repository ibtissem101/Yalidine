import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api, endpoints } from '../../services/api';
import { mapBackendCourierToFrontend } from '../../utils/mappers';
import { Courier } from '../../types';
import { 
  Phone, 
  MessageSquare, 
  Truck, 
  MapPin, 
  Battery, 
  Signal, 
  MoreHorizontal,
  Search,
  Filter
} from 'lucide-react';

const FleetManagement: React.FC = () => {
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCouriers = async () => {
      try {
        const data = await api.get<any[]>(endpoints.couriers.list);
        setCouriers(data.map(mapBackendCourierToFrontend));
      } catch (error) {
        console.error("Failed to fetch couriers", error);
      }
    };
    fetchCouriers();
  }, []);

  const filteredCouriers = couriers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.vehicleId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout role="operator" title="Fleet Management">
      <div className="space-y-6">
        
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative w-full md:w-96 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search courier name or vehicle ID..." 
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="flex gap-2">
                <button className="px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-colors">
                    + Add Courier
                </button>
                <button className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500">
                    <Filter className="w-4 h-4" />
                </button>
            </div>
        </div>

        {/* Courier Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCouriers.map((courier, idx) => (
                <div key={courier.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                    
                    {/* Card Header */}
                    <div className="p-5 border-b border-slate-50 bg-slate-50/30 flex justify-between items-start">
                        <div className="flex gap-3">
                            <div className="relative">
                                <div className="w-12 h-12 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${courier.name}`} alt={courier.name} />
                                </div>
                                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${courier.status === 'ACTIVE' ? 'bg-green-500' : 'bg-slate-400'}`}>
                                    {courier.status === 'ACTIVE' && <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>}
                                </div>
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg leading-tight">{courier.name}</h3>
                                <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {courier.id}</p>
                            </div>
                        </div>
                        <button className="text-slate-400 hover:text-slate-600">
                            <MoreHorizontal className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-4">
                        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="p-2 bg-white rounded-lg shadow-sm">
                                <Truck className="w-5 h-5 text-brand-orange" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">Vehicle</p>
                                <p className="font-bold text-slate-700 text-sm">{courier.vehicleId}</p>
                            </div>
                            <div className="ml-auto flex gap-2">
                                 <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                     <Battery className="w-3 h-3" /> 85%
                                 </div>
                                 <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                     <Signal className="w-3 h-3" /> 4G
                                 </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 text-slate-500 mb-1">
                                <MapPin className="w-3.5 h-3.5" />
                                <span className="text-xs font-bold uppercase">Current Location</span>
                            </div>
                            <p className="text-sm font-medium text-slate-800 truncate">
                                Lat: {courier.currentLocation.lat.toFixed(4)}, Lng: {courier.currentLocation.lng.toFixed(4)}
                            </p>
                            <p className="text-xs text-slate-400">Updated 2 mins ago</p>
                        </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="p-4 border-t border-slate-100 flex gap-2">
                        <button className="flex-1 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors">
                            <MessageSquare className="w-4 h-4" /> Message
                        </button>
                        <button className="flex-1 py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors">
                            <Phone className="w-4 h-4" /> Call
                        </button>
                    </div>

                </div>
            ))}
        </div>

      </div>
    </Layout>
  );
};

export default FleetManagement;