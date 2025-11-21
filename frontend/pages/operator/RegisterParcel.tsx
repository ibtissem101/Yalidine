import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import { api, endpoints } from "../../services/api";
import { mapBackendParcelToFrontend } from "../../utils/mappers";
import { generateSmartLabelDescription } from "../../services/geminiService";
import { ParcelStatus, Parcel } from "../../types";
import { QRCodeSVG } from "qrcode.react";
import {
  Printer,
  Save,
  Sparkles,
  Package,
  User,
  MapPin,
  ArrowRight,
  History,
  RefreshCw,
} from "lucide-react";

const RegisterParcel: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    senderName: "",
    senderAddr: "",
    recipientName: "",
    recipientAddr: "",
    phone: "",
    email: "",
    weight: "",
    cod: "0",
    declaredValue: "1000",
  });
  const [generatedId, setGeneratedId] = useState<string | null>(null);
  const [aiDescription, setAiDescription] = useState<string>("");
  const [recentParcels, setRecentParcels] = useState<Parcel[]>([]);

  // Load recent parcels initially
  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const data = await api.get<any[]>(endpoints.parcels.recent);
        setRecentParcels(data.map(mapBackendParcelToFrontend));
      } catch (error) {
        console.error("Failed to fetch recent parcels", error);
      }
    };
    fetchRecent();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate AI processing time for realism
    setTimeout(async () => {
      try {
        const smartDesc = await generateSmartLabelDescription(
          formData.senderName,
          formData.recipientName,
          "General Goods"
        );
        setAiDescription(smartDesc);

        const payload = {
          rfidTag: Math.random().toString(16).substr(2, 20),
          recipientName: formData.recipientName,
          recipientPhone: formData.phone,
          recipientAddress: formData.recipientAddr,
          weight: formData.weight,
          dimensions: "20x20x20",
          destinationLat: 36.75, // Mock destination
          destinationLng: 3.04, // Mock destination
        };

        const newParcel = await api.post<any>(endpoints.parcels.create, payload);

        setGeneratedId(newParcel.id);
        setLoading(false);
        
        // Refresh recent list
        const recent = await api.get<any[]>(endpoints.parcels.recent);
        setRecentParcels(recent.map(mapBackendParcelToFrontend));
      } catch (error) {
        console.error("Failed to register parcel", error);
        setLoading(false);
      }
    }, 800);
  };

  const resetForm = () => {
    setGeneratedId(null);
    setFormData({
      senderName: "",
      senderAddr: "",
      recipientName: "",
      recipientAddr: "",
      phone: "",
      email: "",
      weight: "",
      cod: "0",
      declaredValue: "1000",
    });
    setAiDescription("");
  };

  return (
    <Layout role="operator" title="Register New Parcel">
      {/* Top Success Banner */}
      {generatedId && (
        <div className="mb-8 bg-green-50 border border-green-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between animate-in fade-in slide-in-from-top-4 shadow-sm gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shadow-sm flex-shrink-0">
              <Save className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-green-800">
                Success! Parcel Registered.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs text-green-600 font-mono bg-green-100 px-2 py-0.5 rounded border border-green-200">
                  {generatedId}
                </p>
                <span className="text-xs text-green-600 hidden sm:inline">
                  • Ready for printing
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => window.print()}
              className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-3.5 h-3.5" /> Print Label
            </button>
            <button
              onClick={resetForm}
              className="flex-1 sm:flex-none bg-white border border-green-200 text-green-700 hover:bg-green-50 px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" /> New
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        {/* Left: Form Inputs */}
        <div className="xl:col-span-2 space-y-6">
          <form
            onSubmit={handleRegister}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Package className="w-5 h-5 text-brand-orange" /> Shipment
                Details
              </h3>
              <span className="text-xs font-medium text-slate-400 bg-white px-2 py-1 rounded border border-slate-200">
                Draft Mode
              </span>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              {/* Sender Group */}
              <div className="relative">
                <div className="absolute -left-8 top-0 bottom-0 w-0.5 bg-slate-100 hidden md:block"></div>
                <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                    <User className="w-3 h-3" />
                  </div>
                  Sender Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Full Name
                    </label>
                    <input
                      required
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm placeholder:text-slate-300"
                      placeholder="Enter sender's full name"
                      value={formData.senderName}
                      onChange={(e) =>
                        setFormData({ ...formData, senderName: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Address
                    </label>
                    <input
                      required
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm placeholder:text-slate-300"
                      placeholder="Enter sender's full address"
                      value={formData.senderAddr}
                      onChange={(e) =>
                        setFormData({ ...formData, senderAddr: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Recipient Group */}
              <div className="relative pt-8 border-t border-slate-100 border-dashed">
                <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                    <MapPin className="w-3 h-3" />
                  </div>
                  Recipient Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Full Name
                    </label>
                    <input
                      required
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm placeholder:text-slate-300"
                      placeholder="Enter recipient's full name"
                      value={formData.recipientName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          recipientName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Address
                    </label>
                    <input
                      required
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm placeholder:text-slate-300"
                      placeholder="Enter recipient's full address"
                      value={formData.recipientAddr}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          recipientAddr: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Phone Number
                    </label>
                    <input
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm placeholder:text-slate-300"
                      placeholder="e.g. +213 550..."
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Email Address
                    </label>
                    <input
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm placeholder:text-slate-300"
                      placeholder="e.g. name@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Parcel Details Group */}
              <div className="relative pt-8 border-t border-slate-100 border-dashed">
                <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                    <Package className="w-3 h-3" />
                  </div>
                  Parcel Details
                </h4>
                <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-orange-500 text-sm focus:ring-2 focus:ring-orange-500/10 transition-all"
                      placeholder="0.0"
                      value={formData.weight}
                      onChange={(e) =>
                        setFormData({ ...formData, weight: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">
                      Declared Value (DZD)
                    </label>
                    <input
                      type="number"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-orange-500 text-sm focus:ring-2 focus:ring-orange-500/10 transition-all"
                      placeholder="100"
                      value={formData.declaredValue}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          declaredValue: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase text-orange-600 flex items-center gap-1">
                      COD Amount (DZD){" "}
                      <span className="text-[10px] bg-orange-100 px-1 rounded">
                        Cash
                      </span>
                    </label>
                    <input
                      type="number"
                      className="w-full px-4 py-2.5 bg-white border border-orange-200 text-orange-900 font-bold rounded-xl outline-none focus:border-orange-500 text-sm focus:ring-2 focus:ring-orange-500/10 transition-all"
                      placeholder="0.00"
                      value={formData.cod}
                      onChange={(e) =>
                        setFormData({ ...formData, cod: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => resetForm()}
                className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors text-sm"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={loading || generatedId !== null}
                className="bg-slate-900 hover:bg-brand-orange disabled:bg-slate-300 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-orange-500/30 flex items-center gap-2 text-sm transform active:scale-95"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : generatedId ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Registered
                  </>
                ) : (
                  <>
                    Register Parcel <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Sidebar */}
        <div className="xl:col-span-1 space-y-6 sticky top-24">
          {/* Live Label Preview */}
          <div
            className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-6 transition-all duration-500 relative overflow-hidden ${
              generatedId ? "ring-2 ring-brand-orange ring-offset-2" : ""
            }`}
          >
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-slate-50 rounded-bl-full -mr-4 -mt-4 z-0"></div>

            <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between relative z-10">
              <span className="flex items-center gap-2">
                <Printer className="w-4 h-4 text-slate-400" /> Label Preview
              </span>
              {generatedId && (
                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide animate-pulse">
                  Ready to Print
                </span>
              )}
            </h3>

            {/* Physical Label Simulation */}
            <div
              className={`relative bg-white border-2 border-slate-800 rounded-lg p-4 shadow-lg transition-all duration-500 transform z-10 ${
                generatedId
                  ? "opacity-100 scale-100 rotate-0"
                  : "opacity-50 scale-95 rotate-1 grayscale"
              }`}
            >
              {/* Perforation Line */}
              <div className="absolute top-1/2 -left-1 -right-1 border-t-2 border-dashed border-slate-200 pointer-events-none opacity-50"></div>

              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-3 mb-3 relative">
                <div>
                  <div className="flex items-center gap-1">
                    <div className="bg-slate-900 text-white p-0.5 rounded text-[10px] font-bold">
                      YL
                    </div>
                    <div className="text-lg font-black tracking-tighter leading-none">
                      LOGISTICS
                    </div>
                  </div>
                  <div className="text-[8px] text-slate-500 font-bold mt-0.5 uppercase">
                    Express Delivery Network
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold border border-slate-900 px-1 rounded mb-0.5 inline-block">
                    PRIORITY
                  </div>
                  <div className="text-[9px] font-mono text-slate-600">
                    {aiDescription || "STANDARD-ROUTING"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs mb-4 relative">
                <div className="bg-slate-50 p-1 rounded border border-slate-100">
                  <span className="font-bold text-[9px] text-slate-400 block uppercase mb-0.5">
                    From (Sender)
                  </span>
                  <p className="font-bold text-[11px] leading-tight truncate text-slate-900">
                    {formData.senderName || "Sender Name"}
                  </p>
                  <p className="text-[9px] text-slate-500 truncate leading-tight">
                    {formData.senderAddr || "Address Line 1"}
                  </p>
                </div>
                <div className="bg-slate-50 p-1 rounded border border-slate-100">
                  <span className="font-bold text-[9px] text-slate-400 block uppercase mb-0.5">
                    To (Recipient)
                  </span>
                  <p className="font-bold text-[11px] leading-tight truncate text-slate-900">
                    {formData.recipientName || "Recipient Name"}
                  </p>
                  <p className="text-[9px] text-slate-500 truncate leading-tight">
                    {formData.recipientAddr || "Address Line 1"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 items-center mb-2">
                <div className="flex-1">
                  <div className="bg-slate-100 h-10 flex items-center justify-center rounded border border-slate-200">
                    <span className="font-mono text-sm tracking-widest font-bold text-slate-700">
                      {generatedId || "YL-XXXXXXXXXXX"}
                    </span>
                  </div>
                </div>
                {generatedId ? (
                  <div className="bg-white p-1 rounded border border-slate-100">
                    <QRCodeSVG value={generatedId} size={42} />
                  </div>
                ) : (
                  <div className="w-[50px] h-[50px] bg-slate-100 rounded border border-slate-200 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-slate-300 border-dashed rounded"></div>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-end">
                <div className="text-[8px] font-mono text-slate-400">
                  {new Date().toLocaleDateString()}
                </div>
                <div className="font-bold text-sm text-slate-900">
                  {formData.weight || "0.0"} KG
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 text-center mt-4 font-medium">
              {generatedId
                ? "Label generated successfully."
                : "Fill details to generate label preview."}
            </p>
          </div>

          {/* Recent Registrations */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" /> Recent Activity
            </h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
              {recentParcels.map((parcel) => (
                <div
                  key={parcel.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-white hover:shadow-md hover:border-orange-200 transition-all group cursor-default"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-[10px] font-bold text-slate-500 group-hover:text-brand-orange transition-colors">
                      {parcel.id}
                    </span>
                    <span className="text-[9px] text-slate-400 font-medium">
                      {new Date(
                        parcel.history[0]?.timestamp
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {parcel.recipient.name}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin className="w-2.5 h-2.5 text-slate-400" />
                    <p className="text-[10px] text-slate-500 truncate">
                      {parcel.recipient.address}
                    </p>
                  </div>
                </div>
              ))}
              {recentParcels.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  <p className="text-xs">No recent registrations</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default RegisterParcel;
