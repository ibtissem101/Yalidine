const API_BASE_URL = "http://localhost:3000/api";

export interface ApiParcel {
  id: string;
  rfidTag: string;
  status: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  weight: number;
  dimensions: string;
  currentLocation: {
    lat: number;
    lng: number;
    name: string;
  };
  destination: {
    lat: number;
    lng: number;
    address: string;
  };
  assignedCourierId?: string;
  courierName?: string;
  courierPhone?: string;
  assignedToManifest: boolean;
  telemetry: any[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiCourier {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  vehiclePlate: string;
  currentLocation: {
    lat: number;
    lng: number;
  };
  status: string;
  assignedParcels: number;
  activeDeliveries: any[];
}

export const apiService = {
  // Parcels
  async getAllParcels(params?: {
    status?: string;
    search?: string;
  }): Promise<ApiParcel[]> {
    const query = new URLSearchParams(params as any).toString();
    const response = await fetch(`${API_BASE_URL}/parcels?${query}`);
    if (!response.ok) throw new Error("Failed to fetch parcels");
    return response.json();
  },

  async getParcel(id: string): Promise<ApiParcel> {
    const response = await fetch(`${API_BASE_URL}/parcels/${id}`);
    if (!response.ok) throw new Error("Failed to fetch parcel");
    return response.json();
  },

  async createParcel(data: any): Promise<ApiParcel> {
    const response = await fetch(`${API_BASE_URL}/parcels`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to create parcel");
    return response.json();
  },

  async updateParcelStatus(
    id: string,
    status: string,
    notes?: string,
    location?: string
  ) {
    const response = await fetch(`${API_BASE_URL}/parcels/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes, location }),
    });
    if (!response.ok) throw new Error("Failed to update parcel");
    return response.json();
  },

  async getParcelHistory(id: string) {
    const response = await fetch(`${API_BASE_URL}/parcels/${id}/history`);
    if (!response.ok) throw new Error("Failed to fetch history");
    return response.json();
  },

  // Couriers
  async getAllCouriers(): Promise<ApiCourier[]> {
    const response = await fetch(`${API_BASE_URL}/couriers`);
    if (!response.ok) throw new Error("Failed to fetch couriers");
    return response.json();
  },

  async getCourier(id: string): Promise<ApiCourier> {
    const response = await fetch(`${API_BASE_URL}/couriers/${id}`);
    if (!response.ok) throw new Error("Failed to fetch courier");
    return response.json();
  },

  async updateCourierLocation(id: string, lat: number, lng: number) {
    const response = await fetch(`${API_BASE_URL}/couriers/${id}/location`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lng }),
    });
    if (!response.ok) throw new Error("Failed to update location");
    return response.json();
  },

  async updateCourierStatus(id: string, status: string) {
    const response = await fetch(`${API_BASE_URL}/couriers/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error("Failed to update status");
    return response.json();
  },

  // Security
  async getSecurityEvents() {
    const response = await fetch(`${API_BASE_URL}/security/events`);
    if (!response.ok) throw new Error("Failed to fetch security events");
    return response.json();
  },

  async getSecurityStats() {
    const response = await fetch(`${API_BASE_URL}/security/stats`);
    if (!response.ok) throw new Error("Failed to fetch security stats");
    return response.json();
  },

  async quarantineParcel(parcelId: string) {
    const response = await fetch(
      `${API_BASE_URL}/security/quarantine/${parcelId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }
    );
    if (!response.ok) throw new Error("Failed to quarantine");
    return response.json();
  },

  async disableTag(parcelId: string) {
    const response = await fetch(
      `${API_BASE_URL}/security/disable-tag/${parcelId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }
    );
    if (!response.ok) throw new Error("Failed to disable tag");
    return response.json();
  },

  // Tracking
  async trackParcel(identifier: string) {
    const response = await fetch(`${API_BASE_URL}/tracking/${identifier}`);
    if (!response.ok) throw new Error("Failed to track parcel");
    return response.json();
  },

  // Analytics
  async getDashboardAnalytics() {
    const response = await fetch(`${API_BASE_URL}/analytics/dashboard`);
    if (!response.ok) throw new Error("Failed to fetch analytics");
    return response.json();
  },

  // AI Chat
  async sendChatMessage(message: string, context?: string) {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, context }),
    });
    if (!response.ok) throw new Error("Failed to send message");
    return response.json();
  },
};
