
import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { db } from '../../services/mockDb';
import { Parcel } from '../../types';
import { ScanLine, AlertTriangle, CheckCircle, XCircle, RefreshCw, ArrowRight, Box } from 'lucide-react';

const ScanVerification: React.FC = () => {
  const [scannedIds, setScannedIds] = useState<string[]>([]);
  const [results, setResults] = useState<{ verified: Parcel[], unassigned: Parcel[], missing: Parcel[] } | null>(null);
  const [scanning, setScanning] = useState(false);

  const performScan = () => {
    setScanning(true);
    setResults(null);

    setTimeout(() => {
        const allParcels = db.getAllParcels();
        const myParcels = allParcels.filter(p => p.assignedToManifest && p.courierId === 'COU-001');
        const simulatedScannedRfids = myParcels.map(p => p.rfidTag);
        
        if (simulatedScannedRfids.length > 0) simulatedScannedRfids.pop(); 
        
        const unassignedParcel = allParcels.find(p => !p.assignedToManifest);
        if (unassignedParcel) simulatedScannedRfids.push(unassignedParcel.rfidTag);

        const analysis = db.scanForCourier('COU-001', simulatedScannedRfids);
        setResults(analysis);
        setScanning(false);
    }, 2000);
  };

  return (
    <Layout role="courier" title="Verify Load">
      <div className="flex flex-col h-full max-w-2xl mx-auto">
        
        {/* Main Action Area */}
        <div className="flex-none mb-6">
             <button 
                onClick={performScan} 
                disabled={scanning}
                className={`w-full h-40 rounded-3xl shadow-lg transition-all transform active:scale-95 flex flex-col items-center justify-center gap-4 border-2 ${
                    scanning 
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-slate-900 border-slate-900 text-white hover:shadow-xl hover:bg-slate-800'
                }`}
            >
                <div className={`p-4 rounded-full ${scanning ? 'bg-slate-200' : 'bg-brand-orange'} transition-colors`}>
                    <ScanLine className={`w-8 h-8 ${scanning ? 'animate-pulse text-slate-500' : 'text-white'}`} />
                </div>
                <div className="text-center">
                    <h2 className="text-xl font-bold">{scanning ? 'Scanning...' : 'TAP TO SCAN GATE'}</h2>
                    <p className={`text-sm ${scanning ? 'text-slate-400' : 'text-slate-300'}`}>
                        {scanning ? 'Reading RFID tags nearby' : 'Pass through gate then tap'}
                    </p>
                </div>
            </button>
        </div>

        {/* Results Area - Scrollable */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
            {!results && !scanning && (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 border-2 border-dashed border-slate-200 rounded-3xl">
                    <Box className="w-16 h-16" />
                    <p className="text-center font-medium">No scan data yet.<br/>Proceed to exit gate.</p>
                </div>
            )}

            {results && (
                <>
                    {/* Unassigned Alert - High Priority */}
                    {results.unassigned.length > 0 && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 animate-in slide-in-from-bottom-4 fade-in">
                            <div className="flex items-center gap-3 mb-3 text-red-700">
                                <XCircle className="w-6 h-6 fill-red-100" />
                                <h3 className="font-bold text-lg">Wrong Items ({results.unassigned.length})</h3>
                            </div>
                            <div className="bg-white rounded-xl border border-red-100 overflow-hidden divide-y divide-red-50">
                                {results.unassigned.map(p => (
                                    <div key={p.id} className="p-3 flex justify-between items-center">
                                        <div>
                                            <p className="font-mono font-bold text-slate-800">{p.id}</p>
                                            <p className="text-xs text-red-500 font-bold uppercase">Not in Manifest</p>
                                        </div>
                                        <button className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg font-bold">Remove</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Missing Items */}
                    {results.missing.length > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 animate-in slide-in-from-bottom-8 fade-in">
                             <div className="flex items-center gap-3 mb-3 text-yellow-800">
                                <AlertTriangle className="w-6 h-6 fill-yellow-100" />
                                <h3 className="font-bold text-lg">Missing Items ({results.missing.length})</h3>
                            </div>
                             <div className="bg-white rounded-xl border border-yellow-100 overflow-hidden divide-y divide-yellow-50">
                                {results.missing.map(p => (
                                    <div key={p.id} className="p-3 flex justify-between items-center">
                                        <div>
                                            <p className="font-mono font-bold text-slate-800">{p.id}</p>
                                            <p className="text-xs text-yellow-600 font-bold uppercase">Did not detect</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Verified Items */}
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-5 animate-in slide-in-from-bottom-12 fade-in">
                        <div className="flex items-center gap-3 mb-3 text-green-800">
                            <CheckCircle className="w-6 h-6 fill-green-100" />
                            <h3 className="font-bold text-lg">Verified ({results.verified.length})</h3>
                        </div>
                        {results.verified.length > 0 ? (
                             <div className="flex flex-wrap gap-2">
                                {results.verified.map(p => (
                                    <span key={p.id} className="bg-white border border-green-200 text-green-700 text-xs font-mono px-2 py-1 rounded">
                                        {p.id}
                                    </span>
                                ))}
                             </div>
                        ) : (
                            <p className="text-sm text-green-600 italic">No correct items scanned yet.</p>
                        )}
                    </div>
                </>
            )}
        </div>

        {/* Footer Actions */}
        {results && (
            <div className="flex-none mt-4 pt-4 border-t border-slate-100">
                 {results.missing.length === 0 && results.unassigned.length === 0 ? (
                    <button className="w-full bg-green-600 hover:bg-green-500 text-white text-lg font-bold py-4 rounded-2xl shadow-lg shadow-green-200 flex items-center justify-center gap-2 transition-all">
                        Authorize Departure <ArrowRight className="w-6 h-6" />
                    </button>
                 ) : (
                     <div className="flex gap-3">
                        <button onClick={performScan} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-colors">
                            <RefreshCw className="w-5 h-5" /> Rescan
                        </button>
                        <button disabled className="flex-1 bg-slate-200 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
                            Resolve Issues First
                        </button>
                     </div>
                 )}
            </div>
        )}

      </div>
    </Layout>
  );
};

export default ScanVerification;
