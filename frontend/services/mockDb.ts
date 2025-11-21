import {
  Parcel,
  ParcelStatus,
  Anomaly,
  Courier,
  IoTSensorData,
} from "../types";

// Helper to generate mock IoT data
const generateTelemetry = (
  count: number,
  isTampered: boolean
): IoTSensorData[] => {
  const data: IoTSensorData[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const time = new Date(now - (count - i) * 3600000).toISOString(); // Every hour
    data.push({
      timestamp: time,
      temperature: 18 + Math.random() * 5, // 18-23 degrees
      humidity: 40 + Math.random() * 10,
      shock_g: Math.random() * 0.5, // Normal vibration
      light_lux: isTampered && i > count - 2 ? 450 : 0, // Dark inside box unless tampered recently
      battery: 100 - i * 0.5,
      is_seal_broken: isTampered && i > count - 2,
    });
  }
  // Add a specific shock event for demo
  if (data.length > 5) {
    data[4].shock_g = 2.4; // Drop detected
  }
  return data;
};

// Initial Mock Data
const INITIAL_PARCELS: Parcel[] = [
  {
    id: "YL-123456789DZ",
    rfidTag: "e280689400005002849a",
    sender: {
      name: "Tech Store Algiers",
      address: "123 Didouche Mourad, Algiers",
    },
    recipient: {
      name: "Amine Khelif",
      address: "456 Oran Seafront, Oran",
      phone: "+213 555 123 456",
      email: "amine@example.com",
    },
    details: {
      weight: 2.5,
      dimensions: "30x20x10",
      codAmount: 5000,
      value: 12000,
    },
    status: ParcelStatus.OUT_FOR_DELIVERY,
    currentLocation: { lat: 35.6911, lng: -0.6417, name: "Oran, Algeria" },
    courierId: "COU-001",
    assignedToManifest: true,
    history: [
      {
        id: "e1",
        status: ParcelStatus.REGISTERED,
        description: "Parcel registered",
        location: "Algiers Hub",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "e2",
        status: ParcelStatus.IN_TRANSIT,
        description: "Departed Algiers Hub",
        location: "Algiers Hub",
        timestamp: new Date(Date.now() - 43200000).toISOString(),
      },
      {
        id: "e3",
        status: ParcelStatus.OUT_FOR_DELIVERY,
        description: "Out for delivery",
        location: "Oran Center",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
    ],
    telemetry: generateTelemetry(24, false),
  },
  {
    id: "YL-987654321DZ",
    rfidTag: "a1b2c3d4e5f600001111",
    sender: { name: "Fashion Nova", address: "Setif Mall" },
    recipient: {
      name: "Sara Benali",
      address: "Constantine City Center",
      phone: "+213 666 987 654",
      email: "sara@example.com",
    },
    details: { weight: 0.8, dimensions: "15x10x5", codAmount: 0, value: 3000 },
    status: ParcelStatus.REGISTERED,
    currentLocation: { lat: 36.1905, lng: 5.4137, name: "Setif Hub" },
    assignedToManifest: false,
    history: [
      {
        id: "e4",
        status: ParcelStatus.REGISTERED,
        description: "Parcel registered",
        location: "Setif Hub",
        timestamp: new Date().toISOString(),
      },
    ],
    telemetry: generateTelemetry(5, true), // Tampered
  },
  // Unassigned parcel for demoing anomalies
  {
    id: "YL-UNASSIGNED-01",
    rfidTag: "ffff0000ffff00001234",
    sender: { name: "Unknown", address: "Unknown" },
    recipient: { name: "Unknown", address: "Unknown", phone: "", email: "" },
    details: { weight: 1.0, dimensions: "10x10x10", codAmount: 0, value: 0 },
    status: ParcelStatus.REGISTERED,
    currentLocation: { lat: 36.7528, lng: 3.042, name: "Algiers Central" },
    assignedToManifest: false,
    history: [],
    telemetry: [],
  },
];

const INITIAL_COURIERS: Courier[] = [
  {
    id: "COU-001",
    name: "Karim Z.",
    vehicleId: "VAN-01",
    phone: "0550123456",
    currentLocation: { lat: 35.705, lng: -0.63 },
    status: "ACTIVE",
  },
  {
    id: "COU-002",
    name: "Nadia B.",
    vehicleId: "VAN-02",
    phone: "0550987654",
    currentLocation: { lat: 36.7528, lng: 3.042 },
    status: "IDLE",
  },
];

const INITIAL_ANOMALIES: Anomaly[] = [
  {
    id: "AN-001",
    type: "ROUTE_DEVIATION",
    severity: "CRITICAL",
    parcelId: "YL-123456789DZ",
    courierId: "COU-001",
    description: "Vehicle deviated 2.1km from optimal route in Oran sector.",
    timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 mins ago
    resolved: false,
  },
  {
    id: "AN-002",
    type: "LONG_STOP",
    severity: "WARNING",
    parcelId: "YL-555555555DZ",
    courierId: "COU-002",
    description: "Stationary for > 15 mins at unauthorized location.",
    timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    resolved: true,
  },
  {
    id: "AN-003",
    type: "SECURITY_BREACH",
    severity: "CRITICAL",
    parcelId: "YL-987654321DZ",
    description:
      "Tamper-evident seal compromised - Light exposure and seal break detected simultaneously",
    timestamp: new Date(Date.now() - 900000).toISOString(), // 15 mins ago
    resolved: false,
  },
];

export interface QueryFilter {
  table: "parcels" | "couriers" | "anomalies";
  filters?: Record<string, string | number | boolean>;
}

class MockDatabase {
  private parcels: Parcel[] = INITIAL_PARCELS;
  private anomalies: Anomaly[] = INITIAL_ANOMALIES;
  private couriers: Courier[] = INITIAL_COURIERS;

  getParcel(id: string): Parcel | undefined {
    return this.parcels.find((p) => p.id === id);
  }

  getAllParcels(): Parcel[] {
    return this.parcels;
  }

  getRecentParcels(limit: number): Parcel[] {
    return this.parcels.slice(0, limit);
  }

  addParcel(parcel: Parcel) {
    this.parcels.unshift(parcel);
  }

  updateParcelStatus(id: string, status: ParcelStatus, location: string) {
    const parcel = this.parcels.find((p) => p.id === id);
    if (parcel) {
      parcel.status = status;
      parcel.currentLocation.name = location;
      parcel.history.unshift({
        id: Math.random().toString(36).substr(2, 9),
        status,
        description: `Status updated to ${status.replace("_", " ")}`,
        location,
        timestamp: new Date().toISOString(),
      });
    }
  }

  getAnomalies(): Anomaly[] {
    return this.anomalies;
  }

  // Used by Agentic AI to insert real alerts
  addAnomaly(anomaly: Anomaly) {
    // Prevent duplicate IDs in mock state
    if (!this.anomalies.find((a) => a.id === anomaly.id)) {
      this.anomalies.unshift(anomaly);
    }
  }

  getCouriers(): Courier[] {
    return this.couriers;
  }

  updateCourierStatus(id: string, status: Courier["status"]) {
    const c = this.couriers.find((c) => c.id === id);
    if (c) c.status = status;
  }

  // Simulate Scanning Logic
  scanForCourier(
    courierId: string,
    scannedRfidTags: string[]
  ): { verified: Parcel[]; unassigned: Parcel[]; missing: Parcel[] } {
    const assigned = this.parcels.filter(
      (p) => p.assignedToManifest && p.courierId === courierId
    );
    const scanned = this.parcels.filter((p) =>
      scannedRfidTags.includes(p.rfidTag)
    );
    const verified = scanned.filter(
      (p) => p.assignedToManifest && p.courierId === courierId
    );
    const unassigned = scanned.filter(
      (p) => !p.assignedToManifest || p.courierId !== courierId
    );
    const verifiedIds = verified.map((p) => p.id);
    const missing = assigned.filter((p) => !verifiedIds.includes(p.id));

    return { verified, unassigned, missing };
  }

  // "SQL" Execution Simulation
  // This method takes a structured query object (generated by AI) and executes it against the arrays
  executeQuery(query: QueryFilter): any[] {
    let dataset: any[] = [];

    // 1. Select Table
    switch (query.table) {
      case "parcels":
        dataset = this.parcels;
        break;
      case "couriers":
        dataset = this.couriers;
        break;
      case "anomalies":
        dataset = this.anomalies;
        break;
      default:
        return [];
    }

    // 2. Apply Filters (simulating WHERE clause)
    if (query.filters) {
      return dataset.filter((item) => {
        return Object.entries(query.filters!).every(([key, value]) => {
          // Handle nested properties like 'recipient.name' or 'status'
          const keys = key.split(".");
          let val = item;
          for (const k of keys) {
            val = val?.[k];
          }

          if (typeof value === "string") {
            return String(val).toLowerCase().includes(value.toLowerCase());
          }
          return val === value;
        });
      });
    }

    return dataset;
  }
}

export const db = new MockDatabase();
