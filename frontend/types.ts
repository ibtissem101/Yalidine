export enum ParcelStatus {
  REGISTERED = 'REGISTERED',
  WAREHOUSE_IN = 'WAREHOUSE_IN',
  SORTED = 'SORTED',
  IN_TRANSIT = 'IN_TRANSIT',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  EXCEPTION = 'EXCEPTION', // Missing or Unassigned
}

export interface ParcelEvent {
  id: string;
  status: ParcelStatus;
  description: string;
  location: string;
  timestamp: string;
}

export interface IoTSensorData {
  timestamp: string;
  temperature: number; // Celsius
  humidity: number; // %
  shock_g: number; // G-force impact
  light_lux: number; // Box open/close detection
  battery: number; // %
  is_seal_broken: boolean;
}

export interface Parcel {
  id: string;
  rfidTag: string;
  sender: {
    name: string;
    address: string;
  };
  recipient: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
  details: {
    weight: number;
    dimensions: string;
    codAmount: number;
    value: number;
  };
  status: ParcelStatus;
  currentLocation: {
    lat: number;
    lng: number;
    name: string;
  };
  courierId?: string;
  history: ParcelEvent[];
  telemetry?: IoTSensorData[]; // New field for sensor history
  assignedToManifest: boolean;
}

export interface Anomaly {
  id: string;
  type: 'ROUTE_DEVIATION' | 'LONG_STOP' | 'WRONG_HUB' | 'MISSING_SCAN' | 'SECURITY_BREACH';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  parcelId?: string;
  courierId?: string;
  description: string;
  timestamp: string;
  resolved: boolean;
}

export interface Courier {
  id: string;
  name: string;
  vehicleId: string;
  phone: string;
  currentLocation: {
    lat: number;
    lng: number;
  };
  status: 'IDLE' | 'ACTIVE' | 'OFFLINE';
}