
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api, endpoints } from '../../services/api';
import { mapBackendParcelToFrontend } from '../../utils/mappers';
import { Parcel, ParcelStatus } from '../../types';
import { 
  ArrowLeft, 
  Package, 
  MapPin, 
  Phone, 
  Camera, 
  PenTool, 
  Check, 
  XCircle,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  X
} from 'lucide-react';

const DeliveryAction: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<'SIGNATURE' | 'PHOTO' | 'OTP'>('SIGNATURE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slidePosition, setSlidePosition] = useState(0);
  
  // Failed Delivery State
  const [showFailureModal, setShowFailureModal] = useState(false);
  const [failureReason, setFailureReason] = useState('');
  const [failureNote, setFailureNote] = useState('');

  useEffect(() => {
    if (id) {
      const fetchParcel = async () => {
        try {
          const data = await api.get<any>(endpoints.parcels.get(id));
          setParcel(mapBackendParcelToFrontend(data));
        } catch (error) {
          console.error("Failed to fetch parcel", error);
        }
      };
      fetchParcel();
    }
  }, [id]);

  if (!parcel) return <div>Loading...</div>;

  const handleSlide = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSlidePosition(Number(e.target.value));
      if (Number(e.target.value) === 100) {
          completeDelivery();
      }
  };

  const completeDelivery = async () => {
      if (!parcel) return;
      setIsSubmitting(true);
      try {
          await api.patch(endpoints.parcels.update(parcel.id) + "/status", {
              status: ParcelStatus.DELIVERED,
              notes: `Delivered via ${deliveryMethod}`,
              location: parcel.recipient.address
          });
          navigate('/courier/manifest');
      } catch (error) {
          console.error("Failed to complete delivery", error);
          setIsSubmitting(false);
      }
  };

  const handleFailureSubmit = async () => {
      if(!failureReason || !parcel) return;
      setIsSubmitting(true);
      try {
          await api.patch(endpoints.parcels.update(parcel.id) + "/status", {
              status: ParcelStatus.FAILED,
              notes: `Failed: ${failureReason}. ${failureNote}`,
              location: parcel.recipient.address
          });
          navigate('/courier/manifest');
      } catch (error) {
          console.error("Failed to report failure", error);
          setIsSubmitting(false);
      }
  };

  return (
    <Layout role="courier" title="Delivery">
      <div className="max-w-lg mx-auto flex flex-col h-full relative">
        
        {/* Navbar Override for Back Button */}
        <div className="mb-4 flex-none">
             <button onClick={() => navigate('/courier/manifest')} className="flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800">
                 <ArrowLeft className="w-5 h-5" /> Back to Route
             </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar">
            
            {/* Info Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm mb-6">
                <div className="flex justify-between items-start mb-4">
                     <div>
                         <p className="text-xs font-bold text-slate-400 uppercase">Recipient</p>
                         <h2 className="text-2xl font-black text-slate-900">{parcel.recipient.name}</h2>
                     </div>
                     <div className="bg-slate-100 p-2 rounded-full">
                         <Package className="w-6 h-6 text-slate-500" />
                     </div>
                </div>
                
                <div className="flex items-start gap-3 mb-6">
                    <MapPin className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                    <p className="text-lg font-medium text-slate-700">{parcel.recipient.address}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                     <button className="flex items-center justify-center gap-2 bg-slate-50 py-3 rounded-xl font-bold text-slate-700 border border-slate-200 active:bg-slate-100 transition-colors">
                         <Phone className="w-4 h-4" /> Call
                     </button>
                     <button 
                        onClick={() => setShowFailureModal(true)}
                        className="flex items-center justify-center gap-2 bg-red-50 py-3 rounded-xl font-bold text-red-700 border border-red-100 active:bg-red-100 transition-colors"
                     >
                         <AlertTriangle className="w-4 h-4" /> Report Issue
                     </button>
                </div>
            </div>

            {/* COD Warning */}
            {parcel.details.codAmount > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6 flex items-center gap-4 animate-pulse">
                    <div className="bg-orange-100 p-2 rounded-full">
                         <ShieldCheck className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-orange-600 uppercase">Collect Payment</p>
                        <p className="text-2xl font-black text-orange-700">{parcel.details.codAmount} DZD</p>
                    </div>
                </div>
            )}

            {/* Validation Method */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                 <h3 className="font-bold text-slate-800 mb-4">Proof of Delivery</h3>
                 
                 <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                     {['SIGNATURE', 'PHOTO', 'OTP'].map((method) => (
                         <button
                            key={method}
                            onClick={() => setDeliveryMethod(method as any)}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                                deliveryMethod === method ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
                            }`}
                         >
                             {method}
                         </button>
                     ))}
                 </div>

                 {/* Method Content */}
                 <div className="h-40 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 gap-2 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-colors">
                     {deliveryMethod === 'SIGNATURE' && (
                         <>
                            <PenTool className="w-8 h-8" />
                            <span className="text-sm font-medium">Tap to Sign</span>
                         </>
                     )}
                     {deliveryMethod === 'PHOTO' && (
                         <>
                            <Camera className="w-8 h-8" />
                            <span className="text-sm font-medium">Take Photo of Parcel</span>
                         </>
                     )}
                      {deliveryMethod === 'OTP' && (
                         <div className="w-full px-8">
                            <input type="text" placeholder="Enter 4-digit OTP" className="w-full text-center text-2xl tracking-widest font-mono py-2 bg-transparent border-b-2 border-slate-300 focus:border-brand-orange outline-none" />
                         </div>
                     )}
                 </div>

            </div>

        </div>

        {/* Slide to Confirm Button */}
        <div className="fixed bottom-6 left-4 right-4 md:left-auto md:right-auto md:w-[32rem] z-20">
            {isSubmitting ? (
                 <div className="bg-green-500 text-white h-16 rounded-full flex items-center justify-center gap-2 font-bold text-lg shadow-lg">
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                     Processing...
                 </div>
            ) : (
                <div className="relative h-16 bg-slate-900 rounded-full overflow-hidden shadow-xl select-none">
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="text-white/50 font-bold text-sm tracking-widest uppercase animate-pulse">Slide to Complete</span>
                    </div>
                    <div 
                        className="absolute top-1 bottom-1 left-1 w-14 bg-brand-orange rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg z-10 transition-all"
                        style={{ left: `calc(${slidePosition}% - ${slidePosition > 0 ? '4px' : '0px'} + 4px)` }}
                    >
                        <Check className="text-white w-6 h-6" />
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={slidePosition} 
                        onChange={handleSlide}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    {/* Progress bar background */}
                    <div 
                        className="absolute top-0 left-0 bottom-0 bg-green-500 transition-all opacity-50"
                        style={{ width: `${slidePosition}%` }}
                    ></div>
                </div>
            )}
        </div>

        {/* Failed Delivery Modal */}
        {showFailureModal && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowFailureModal(false)}></div>
                <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 relative z-10 animate-in slide-in-from-bottom-10">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <AlertTriangle className="w-6 h-6 text-red-500" /> Report Failed Delivery
                        </h3>
                        <button onClick={() => setShowFailureModal(false)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Reason for Failure</label>
                            <div className="grid grid-cols-1 gap-2">
                                {['Customer Unavailable', 'Wrong Address', 'Customer Refused', 'Cannot Access Location'].map(r => (
                                    <button 
                                        key={r}
                                        onClick={() => setFailureReason(r)}
                                        className={`p-3 rounded-xl border text-left text-sm font-bold transition-all ${
                                            failureReason === r 
                                            ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500' 
                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Evidence</label>
                            <button className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-slate-400 transition-colors">
                                <Camera className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Take Photo of Location</span>
                            </button>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Additional Notes</label>
                            <textarea 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-slate-400" 
                                rows={3}
                                placeholder="Optional details..."
                                value={failureNote}
                                onChange={(e) => setFailureNote(e.target.value)}
                            />
                        </div>

                        <button 
                            onClick={handleFailureSubmit}
                            disabled={!failureReason || isSubmitting}
                            className="w-full bg-red-600 disabled:bg-slate-300 text-white font-bold py-4 rounded-2xl text-lg shadow-lg shadow-red-200 transition-all mt-2"
                        >
                            {isSubmitting ? 'Submitting Report...' : 'Submit Failure Report'}
                        </button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </Layout>
  );
};

export default DeliveryAction;
