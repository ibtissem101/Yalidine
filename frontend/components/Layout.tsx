import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ChatBot from "./ChatBot";
import { db } from "../services/mockDb";
import { Anomaly } from "../types";
import {
  Truck,
  Package,
  BarChart3,
  ScanLine,
  Globe,
  LogOut,
  LayoutDashboard,
  Map,
  BoxSelect,
  Search,
  Settings,
  Bell,
  Menu,
  X,
  Users,
  History,
  ShieldAlert,
  MessageSquareText,
  Check,
  AlertTriangle,
  Clock,
  BrainCircuit,
  Bot,
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  activeSection?: string;
  role?: "admin" | "operator" | "courier" | "warehouse" | "public";
}

const Layout: React.FC<LayoutProps> = ({
  children,
  title,
  role = "public",
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Notification State
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Anomaly[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load initial anomalies as notifications
    const alerts = db.getAnomalies();
    setNotifications(alerts);

    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    navigate("/");
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    setIsNotificationsOpen(false);
  };

  const handleNotificationClick = (id: string) => {
    navigate("/admin/dashboard"); // Navigate to dashboard where alerts are detailed
    setIsNotificationsOpen(false);
  };

  // Define all navigation groups
  const allNavGroups = [
    {
      id: "admin_overview",
      label: "Overview",
      items: [
        {
          icon: LayoutDashboard,
          label: "Command Center",
          path: "/admin/dashboard",
        },
        { icon: Map, label: "Live Tracking", path: "/admin/map" },
        {
          icon: ShieldAlert,
          label: "Security & Tampering",
          path: "/admin/security",
        },
        {
          icon: BrainCircuit,
          label: "Agentic Operations",
          path: "/admin/agents",
        },
      ],
    },
    {
      id: "ops_tools",
      label: "Operations",
      items: [
        { icon: Package, label: "Register Parcel", path: "/operator/register" },
        {
          icon: BoxSelect,
          label: "Parcel Management",
          path: "/operator/manage",
        },
        { icon: Users, label: "Fleet Management", path: "/operator/fleet" },
      ],
    },
    {
      id: "warehouse_tools",
      label: "Warehouse",
      items: [
        { icon: ScanLine, label: "RFID Gate Station", path: "/warehouse/rfid" },
      ],
    },
    {
      id: "courier_tools",
      label: "Courier App",
      items: [
        { icon: LayoutDashboard, label: "Dashboard", path: "/courier" },
        { icon: Truck, label: "My Route", path: "/courier/manifest" },
        { icon: ScanLine, label: "Load Verification", path: "/courier/scan" },
      ],
    },
    {
      id: "public_tools",
      label: "Public Tools",
      items: [{ icon: Search, label: "Tracking Page", path: "/" }],
    },
  ];

  // Filter navigation based on role
  const getNavGroupsForRole = () => {
    // Unified Desktop Experience for Internal Roles (Admin, Operator, Warehouse)
    if (["admin", "operator", "warehouse"].includes(role)) {
      return allNavGroups.filter(
        (g) =>
          g.id === "admin_overview" ||
          g.id === "ops_tools" ||
          g.id === "warehouse_tools"
      );
    }

    // Mobile/Specific Views
    if (role === "courier") {
      return allNavGroups.filter((g) => g.id === "courier_tools");
    }

    // Public View
    return allNavGroups.filter((g) => g.id === "public_tools");
  };

  const navGroups = getNavGroupsForRole();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-[#F3F4F6] font-sans text-slate-800">
      {/* Chatbot Overlay */}
      <ChatBot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed md:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 shadow-[4px_0_24px_rgba(0,0,0,0.02)]
        transform transition-transform duration-300 ease-in-out flex flex-col
        ${
          isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }
      `}
      >
        {/* Logo Area */}
        <div className="h-20 flex items-center px-8 border-b border-slate-100">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-2.5 rounded-xl shadow-lg shadow-orange-500/20">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight text-slate-900">
                Yalidine
              </h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {role === "public" ? "Logistics" : `${role} Portal`}
              </p>
            </div>
          </div>
          <button
            className="md:hidden ml-auto text-slate-400"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
          {navGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                {group.label}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                      ${
                        isActive(item.path)
                          ? "bg-orange-50 text-orange-700 shadow-sm ring-1 ring-orange-200"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }
                    `}
                  >
                    <item.icon
                      className={`w-5 h-5 transition-colors ${
                        isActive(item.path)
                          ? "text-orange-600"
                          : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                    {item.label}
                    {isActive(item.path) && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-500" />
                    )}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User Profile Snippet */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all group">
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                alt="User"
                className="w-full h-full"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate group-hover:text-orange-600 transition-colors">
                John Doe
              </p>
              <p className="text-xs text-slate-500 truncate capitalize">
                {role}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30 flex-none">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex flex-col">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                {title || "Dashboard"}
              </h2>
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
                <span>Home</span>
                <span className="text-slate-300">/</span>
                <span className="capitalize">{role}</span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-700 font-medium capitalize">
                  {title}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Chat with Yalidine AI */}
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all shadow-sm border font-medium ${
                isChatOpen
                  ? "bg-orange-500 text-white border-orange-600"
                  : "bg-white text-slate-700 border-slate-200 hover:text-orange-600 hover:border-orange-300 hover:bg-orange-50"
              }`}
              title="Chat with YALIDINE AI"
            >
              <Bot className="w-5 h-5" />
              <span className="hidden sm:inline">Chat with Yalidine AI</span>
              <span className="sm:hidden">AI Chat</span>
            </button>

            <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block"></div>

            {/* Notification Center */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`p-2 rounded-full relative transition-colors ${
                  isNotificationsOpen
                    ? "bg-orange-50 text-orange-600"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotificationsOpen && (
                <div className="absolute right-0 top-full mt-4 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-sm text-slate-800">
                      Notifications
                    </h3>
                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearNotifications}
                        className="text-[10px] font-bold text-slate-400 hover:text-brand-orange uppercase tracking-wide"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto custom-scrollbar">
                    {notifications.length > 0 ? (
                      <div className="divide-y divide-slate-50">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => handleNotificationClick(n.id)}
                            className="p-4 hover:bg-slate-50 transition-colors cursor-pointer group"
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span
                                className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                                  n.severity === "CRITICAL"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                {n.type.replace("_", " ")}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                <Clock className="w-3 h-3 inline mr-1" />
                                {new Date(n.timestamp).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-700 mt-1 group-hover:text-brand-orange transition-colors line-clamp-2">
                              {n.description}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              ID: {n.parcelId || n.courierId || "Unknown"}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center">
                        <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Check className="w-5 h-5 text-slate-300" />
                        </div>
                        <p className="text-xs font-bold text-slate-400">
                          All caught up!
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-2 bg-slate-50 text-center border-t border-slate-100">
                    <button
                      onClick={() => {
                        navigate("/settings");
                        setIsNotificationsOpen(false);
                      }}
                      className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase"
                    >
                      Notification Settings
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => navigate("/settings")}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 relative overflow-hidden bg-[#F3F4F6]">
          <div className="absolute inset-0 overflow-y-auto p-6 md:p-8">
            <div className="max-w-7xl mx-auto h-full flex flex-col">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
