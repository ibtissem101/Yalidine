import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { api, endpoints } from '../../services/api';
import { mapBackendParcelToFrontend, mapBackendCourierToFrontend } from '../../utils/mappers';
import { Parcel, ParcelStatus, Courier } from '../../types';
import LeafletMap, { MapPath } from '../../components/LeafletMap';
import { 
  Search, 
  Filter, 
  ArrowUpRight, 
  Package, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  Clock,
  X,
  MapPin,
  AlertTriangle,
  Printer,
  Navigation,
  Phone,
  MessageSquare,
  User,
  Calendar
} from 'lucide-react';

const ManageShipments: React.FC = () => {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [filteredParcels, setFilteredParcels] = useState<Parcel[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  
  // Map Visualization State
  const [mapPaths, setMapPaths] = useState<MapPath[]>([]);
  
  const itemsPerPage = 7;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [parcelsData, couriersData] = await Promise.all([
          api.get<any[]>(endpoints.parcels.list),
          api.get<any[]>(endpoints.couriers.list)
        ]);
        
        const mappedParcels = parcelsData.map(mapBackendParcelToFrontend);
        const mappedCouriers = couriersData.map(mapBackendCourierToFrontend);

        setParcels(mappedParcels);
        setCouriers(mappedCouriers);
        setFilteredParcels(mappedParcels);
      } catch (error) {
        console.error("Failed to fetch data", error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let result = parcels;

    if (statusFilter !== 'ALL') {
      result = result.filter(p => p.status === statusFilter);
    }

    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(p =>
        p.id.toLowerCase().includes(lowerSearch) ||
        p.sender.name.toLowerCase().includes(lowerSearch) ||
        p.recipient.name.toLowerCase().includes(lowerSearch)
      );
    }

    setFilteredParcels(result);
    setCurrentPage(1); 
  }, [search, statusFilter, parcels]);

  // Calculate Routes when parcel is selected
  useEffect(() => {
      if (selectedParcel && selectedParcel.currentLocation) {
          const hubLoc: [number, number] = [36.7528, 3.0420];
          const currentLoc: [number, number] = [selectedParcel.currentLocation.lat, selectedParcel.currentLocation.lng];
          
          // Mock Recipient Location (Simulated as somewhat far from current for visual effect)
          const recipientLoc: [number, number] = [
            currentLoc[0] + (Math.random() * 0.05 - 0.02), 
            currentLoc[1] + (Math.random() * 0.05 - 0.02)
          ];

          // 1. Actual Path (Hub -> Deviation -> Current) - Solid Orange
          const actualRoute: Array<[number, number]> = [hubLoc];
          actualRoute.push([
              (hubLoc[0] + currentLoc[0]) / 2 + 0.02,
              (hubLoc[1] + currentLoc[1]) / 2 - 0.02
          ]);
          actualRoute.push(currentLoc);

          // 2. Expected/Optimal Path (Hub -> Recipient) - Dashed Grey
          const expectedRoute: Array<[number, number]> = [hubLoc, recipientLoc];

          setMapPaths([
              { 
                  coordinates: expectedRoute, 
                  color: '#94a3b8', // Slate-400
                  dashArray: '5, 10', 
                  weight: 2,
                  opacity: 0.6 
              },
              { 
                  coordinates: actualRoute, 
                  color: '#f97316', // Brand Orange
                  weight: 4,
                  opacity: 1
              }
          ]);
      }
  }, [selectedParcel]);

  // Helper to find assigned courier
  const getAssignedCourier = (courierId?: string) => {
      if (!courierId) return null;
      return couriers.find(c => c.id === courierId);
  };

  // Pagination
  const totalPages = Math.ceil(filteredParcels.length / itemsPerPage);
  const paginatedParcels = filteredParcels.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusStyle = (status: ParcelStatus) => {
    switch (status) {
      case ParcelStatus.REGISTERED:
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case ParcelStatus.IN_TRANSIT:
      case ParcelStatus.OUT_FOR_DELIVERY:
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case ParcelStatus.DELIVERED:
        return 'bg-green-50 text-green-700 border-green-200';
      case ParcelStatus.EXCEPTION:
      case ParcelStatus.FAILED:
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const stats = [
      { label: 'Total Shipments', value: parcels.length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
      { label: 'In Transit', value: parcels.filter(p => p.status === ParcelStatus.IN_TRANSIT || p.status === ParcelStatus.OUT_FOR_DELIVERY).length, icon: Truck, color: 'text-orange-600', bg: 'bg-orange-50' },
      { label: 'Delivered', value: parcels.filter(p => p.status === ParcelStatus.DELIVERED).length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
      { label: 'Exceptions', value: parcels.filter(p => p.status === ParcelStatus.EXCEPTION || p.status === ParcelStatus.FAILED).length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <Layout role="operator" title="Manage Shipments">
      <div className="space-y-6 relative">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color}`}>
                        <stat.icon className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                        <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                    </div>
                </div>
            ))}
        </div>

        {/* Main Content Card */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[600px]">
            
            {/* Toolbar */}
            <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                    <input 
                        type="text" 
                        placeholder="Search by ID, Sender, or Recipient..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                         <button onClick={() => setStatusFilter('ALL')} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${statusFilter === 'ALL' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>All</button>
                         <button onClick={() => setStatusFilter(ParcelStatus.REGISTERED)} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${statusFilter === ParcelStatus.REGISTERED ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Registered</button>
                         <button onClick={() => setStatusFilter(ParcelStatus.IN_TRANSIT)} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${statusFilter === ParcelStatus.IN_TRANSIT ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>In Transit</button>
                    </div>
                    <button className="p-2.5 text-slate-500 hover:bg-slate-50 border border-slate-200 rounded-lg hover:text-slate-700 transition-colors"><Filter className="w-4 h-4" /></button>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-200">
                            <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Parcel ID</th>
                            <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Sender</th>
                            <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Recipient</th>
                            <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Last Update</th>
                            <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {paginatedParcels.map((parcel) => (
                            <tr 
                                key={parcel.id} 
                                onClick={() => setSelectedParcel(parcel)}
                                className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                            >
                                <td className="py-4 px-6">
                                    <div className="font-mono font-bold text-slate-800 text-sm group-hover:text-orange-600 transition-colors">{parcel.id}</div>
                                    <div className="text-[10px] text-slate-400">{parcel.details.weight}kg • {parcel.details.dimensions}</div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="font-medium text-slate-700 text-sm">{parcel.sender.name}</div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="font-medium text-slate-700 text-sm">{parcel.recipient.name}</div>
                                </td>
                                <td className="py-4 px-6">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusStyle(parcel.status)}`}>
                                        {parcel.status.replace(/_/g, ' ')}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                                        <Clock className="w-3 h-3" />
                                        {new Date(parcel.history[0]?.timestamp || Date.now()).toLocaleDateString()}
                                    </div>
                                </td>
                                <td className="py-4 px-6 text-right">
                                    <button onClick={(e) => { e.stopPropagation(); setSelectedParcel(parcel); }} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors">
                                        <ArrowUpRight className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Detailed Modal */}
        {selectedParcel && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <div 
                    className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-in fade-in" 
                    onClick={() => setSelectedParcel(null)}
                ></div>
                
                {/* Modal Content */}
                <div className="relative bg-white w-full max-w-5xl max-h-[90vh] rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col overflow-hidden">
                    
                    {/* Header */}
                    <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-sm">
                                <Package className="w-6 h-6 text-brand-orange" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3">
                                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedParcel.id}</h2>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStatusStyle(selectedParcel.status)}`}>
                                        {selectedParcel.status.replace(/_/g, ' ')}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">Last activity: {new Date(selectedParcel.history[0]?.timestamp || Date.now()).toLocaleString()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                             <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 flex items-center gap-2 shadow-sm transition-colors">
                                <Printer className="w-3.5 h-3.5" /> Print
                            </button>
                            <button onClick={() => setSelectedParcel(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="flex-1 overflow-y-auto bg-slate-50/30">
                        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-full">
                            
                            {/* Left: Map & Visuals (7 cols) */}
                            <div className="lg:col-span-7 p-6 border-r border-slate-100 flex flex-col gap-6">
                                {/* Map Container */}
                                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-[400px] relative group">
                                    <LeafletMap 
                                        center={[selectedParcel.currentLocation.lat, selectedParcel.currentLocation.lng]} 
                                        zoom={12}
                                        markers={[
                                            { lat: selectedParcel.currentLocation.lat, lng: selectedParcel.currentLocation.lng, title: 'Current Location', type: 'parcel' },
                                            { lat: 36.7528, lng: 3.0420, title: 'Central Hub', type: 'hub' }
                                        ]}
                                        paths={mapPaths}
                                    />
                                    
                                    {/* Legend */}
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur p-3 rounded-xl border border-slate-200 shadow-sm z-[400]">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-1 bg-orange-500 rounded-full"></div>
                                                <span className="text-[10px] font-bold text-slate-600 uppercase">Actual Route</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-1 border-t-2 border-dashed border-slate-400"></div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Expected Route</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Overlay Status */}
                                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-xl border border-slate-200 shadow-sm z-[400]">
                                         <div className="flex items-center gap-2">
                                             <MapPin className="w-4 h-4 text-brand-orange" />
                                             <div>
                                                 <p className="text-[10px] text-slate-500 font-bold uppercase">Current Location</p>
                                                 <p className="text-sm font-bold text-slate-800">{selectedParcel.currentLocation.name}</p>
                                             </div>
                                         </div>
                                    </div>
                                </div>

                                {/* Timeline Section */}
                                <div>
                                     <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm">
                                        <Calendar className="w-4 h-4 text-slate-400" /> Event History
                                    </h3>
                                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                        <div className="flex gap-6 overflow-x-auto pb-2 custom-scrollbar">
                                            {selectedParcel.history.map((event, i) => (
                                                <div key={i} className="min-w-[180px] relative pl-4 border-l-2 border-slate-100">
                                                    <div className={`absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm ${i === 0 ? 'bg-orange-500' : 'bg-slate-300'}`}></div>
                                                    <p className="text-xs font-bold text-slate-800">{event.status.replace(/_/g, ' ')}</p>
                                                    <p className="text-[10px] text-slate-500 mt-1 font-medium">{new Date(event.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                                                    <p className="text-[10px] text-slate-400">{event.location}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Context & Actions (5 cols) */}
                            <div className="lg:col-span-5 p-6 bg-white flex flex-col gap-6">
                                
                                {/* Courier Card */}
                                <div>
                                    <h3 className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">Assigned Logistics</h3>
                                    {getAssignedCourier(selectedParcel.courierId) ? (
                                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 hover:border-orange-200 transition-colors group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-white border border-slate-200 p-0.5">
                                                         <img 
                                                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${getAssignedCourier(selectedParcel.courierId)?.name}`} 
                                                            alt="Courier"
                                                            className="w-full h-full rounded-full"
                                                         />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 text-sm">{getAssignedCourier(selectedParcel.courierId)?.name}</p>
                                                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                                                            <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono">{getAssignedCourier(selectedParcel.courierId)?.vehicleId}</span>
                                                            <span>• {getAssignedCourier(selectedParcel.courierId)?.phone}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="bg-green-100 text-green-700 p-1 rounded-full">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button className="flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-brand-orange hover:border-orange-200 transition-all">
                                                    <Phone className="w-3.5 h-3.5" /> Call Driver
                                                </button>
                                                <button className="flex items-center justify-center gap-2 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-md shadow-slate-200">
                                                    <MessageSquare className="w-3.5 h-3.5" /> Message
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center flex flex-col items-center gap-2">
                                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                                                <User className="w-5 h-5 text-slate-400" />
                                            </div>
                                            <p className="text-sm font-bold text-slate-500">No Courier Assigned</p>
                                            <button className="px-4 py-1.5 bg-white border border-slate-200 shadow-sm text-xs font-bold rounded-lg text-slate-700 hover:text-brand-orange mt-1">
                                                Assign Driver
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Customer Details */}
                                <div className="space-y-4 flex-1">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Customer Info</h3>
                                    
                                    <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Recipient</p>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-orange-50 p-2 rounded-lg text-orange-600">
                                                <User className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 text-sm">{selectedParcel.recipient.name}</p>
                                                <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{selectedParcel.recipient.address}</p>
                                                <p className="text-xs text-slate-400 mt-1">{selectedParcel.recipient.phone}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Sender</p>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-slate-50 p-2 rounded-lg text-slate-500">
                                                <Package className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 text-sm">{selectedParcel.sender.name}</p>
                                                <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{selectedParcel.sender.address}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Specs Grid */}
                                <div className="grid grid-cols-2 gap-3 mt-auto">
                                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase">Weight</p>
                                        <p className="font-bold text-slate-800">{selectedParcel.details.weight} kg</p>
                                    </div>
                                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase">COD</p>
                                        <p className="font-bold text-brand-orange">{selectedParcel.details.codAmount > 0 ? `${selectedParcel.details.codAmount} DZD` : 'Prepaid'}</p>
                                    </div>
                                </div>

                            </div>

                        </div>
                    </div>

                </div>
            </div>
        )}

      </div>
    </Layout>
  );
};

export default ManageShipments;