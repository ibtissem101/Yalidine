import React, { useState, useEffect, useRef } from "react";
import Layout from "../../components/Layout";
import { db } from "../../services/mockDb";
import { Parcel } from "../../types";
import {
  Wifi,
  Activity,
  Server,
  Thermometer,
  Camera,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  Box,
  CreditCard,
  Truck,
  RefreshCw,
  Pause,
  Play,
  List,
  Terminal,
  Eye,
  History,
  XCircle,
  ArrowRight,
} from "lucide-react";

interface ScanLog {
  id: string;
  parcelId: string;
  tagId: string;
  timestamp: Date;
  status: "VALID" | "UNKNOWN" | "BLOCKED" | "WRONG_HUB";
  location: string;
}

interface SystemEvent {
  id: string;
  message: string;
  type: "INFO" | "WARNING" | "ERROR" | "SUCCESS";
  timestamp: Date;
}

const GATES = [
  { id: "gate-a", name: "Inbound Gate A", type: "INBOUND" },
  { id: "sort-1", name: "Sortation Line 1", type: "SORTING" },
  { id: "dock-c", name: "Outbound Dock C", type: "OUTBOUND" },
];

const RFIDStation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"live" | "history" | "logs">(
    "live"
  );
  const [activeGate, setActiveGate] = useState(GATES[0]);
  const [isScanning, setIsScanning] = useState(true);
  const [activeParcel, setActiveParcel] = useState<Parcel | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanLog[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemEvent[]>([]);
  const [activeAnomalies, setActiveAnomalies] = useState<ScanLog[]>([]);

  // Mock Station Health
  const [health, setHealth] = useState({
    antennaStrength: 98,
    apiLatency: 45,
    temp: 24,
    connected: true,
  });

  const logsEndRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string, type: SystemEvent["type"] = "INFO") => {
    setSystemLogs((prev) => [
      {
        id: Math.random().toString(36).substr(2, 9),
        message,
        type,
        timestamp: new Date(),
      },
      ...prev.slice(0, 50),
    ]); // Keep last 50
  };

  useEffect(() => {
    addLog(`Switched to ${activeGate.name}`, "INFO");
    setScanHistory([]);
    setActiveParcel(null);
    setActiveAnomalies([]);
  }, [activeGate]);

  // Simulation Logic
  useEffect(() => {
    if (!isScanning) return;

    const interval = setInterval(() => {
      const allParcels = db.getAllParcels();
      const randomParcel =
        allParcels[Math.floor(Math.random() * allParcels.length)];

      // 10% chance of anomaly
      const isAnomaly = Math.random() < 0.1;
      const status = isAnomaly
        ? Math.random() > 0.5
          ? "WRONG_HUB"
          : "BLOCKED"
        : "VALID";

      const newScan: ScanLog = {
        id: Math.random().toString(36).substr(2, 9),
        parcelId: randomParcel.id,
        tagId: randomParcel.rfidTag,
        timestamp: new Date(),
        status: status,
        location: activeGate.name,
      };

      setScanHistory((prev) => [newScan, ...prev.slice(0, 50)]);
      setActiveParcel(randomParcel);

      if (isAnomaly) {
        setActiveAnomalies((prev) => [newScan, ...prev]);
        addLog(`Anomaly: ${status} - ${randomParcel.id}`, "ERROR");
      } else {
        addLog(`Verified: ${randomParcel.id}`, "SUCCESS");
      }

      // Metrics fluctuation
      setHealth((prev) => ({
        ...prev,
        antennaStrength: Math.max(
          85,
          Math.min(100, prev.antennaStrength + (Math.random() * 4 - 2))
        ),
        apiLatency: Math.max(
          20,
          Math.min(80, prev.apiLatency + (Math.random() * 10 - 5))
        ),
      }));
    }, 3500);

    return () => clearInterval(interval);
  }, [isScanning, activeGate]);

  const handleManualTrigger = () => {
    const allParcels = db.getAllParcels();
    const p = allParcels[0];
    const newScan: ScanLog = {
      id: Math.random().toString(36).substr(2, 9),
      parcelId: p.id,
      tagId: "UNKNOWN-TAG-ERR",
      timestamp: new Date(),
      status: "UNKNOWN",
      location: activeGate.name,
    };
    setScanHistory((prev) => [newScan, ...prev]);
    setActiveAnomalies((prev) => [newScan, ...prev]);
    setActiveParcel(p); // Show the problem parcel
    addLog(`Unknown Tag Detected: ${newScan.tagId}`, "WARNING");
  };

  return (
    <Layout role="warehouse" title="RFID Gate Operations">
      <div className="flex flex-col h-full gap-6">
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm shrink-0">
          {/* Gate Selector */}
          <div className="flex bg-slate-100 p-1 rounded-lg w-full md:w-auto">
            {GATES.map((gate) => (
              <button
                key={gate.id}
                onClick={() => setActiveGate(gate)}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${
                  activeGate.id === gate.id
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {gate.name}
              </button>
            ))}
          </div>

          {/* Health Metrics */}
          <div className="flex items-center gap-6 overflow-x-auto max-w-full px-2">
            <div className="flex items-center gap-2 text-xs font-mono">
              <div
                className={`w-2 h-2 rounded-full ${
                  health.connected ? "bg-green-500 animate-pulse" : "bg-red-500"
                }`}
              ></div>
              <span className="text-slate-500 font-bold">ANTENNA</span>
              <span className="text-slate-800 font-bold">
                {health.antennaStrength}%
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <Activity className="w-3 h-3 text-blue-500" />
              <span className="text-slate-500 font-bold">API</span>
              <span className="text-slate-800 font-bold">
                {health.apiLatency}ms
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <Thermometer className="w-3 h-3 text-orange-500" />
              <span className="text-slate-500 font-bold">TEMP</span>
              <span className="text-slate-800 font-bold">{health.temp}°C</span>
            </div>
            <div className="h-4 w-px bg-slate-300 mx-2"></div>
            <button
              onClick={() => setIsScanning(!isScanning)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                isScanning
                  ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                  : "bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100"
              }`}
            >
              {isScanning ? (
                <Pause className="w-3 h-3" />
              ) : (
                <Play className="w-3 h-3" />
              )}
              {isScanning ? "Active" : "Paused"}
            </button>
          </div>
        </div>

        {/* Tabs Header */}
        <div className="flex gap-1 shrink-0 border-b border-slate-200 px-2">
          {[
            { id: "live", label: "Live Monitor", icon: Eye },
            { id: "history", label: "Scan History", icon: History },
            { id: "logs", label: "System Logs", icon: Terminal },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.id === "logs" && activeAnomalies.length > 0 && (
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {activeAnomalies.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 min-h-0 relative">
          {/* --- LIVE MONITOR TAB --- */}
          {activeTab === "live" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full animate-in fade-in duration-300 pb-1">
              {/* Left: Camera Feed */}
              <div className="lg:col-span-5 flex flex-col h-full gap-4">
                <div className="bg-slate-900 rounded-xl relative flex-1 min-h-[300px] overflow-hidden shadow-sm group border border-slate-800">
                  {/* Status Overlay */}
                  <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-black/50 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-bold text-white">
                      LIVE REC
                    </span>
                  </div>

                  {/* Camera Placeholder */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-20">
                    <Camera className="w-20 h-20 text-white" />
                  </div>

                  {/* Scan Beam Effect */}
                  <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
                    <div className="w-full h-1 bg-green-400 shadow-[0_0_20px_rgba(74,222,128,0.8)] animate-scan-beam absolute"></div>
                  </div>

                  {/* Metadata Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="flex justify-between text-slate-300 font-mono text-xs">
                      <span>CAM-01 • {activeGate.name}</span>
                      <span>{new Date().toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>

                {/* Control Panel */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">
                    Operator Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleManualTrigger}
                      className="flex items-center justify-center gap-2 py-3 rounded-lg bg-red-50 text-red-700 border border-red-100 font-bold text-sm hover:bg-red-100 transition-colors"
                    >
                      <AlertTriangle className="w-4 h-4" /> Trigger Alert
                    </button>
                    <button className="flex items-center justify-center gap-2 py-3 rounded-lg bg-slate-50 text-slate-700 border border-slate-100 font-bold text-sm hover:bg-slate-100 transition-colors">
                      <RefreshCw className="w-4 h-4" /> Reset Gate
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Active Details & History */}
              <div className="lg:col-span-7 flex flex-col h-full gap-6">
                {/* Main Active Card */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
                  {activeParcel ? (
                    <div className="animate-in slide-in-from-right-4 duration-300">
                      {/* Status Header */}
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Last Scanned Parcel
                          </p>
                          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                            {activeParcel.id}
                          </h2>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                              Tag: {activeParcel.rfidTag.substring(0, 12)}...
                            </span>
                            {scanHistory[0]?.status === "VALID" ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">
                                <CheckCircle className="w-3 h-3" /> Verified
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100">
                                <XCircle className="w-3 h-3" />{" "}
                                {scanHistory[0]?.status}
                              </span>
                            )}
                          </div>
                        </div>
                        <div
                          className={`p-4 rounded-xl ${
                            scanHistory[0]?.status === "VALID"
                              ? "bg-green-50 text-green-600"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <Box className="w-8 h-8" />
                        </div>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 gap-6 border-t border-slate-100 pt-6">
                        <div>
                          <p className="text-xs text-slate-400 mb-1">
                            Recipient
                          </p>
                          <p className="font-medium text-slate-700">
                            {activeParcel.recipient.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {activeParcel.recipient.phone}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-1">
                            Destination
                          </p>
                          <p className="font-medium text-slate-700">
                            {activeParcel.recipient.address}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-1">
                            Payment Status
                          </p>
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-slate-400" />
                            <span className="font-medium text-slate-700">
                              {activeParcel.paymentStatus}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Weight</p>
                          <div className="flex items-center gap-2">
                            <Truck className="w-4 h-4 text-slate-400" />
                            <span className="font-medium text-slate-700">
                              {activeParcel.weight}kg
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                      <Wifi className="w-16 h-16 mb-4 opacity-20" />
                      <p className="font-medium">
                        Waiting for tag detection...
                      </p>
                    </div>
                  )}
                </div>

                {/* Recent Scans List */}
                <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-700 text-sm">
                      Recent Scans
                    </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {scanHistory.slice(0, 5).map((scan) => (
                      <div
                        key={scan.id}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100"
                      >
                        <div
                          className={`p-2 rounded-lg ${
                            scan.status === "VALID"
                              ? "bg-green-50 text-green-600"
                              : scan.status === "BLOCKED"
                              ? "bg-red-50 text-red-600"
                              : "bg-yellow-50 text-yellow-600"
                          }`}
                        >
                          {scan.status === "VALID" ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-700 truncate">
                            {scan.parcelId}
                          </p>
                          <p className="text-xs text-slate-400">
                            {scan.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-1 rounded ${
                            scan.status === "VALID"
                              ? "bg-green-100 text-green-700"
                              : scan.status === "BLOCKED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {scan.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- HISTORY TAB --- */}
          {activeTab === "history" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col animate-in fade-in">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Full Scan History</h3>
                <button
                  onClick={() => setScanHistory([])}
                  className="text-xs text-red-500 hover:underline"
                >
                  Clear History
                </button>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3">Time</th>
                      <th className="px-6 py-3">Parcel ID</th>
                      <th className="px-6 py-3">Tag ID</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scanHistory.map((scan) => (
                      <tr key={scan.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3 text-slate-500">
                          {scan.timestamp.toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-3 font-medium text-slate-900">
                          {scan.parcelId}
                        </td>
                        <td className="px-6 py-3 font-mono text-xs text-slate-400">
                          {scan.tagId}
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              scan.status === "VALID"
                                ? "bg-green-50 text-green-700"
                                : scan.status === "BLOCKED"
                                ? "bg-red-50 text-red-700"
                                : "bg-yellow-50 text-yellow-700"
                            }`}
                          >
                            {scan.status}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-slate-500">
                          {scan.location}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- LOGS TAB --- */}
          {activeTab === "logs" && (
            <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm overflow-hidden h-full flex flex-col animate-in fade-in">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
                <h3 className="font-mono font-bold text-slate-200 flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> System Logs
                </h3>
                <div className="flex gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 font-mono text-xs space-y-2">
                {systemLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex gap-3 border-b border-slate-800/50 pb-1"
                  >
                    <span className="text-slate-500 shrink-0">
                      [{log.timestamp.toLocaleTimeString()}]
                    </span>
                    <span
                      className={`font-bold shrink-0 w-20 ${
                        log.type === "ERROR"
                          ? "text-red-500"
                          : log.type === "WARNING"
                          ? "text-yellow-500"
                          : log.type === "SUCCESS"
                          ? "text-green-500"
                          : "text-blue-500"
                      }`}
                    >
                      {log.type}
                    </span>
                    <span className="text-slate-300">{log.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default RFIDStation;
