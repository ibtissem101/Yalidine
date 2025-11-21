import { Parcel, Anomaly, Courier } from "../types";
import { db } from "./mockDb";

// 1. Define the Tools the Agents can "Call"
export interface AgentTool {
  name: string;
  description: string;
  execute: (params: any) => Promise<string>;
}

export const AGENT_TOOLS: Record<string, AgentTool> = {
  LOCK_SMART_SEAL: {
    name: "lock_smart_seal",
    description:
      "Remotely engages the physical electromagnetic lock on a parcel or truck.",
    execute: async ({ id, reason }) => {
      const parcel = db.getParcel(id);
      if (parcel) {
        // Add a real anomaly to the dashboard
        db.addAnomaly({
          id: `SEC-${Math.floor(Math.random() * 1000)}`,
          type: "SECURITY_BREACH",
          severity: "CRITICAL",
          parcelId: id,
          description: `Agent 'Sentinel' engaged Smart Lock. Reason: ${reason}`,
          timestamp: new Date().toISOString(),
          resolved: false,
        });
        return `Electromagnetic Seal LOCKED for ${id}. Level 5 Alert Broadcasted.`;
      }
      return `Target ${id} not found in grid.`;
    },
  },
  REROUTE_DRIVER: {
    name: "reroute_driver",
    description:
      "Calculates new optimal path and pushes update to Courier App.",
    execute: async ({ courierId, reason }) => {
      const couriers = db.getCouriers();
      const courier = couriers.find((c) => c.id === courierId);
      if (courier) {
        db.addAnomaly({
          id: `LOG-${Math.floor(Math.random() * 1000)}`,
          type: "ROUTE_DEVIATION",
          severity: "INFO",
          courierId: courierId,
          description: `Agent 'Navigator' updated route. Optimization: ${reason}`,
          timestamp: new Date().toISOString(),
          resolved: true,
        });
        return `Route manifest updated for ${courier.name}. ETA improved by 12 mins.`;
      }
      return `Courier ${courierId} offline.`;
    },
  },
  NOTIFY_CUSTOMER: {
    name: "notify_customer",
    description:
      "Sends a transparency report via SMS/WhatsApp to the recipient.",
    execute: async ({ parcelId, message }) => {
      const parcel = db.getParcel(parcelId);
      if (parcel) {
        return `Verified WhatsApp message sent to ${parcel.recipient.name}: "${message}"`;
      }
      return `Recipient not found for ${parcelId}`;
    },
  },
};

// 2. Define the Agents
export interface AgentProfile {
  id: string;
  name: string;
  role: "SECURITY" | "LOGISTICS" | "COMMUNICATION";
  focus: string;
  color: string;
  active: boolean;
}

export const AGENTS: AgentProfile[] = [
  {
    id: "SEC-01",
    name: "Sentinel",
    role: "SECURITY",
    focus: "Loss Prevention & Theft",
    color: "bg-red-500",
    active: true,
  },
  {
    id: "LOG-01",
    name: "Navigator",
    role: "LOGISTICS",
    focus: "Traceability & Efficiency",
    color: "bg-blue-500",
    active: true,
  },
  {
    id: "COM-01",
    name: "Concierge",
    role: "COMMUNICATION",
    focus: "Trust & Transparency",
    color: "bg-green-500",
    active: true,
  },
];

// 3. Simulation Generator
// This fetches REAL data from mockDb to make the agents act on the actual system state
export const generateAgentActivity = (targetAgentId?: string) => {
  const parcels = db.getAllParcels();
  const couriers = db.getCouriers();

  // Fallback if lists are empty (though mockDb provides data)
  const randomParcel =
    parcels.length > 0
      ? parcels[Math.floor(Math.random() * parcels.length)]
      : ({ id: "YL-TEST-01", recipient: { name: "Test User" } } as any);
  const randomCourier =
    couriers.length > 0
      ? couriers[Math.floor(Math.random() * couriers.length)]
      : ({ id: "COU-TEST", name: "Test Driver", vehicleId: "VAN-00" } as any);

  const scenarios = [
    {
      agentId: "SEC-01",
      observation: `IoT Light Sensor on Parcel ${randomParcel.id} triggered (Lux > 500) while in transit.`,
      thought:
        "Unauthorized container access detected outside geofence. Immediate lockdown required.",
      tool: "LOCK_SMART_SEAL",
      params: {
        id: randomParcel.id,
        reason: "Potential Theft In Progress (Light Sensor)",
      },
    },
    {
      agentId: "LOG-01",
      observation: `Traffic congestion detected on N5 highway affecting courier ${randomCourier.name} (Vehicle ${randomCourier.vehicleId}).`,
      thought: "Projected delay +45 mins. Rerouting via N11 to maintain SLA.",
      tool: "REROUTE_DRIVER",
      params: { courierId: randomCourier.id, reason: "Traffic Optimization" },
    },
    {
      agentId: "COM-01",
      observation: `Parcel ${randomParcel.id} experienced shock > 4G (Drop Event).`,
      thought:
        "Proactive Trust Protocol: Inform customer of potential inspection to manage expectations.",
      tool: "NOTIFY_CUSTOMER",
      params: {
        parcelId: randomParcel.id,
        message: `We detected a bump during transit. We are inspecting your package for quality assurance before delivery.`,
      },
    },
  ];

  if (targetAgentId) {
    const specific = scenarios.find((s) => s.agentId === targetAgentId);
    if (specific) return specific;
  }

  return scenarios[Math.floor(Math.random() * scenarios.length)];
};
