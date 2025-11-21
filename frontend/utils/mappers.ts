import { Parcel, ParcelStatus, Courier, ParcelEvent, IoTSensorData } from "../types";

export const mapBackendParcelToFrontend = (backendParcel: any): Parcel => {
  return {
    id: backendParcel.id,
    rfidTag: backendParcel.rfidTag,
    sender: {
      name: "Unknown Sender", // Backend doesn't store this yet
      address: "Unknown Address",
    },
    recipient: {
      name: backendParcel.recipientName,
      address: backendParcel.recipientAddress,
      phone: backendParcel.recipientPhone,
      email: "unknown@example.com", // Backend doesn't store this
    },
    details: {
      weight: backendParcel.weight,
      dimensions: backendParcel.dimensions,
      codAmount: 0, // Backend doesn't store this
      value: 0, // Backend doesn't store this
    },
    status: backendParcel.status as ParcelStatus,
    currentLocation: {
      lat: backendParcel.currentLocation.lat,
      lng: backendParcel.currentLocation.lng,
      name: backendParcel.currentLocation.name,
    },
    courierId: backendParcel.assignedCourierId || undefined,
    history: (backendParcel.history || []).map((h: any) => ({
      id: h.id?.toString() || Date.now().toString(),
      status: h.status as ParcelStatus,
      description: h.notes || h.status,
      location: h.location,
      timestamp: h.timestamp,
    })),
    telemetry: (backendParcel.telemetry || []).map((t: any) => ({
      timestamp: t.timestamp,
      temperature: t.temperature || 0,
      humidity: t.humidity || 0,
      shock_g: t.shock_g || 0,
      light_lux: t.light_lux || 0,
      battery: 100, // Mock
      is_seal_broken: t.is_seal_broken,
    })),
    assignedToManifest: backendParcel.assignedToManifest,
  };
};

export const mapBackendCourierToFrontend = (backendCourier: any): Courier => {
  return {
    id: backendCourier.id,
    name: backendCourier.name,
    vehicleId: backendCourier.vehiclePlate, // Mapping plate to vehicleId
    phone: backendCourier.phone,
    currentLocation: {
      lat: backendCourier.currentLocationLat || 0,
      lng: backendCourier.currentLocationLng || 0,
    },
    status: backendCourier.status as 'IDLE' | 'ACTIVE' | 'OFFLINE',
  };
};
