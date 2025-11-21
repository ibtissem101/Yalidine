
import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  User, 
  Bell, 
  Lock, 
  Printer, 
  Smartphone, 
  Save, 
  CheckCircle2, 
  Shield, 
  Mail, 
  Wifi,
  CreditCard,
  Globe,
  RefreshCw,
  Camera,
  Zap
} from 'lucide-react';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'hardware' | 'security'>('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [avatarSeed, setAvatarSeed] = useState('Felix');

  // Form State
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@yalidine.com',
    phone: '+213 550 123 456',
    language: 'English (US)',
    role: 'Senior Logistics Operator'
  });

  const [security, setSecurity] = useState({
    currentPass: '',
    newPass: '',
    confirmPass: ''
  });

  // Toggles State
  const [settings, setSettings] = useState({
    emailNotifs: true,
    smsNotifs: true,
    pushNotifs: false,
    marketing: false,
    autoPrint: true,
    rfidBeep: true,
    highContrast: false,
    locationTracking: true
  });

  const handleSave = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const rotateAvatar = () => {
    const seeds = ['Felix', 'Aneka', 'Bob', 'Callie', 'Leo', 'Milo'];
    const random = seeds[Math.floor(Math.random() * seeds.length)];
    setAvatarSeed(random);
  };

  return (
    <Layout role="admin" title="System Settings">
      <div className="max-w-6xl mx-auto h-full flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 flex-none space-y-2">
          {[
            { id: 'profile', label: 'My Profile', icon: User, desc: 'Account details & role' },
            { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Alert preferences' },
            { id: 'hardware', label: 'Devices & Hardware', icon: Printer, desc: 'Printers, Scanners, RFID' },
            { id: 'security', label: 'Security', icon: Shield, desc: 'Password & 2FA' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center gap-3 group ${
                activeTab === item.id 
                ? 'bg-white border-orange-200 shadow-md ring-1 ring-orange-100' 
                : 'bg-transparent border-transparent hover:bg-white/50 hover:border-slate-200'
              }`}
            >
              <div className={`p-2 rounded-xl transition-colors ${activeTab === item.id ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-500 group-hover:text-slate-700'}`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className={`font-bold text-sm ${activeTab === item.id ? 'text-slate-800' : 'text-slate-500 group-hover:text-slate-800'}`}>{item.label}</p>
                <p className="text-[10px] text-slate-400 hidden md:block">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col min-h-0">
          
          {/* Success Toast */}
          {showSuccess && (
            <div className="absolute top-0 left-0 right-0 bg-green-500 text-white text-xs font-bold py-3 text-center animate-in slide-in-from-top-full z-50 shadow-lg">
              Settings saved successfully!
            </div>
          )}

          <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
            
            {/* --- PROFILE TAB --- */}
            {activeTab === 'profile' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-1">My Profile</h2>
                  <p className="text-slate-500 text-sm">Manage your personal information and workspace preferences.</p>
                </div>

                <div className="flex items-center gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="relative group cursor-pointer" onClick={rotateAvatar}>
                    <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-md overflow-hidden">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} alt="Profile" className="w-full h-full" />
                    </div>
                    <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <RefreshCw className="text-white w-6 h-6" />
                    </div>
                    <div className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-sm border border-slate-100">
                         <Camera className="w-3 h-3 text-slate-500" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-slate-800">{profile.name}</h3>
                    <p className="text-slate-500 text-sm">{profile.role}</p>
                    <div className="flex gap-2 mt-3">
                        <span className="inline-flex items-center px-2 py-1 bg-orange-100 text-orange-700 text-[10px] font-bold uppercase tracking-wide rounded border border-orange-200">
                        Admin
                        </span>
                        <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wide rounded border border-blue-200">
                        HQ-Algiers
                        </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input 
                        type="text" 
                        value={profile.name}
                        onChange={(e) => setProfile({...profile, name: e.target.value})}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                    <input 
                        type="email" 
                        value={profile.email}
                        onChange={(e) => setProfile({...profile, email: e.target.value})}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                    <input 
                        type="tel" 
                        value={profile.phone}
                        onChange={(e) => setProfile({...profile, phone: e.target.value})}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Language</label>
                    <select 
                        value={profile.language}
                        onChange={(e) => setProfile({...profile, language: e.target.value})}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                    >
                      <option>English (US)</option>
                      <option>Français</option>
                      <option>Arabic</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* --- NOTIFICATIONS TAB --- */}
            {activeTab === 'notifications' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-1">Notifications</h2>
                  <p className="text-slate-500 text-sm">Control how and when you receive alerts.</p>
                </div>

                <div className="space-y-4">
                  {[
                      { key: 'emailNotifs', label: 'Email Notifications', desc: 'Receive daily summaries and reports.', icon: Mail, color: 'text-blue-600', bg: 'bg-blue-100' },
                      { key: 'smsNotifs', label: 'SMS Alerts', desc: 'Instant alerts for critical anomalies.', icon: Smartphone, color: 'text-green-600', bg: 'bg-green-100' },
                      { key: 'pushNotifs', label: 'Push Notifications', desc: 'Browser popups for incoming parcels.', icon: Bell, color: 'text-purple-600', bg: 'bg-purple-100' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-colors">
                        <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-xl ${item.bg} ${item.color}`}>
                            <item.icon className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800">{item.label}</p>
                            <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        </div>
                        <button 
                            onClick={() => toggle(item.key as keyof typeof settings)} 
                            className={`w-12 h-6 rounded-full transition-all duration-300 relative ${settings[item.key as keyof typeof settings] ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-slate-300'}`}
                        >
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-300 ${settings[item.key as keyof typeof settings] ? 'left-7' : 'left-1'}`}></div>
                        </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- HARDWARE TAB --- */}
            {activeTab === 'hardware' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-1">Hardware & Devices</h2>
                  <p className="text-slate-500 text-sm">Configure connected peripherals for your station.</p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {/* Printer Config */}
                  <div className="p-6 border border-slate-200 rounded-2xl shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-100 rounded-lg">
                                <Printer className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">Label Printer</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    <span className="text-xs font-mono text-slate-500">ONLINE</span>
                                </div>
                            </div>
                        </div>
                        <button className="text-xs font-bold text-brand-orange border border-orange-200 bg-orange-50 px-3 py-1.5 rounded-lg hover:bg-orange-100 transition-colors">
                            Test Print
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                      <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-slate-200">
                        <option>Zebra ZD420 (Connected)</option>
                        <option>Brother QL-820NWB</option>
                        <option>Save as PDF</option>
                      </select>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm font-bold text-slate-600">Auto-print after registration</span>
                        <button onClick={() => toggle('autoPrint')} className={`w-10 h-5 rounded-full transition-all duration-300 relative ${settings.autoPrint ? 'bg-green-500' : 'bg-slate-300'}`}>
                          <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all duration-300 ${settings.autoPrint ? 'left-6' : 'left-1'}`}></div>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Scanner Config */}
                  <div className="p-6 border border-slate-200 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-slate-100 rounded-lg">
                            <Wifi className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">RFID Gate Settings</h3>
                            <p className="text-xs text-slate-500">Gate ID: <span className="font-mono">G-A01</span></p>
                        </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                           <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Antenna Power</span>
                           <span>92%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
                          <div className="bg-gradient-to-r from-orange-400 to-orange-600 w-[92%] h-full rounded-full shadow-sm"></div>
                        </div>
                      </div>
                       <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-600">Audible Beep on Scan</span>
                        <button onClick={() => toggle('rfidBeep')} className={`w-10 h-5 rounded-full transition-all duration-300 relative ${settings.rfidBeep ? 'bg-green-500' : 'bg-slate-300'}`}>
                          <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all duration-300 ${settings.rfidBeep ? 'left-6' : 'left-1'}`}></div>
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* --- SECURITY TAB --- */}
            {activeTab === 'security' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-1">Security</h2>
                  <p className="text-slate-500 text-sm">Protect your account and API access.</p>
                </div>

                <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl border border-orange-100 flex flex-col sm:flex-row items-start gap-4">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm text-orange-600 border border-orange-100">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-orange-900">Two-Factor Authentication</h3>
                    <p className="text-xs text-orange-800/80 mt-1 mb-4 leading-relaxed">
                        Add an extra layer of security to your account by requiring a verification code whenever you sign in.
                    </p>
                    <button className="bg-orange-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-orange-500/20 hover:bg-orange-700 transition-colors hover:-translate-y-0.5 transform">
                      Enable 2FA
                    </button>
                  </div>
                </div>

                 <div className="space-y-5 pt-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">Current Password</label>
                      <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={security.currentPass}
                        onChange={(e) => setSecurity({...security, currentPass: e.target.value})}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" 
                    />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">New Password</label>
                        <input 
                            type="password" 
                            placeholder="••••••••" 
                            value={security.newPass}
                            onChange={(e) => setSecurity({...security, newPass: e.target.value})}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" 
                        />
                      </div>
                       <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Confirm Password</label>
                        <input 
                            type="password" 
                            placeholder="••••••••" 
                            value={security.confirmPass}
                            onChange={(e) => setSecurity({...security, confirmPass: e.target.value})}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" 
                        />
                      </div>
                    </div>
                 </div>
              </div>
            )}

          </div>

          {/* Footer Actions */}
          <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 flex-none">
             <button className="px-6 py-3 text-slate-500 font-bold text-sm hover:bg-slate-200 rounded-xl transition-colors">
               Cancel
             </button>
             <button 
              onClick={handleSave}
              disabled={isLoading}
              className="px-8 py-3 bg-slate-900 text-white font-bold text-sm rounded-xl shadow-lg shadow-slate-300 hover:bg-slate-800 hover:shadow-xl transition-all flex items-center gap-2 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
            >
               {isLoading ? (
                 <>
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   Saving...
                 </>
               ) : (
                 <>
                   <Save className="w-4 h-4" /> Save Changes
                 </>
               )}
             </button>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default Settings;
