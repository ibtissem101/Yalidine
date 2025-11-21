
import React from 'react';
import { MemoryRouter as Router, Routes, Route } from 'react-router-dom';

// Public
import Home from './pages/Home';
import Tracking from './pages/Tracking';

// Operator
import RegisterParcel from './pages/operator/RegisterParcel';
import ManageShipments from './pages/operator/ManageShipments';
import FleetManagement from './pages/operator/FleetManagement';

// Courier
import CourierHome from './pages/courier/CourierHome';
import ScanVerification from './pages/courier/ScanVerification';
import CourierManifest from './pages/courier/CourierManifest';
import DeliveryAction from './pages/courier/DeliveryAction';

// Warehouse
import RFIDStation from './pages/warehouse/RFIDStation';

// Admin
import Dashboard from './pages/admin/Dashboard';
import LiveTracking from './pages/admin/LiveTracking';
import VehicleTracking from './pages/admin/VehicleTracking'; // Kept for direct linking if needed
import SecurityMonitor from './pages/admin/SecurityMonitor';
import AgenticHub from './pages/admin/AgenticHub';

// Common
import Settings from './pages/Settings';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/track/:id" element={<Tracking />} />
        
        {/* Operator Routes */}
        <Route path="/operator/register" element={<RegisterParcel />} />
        <Route path="/operator/manage" element={<ManageShipments />} />
        <Route path="/operator/fleet" element={<FleetManagement />} />
        <Route path="/fleet/track/:id" element={<VehicleTracking />} />
        
        {/* Courier Routes */}
        <Route path="/courier" element={<CourierHome />} />
        <Route path="/courier/manifest" element={<CourierManifest />} />
        <Route path="/courier/deliver/:id" element={<DeliveryAction />} />
        <Route path="/courier/scan" element={<ScanVerification />} />
        
        {/* Warehouse Routes */}
        <Route path="/warehouse/rfid" element={<RFIDStation />} />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/map" element={<LiveTracking />} />
        <Route path="/admin/security" element={<SecurityMonitor />} />
        <Route path="/admin/agents" element={<AgenticHub />} />
        
        {/* Common */}
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
};

export default App;
