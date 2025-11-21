
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { 
  Truck, 
  Package, 
  MapPin, 
  ChevronRight, 
  Clock,
  BarChart3,
  AlertCircle,
  Calendar,
  Trophy
} from 'lucide-react';

const CourierHome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Layout role="courier" title="Courier Dashboard">
      <div className="max-w-6xl mx-auto space-y-8 pb-10">
        
        {/* Top Section: Welcome & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Welcome Card - Spans 2 columns on large screens */}
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 relative overflow-hidden flex flex-col justify-between min-h-[200px]">
              <div className="absolute top-0 right-0 p-8 opacity-5 transform rotate-12 scale-150 pointer-events-none">
                  <Truck className="w-64 h-64" />
              </div>
              <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-green-500/20 border border-green-500/30 text-green-400 text-[10px] font-bold uppercase tracking-wider">
                      System Online
                    </span>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Shift #8842</span>
                  </div>
                  <h1 className="text-4xl font-black mb-2 tracking-tight">Good Morning, Karim.</h1>
                  <p className="text-slate-300 max-w-md text-sm leading-relaxed">
                    You are assigned to vehicle <span className="text-white font-bold">VAN-01</span> today. 
                    Traffic conditions in your sector are currently stable.
                  </p>
              </div>
              <div className="relative z-10 mt-6 flex gap-4">
                 <div className="flex items-center gap-2 text-xs font-bold bg-white/10 px-3 py-2 rounded-lg backdrop-blur-sm border border-white/10">
                    <Calendar className="w-4 h-4 text-orange-400" /> Oct 24, 2024
                 </div>
                 <div className="flex items-center gap-2 text-xs font-bold bg-white/10 px-3 py-2 rounded-lg backdrop-blur-sm border border-white/10">
                    <Clock className="w-4 h-4 text-blue-400" /> Shift End: 18:00
                 </div>
              </div>
          </div>

          {/* KPI Grid - Spans 1 column */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 h-full">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-center hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                         <BarChart3 className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold bg-green-50 text-green-600 px-2 py-0.5 rounded-full">+2%</span>
                  </div>
                  <p className="text-3xl font-black text-slate-800">94%</p>
                  <p className="text-xs text-slate-400 font-bold uppercase mt-1">Efficiency Score</p>
              </div>
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-center hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                      <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
                         <Trophy className="w-5 h-5" />
                      </div>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <p className="text-3xl font-black text-slate-800">12</p>
                    <span className="text-sm text-slate-400 font-bold">/ 45</span>
                  </div>
                  <p className="text-xs text-slate-400 font-bold uppercase mt-1">Stops Remaining</p>
              </div>
          </div>
        </div>

        {/* Operations Section */}
        <div>
           <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 px-1">Operational Tasks</h3>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Task 1: Pickups */}
              <div 
                  onClick={() => navigate('/courier/scan')}
                  className="bg-white rounded-[2rem] border border-slate-200 p-2 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
              >
                  <div className="bg-orange-50 h-48 rounded-[1.5rem] border border-orange-100 relative overflow-hidden p-6 flex flex-col justify-between">
                      <div className="absolute right-0 top-0 p-6 opacity-10 transform translate-x-4 -translate-y-4">
                          <Package className="w-32 h-32 text-orange-600" />
                      </div>
                      
                      <div className="flex justify-between items-start relative z-10">
                         <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-orange-600 shadow-sm">
                            <Package className="w-6 h-6" />
                         </div>
                         <span className="bg-white/80 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-orange-700 border border-orange-200 shadow-sm">
                            3 Pending
                         </span>
                      </div>
                      
                      <div className="relative z-10">
                          <h3 className="text-2xl font-black text-slate-900 mb-1">Merchant Pickups</h3>
                          <p className="text-xs font-medium text-slate-500">Verify & Load outgoing shipments.</p>
                      </div>
                  </div>

                  <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                          <span className="text-xs font-bold text-slate-500 uppercase">Next Stop: Tech Store Algiers</span>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all">
                          <ChevronRight className="w-5 h-5" />
                      </div>
                  </div>
              </div>

              {/* Task 2: Deliveries */}
              <div 
                  onClick={() => navigate('/courier/manifest')}
                  className="bg-white rounded-[2rem] border border-slate-200 p-2 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
              >
                  <div className="bg-blue-50 h-48 rounded-[1.5rem] border border-blue-100 relative overflow-hidden p-6 flex flex-col justify-between">
                      <div className="absolute right-0 top-0 p-6 opacity-10 transform translate-x-4 -translate-y-4">
                          <MapPin className="w-32 h-32 text-blue-600" />
                      </div>
                      
                      <div className="flex justify-between items-start relative z-10">
                         <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                            <Truck className="w-6 h-6" />
                         </div>
                         <span className="bg-white/80 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-blue-700 border border-blue-200 shadow-sm">
                            Active Route
                         </span>
                      </div>
                      
                      <div className="relative z-10">
                          <h3 className="text-2xl font-black text-slate-900 mb-1">Delivery Route</h3>
                          <p className="text-xs font-medium text-slate-500">Navigate to customers & confirm delivery.</p>
                      </div>
                  </div>

                  <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                          <span className="text-xs font-bold text-slate-500 uppercase">15 Parcels Loaded</span>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all">
                          <ChevronRight className="w-5 h-5" />
                      </div>
                  </div>
              </div>

           </div>
        </div>

        {/* System Alerts */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex items-start gap-4">
            <div className="bg-white p-2 rounded-xl shadow-sm text-slate-400">
                <AlertCircle className="w-6 h-6" />
            </div>
            <div>
                <h4 className="font-bold text-slate-800">Fleet Announcement</h4>
                <p className="text-sm text-slate-500 mt-1">
                    Heavy traffic reported on Route N11 due to construction. Rerouting logic has been updated for all coastal deliveries. Please sync your manifest before departure.
                </p>
            </div>
        </div>

      </div>
    </Layout>
  );
};

export default CourierHome;
