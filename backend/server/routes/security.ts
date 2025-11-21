import { Router, Request, Response } from "express";
import prisma from "../prisma/client";

const router = Router();

// Get all security events (threats detected from parcels and telemetry)
router.get("/events", async (req: Request, res: Response) => {
  try {
    // Get parcels with their latest telemetry
    const parcels = await prisma.parcel.findMany({
      where: {
        status: { not: "DELIVERED" },
      },
      include: {
        telemetry: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
    });

    // Get unresolved security anomalies
    const anomalies = await prisma.anomaly.findMany({
      where: {
        resolved: false,
        type: "SECURITY_BREACH",
      },
      orderBy: { timestamp: "desc" },
    });

    const events: any[] = [];

    // Check parcels for security threats
    parcels.forEach((parcel) => {
      const latestTelemetry = parcel.telemetry[0];

      if (!latestTelemetry) return;

      // Seal broken detection
      if (latestTelemetry.isSealBroken) {
        events.push({
          id: `SEAL-${parcel.id}`,
          type: "SEAL_BROKEN",
          severity: "CRITICAL",
          location: {
            lat: parcel.currentLocationLat,
            lng: parcel.currentLocationLng,
            name: parcel.currentLocationName,
          },
          timestamp: latestTelemetry.timestamp,
          description: `Tamper-evident seal broken on parcel ${parcel.id}`,
          parcelId: parcel.id,
          tagId: parcel.rfidTag,
        });
      }

      // Light exposure (box opened)
      if (latestTelemetry.lightLux && latestTelemetry.lightLux > 100) {
        events.push({
          id: `LIGHT-${parcel.id}`,
          type: "LIGHT_EXPOSURE",
          severity: "MEDIUM",
          location: {
            lat: parcel.currentLocationLat,
            lng: parcel.currentLocationLng,
            name: parcel.currentLocationName,
          },
          timestamp: latestTelemetry.timestamp,
          description: `Unexpected light exposure detected (${Math.floor(
            latestTelemetry.lightLux
          )} lux) - Possible unauthorized opening`,
          parcelId: parcel.id,
          tagId: parcel.rfidTag,
        });
      }

      // Shock detection
      if (latestTelemetry.shockG && latestTelemetry.shockG > 2.0) {
        events.push({
          id: `SHOCK-${parcel.id}`,
          type: "SHOCK_DETECTED",
          severity: "HIGH",
          location: {
            lat: parcel.currentLocationLat,
            lng: parcel.currentLocationLng,
            name: parcel.currentLocationName,
          },
          timestamp: latestTelemetry.timestamp,
          description: `High impact shock detected (${latestTelemetry.shockG.toFixed(
            1
          )}G) - Potential drop or rough handling`,
          parcelId: parcel.id,
          tagId: parcel.rfidTag,
        });
      }
    });

    // Add anomalies as security events
    anomalies.forEach((anomaly) => {
      events.push({
        id: anomaly.id,
        type: "UNAUTHORIZED_TAG",
        severity:
          anomaly.severity === "CRITICAL"
            ? "CRITICAL"
            : anomaly.severity === "WARNING"
            ? "HIGH"
            : "MEDIUM",
        location: {
          lat: 36.7528,
          lng: 3.042,
          name: "Warehouse",
        },
        timestamp: anomaly.timestamp,
        description: anomaly.description,
        parcelId: anomaly.parcelId,
        anomalyId: anomaly.id,
      });
    });

    res.json(events);
  } catch (error) {
    console.error("Error fetching security events:", error);
    res.status(500).json({ error: "Failed to fetch security events" });
  }
});

// Get security stats
router.get("/stats", async (req: Request, res: Response) => {
  try {
    const count = await prisma.parcel.count({
      where: {
        status: { not: "DELIVERED" },
      },
    });

    res.json({
      activeParcels: count,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Quarantine a parcel
router.post("/quarantine/:parcelId", async (req: Request, res: Response) => {
  try {
    const { parcelId } = req.params;

    await prisma.parcel.update({
      where: { id: parcelId },
      data: {
        status: "EXCEPTION",
        notes: "QUARANTINE - Security Hold",
        updatedAt: new Date(),
      },
    });

    // Log the action
    await prisma.parcelHistory.create({
      data: {
        parcelId,
        status: "EXCEPTION",
        location: "QUARANTINE",
        notes: "Security quarantine initiated",
        timestamp: new Date(),
      },
    });

    res.json({ success: true, message: "Parcel quarantined successfully" });
  } catch (error) {
    console.error("Error quarantining parcel:", error);
    res.status(500).json({ error: "Failed to quarantine parcel" });
  }
});

// Disable RFID tag
router.post("/disable-tag/:parcelId", async (req: Request, res: Response) => {
  try {
    const { parcelId } = req.params;

    const parcel = await prisma.parcel.findUnique({ where: { id: parcelId } });
    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    await prisma.parcel.update({
      where: { id: parcelId },
      data: {
        status: "EXCEPTION",
        rfidTag: `${parcel.rfidTag}-DISABLED`,
        notes: "TAG DISABLED - Security Protocol",
        updatedAt: new Date(),
      },
    });

    res.json({ success: true, message: "RFID tag disabled successfully" });
  } catch (error) {
    console.error("Error disabling tag:", error);
    res.status(500).json({ error: "Failed to disable tag" });
  }
});

// Seed test security data (for demo purposes)
router.post("/seed-test-data", async (req: Request, res: Response) => {
  try {
    console.log('🔒 Seeding security test data...');

    // Create sample parcels with security issues
    const parcel1 = await prisma.parcel.create({
      data: {
        id: 'YD7B3C1A',
        rfidTag: 'YD7B3C1A',
        recipientName: 'Ahmed Benali',
        recipientAddress: 'Gate 14, Warehouse Complex',
        recipientPhone: '+213555123456',
        status: 'IN_TRANSIT',
        weight: 2.5,
        dimensions: '30x20x15cm',
        currentLocationLat: 36.7528,
        currentLocationLng: 3.042,
        currentLocationName: 'Gate 14',
        destinationLat: 36.7638,
        destinationLng: 3.0588,
      },
    });

    const parcel2 = await prisma.parcel.create({
      data: {
        id: 'Y09F8E2D',
        rfidTag: 'Y09F8E2D',
        recipientName: 'Fatima Khelifi',
        recipientAddress: 'Warehouse Sector B',
        recipientPhone: '+213555234567',
        status: 'IN_TRANSIT',
        weight: 5.0,
        dimensions: '40x30x20cm',
        currentLocationLat: 36.7518,
        currentLocationLng: 3.0425,
        currentLocationName: 'Warehouse Sector B',
        destinationLat: 36.7638,
        destinationLng: 3.0588,
      },
    });

    const parcel3 = await prisma.parcel.create({
      data: {
        id: 'YE4A5B6C',
        rfidTag: 'YE4A5B6C',
        recipientName: 'Omar Mansouri',
        recipientAddress: 'Loading Bay 3',
        recipientPhone: '+213555345678',
        status: 'IN_TRANSIT',
        weight: 1.8,
        dimensions: '25x15x10cm',
        currentLocationLat: 36.7525,
        currentLocationLng: 3.0415,
        currentLocationName: 'Loading Bay 3',
        destinationLat: 36.7638,
        destinationLng: 3.0588,
      },
    });

    // 1. Unauthorized Tag Duplication (CRITICAL anomaly)
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcel1.id,
        temperature: 22.5,
        humidity: 45,
        isSealBroken: false,
        lightLux: 50,
        shockG: 0.5,
      },
    });

    await prisma.anomaly.create({
      data: {
        parcelId: parcel1.id,
        type: 'SECURITY_BREACH',
        severity: 'CRITICAL',
        description: `Unauthorized Tag Duplication - Tag ID ${parcel1.rfidTag} detected at Gate 14.`,
        resolved: false,
      },
    });

    // 2. Tag Removed / Seal Broken (CRITICAL)
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcel2.id,
        temperature: 23.0,
        humidity: 50,
        isSealBroken: true,
        lightLux: 150,
        shockG: 1.2,
      },
    });

    await prisma.anomaly.create({
      data: {
        parcelId: parcel2.id,
        type: 'SECURITY_BREACH',
        severity: 'CRITICAL',
        description: `Tag Removed from Asset - Tag ID ${parcel2.rfidTag} for high-value cargo went offline.`,
        resolved: false,
      },
    });

    // 3. High Shock Detection (HIGH severity)
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcel3.id,
        temperature: 21.8,
        humidity: 48,
        isSealBroken: false,
        lightLux: 40,
        shockG: 2.5,
      },
    });

    res.json({
      success: true,
      message: 'Test security data seeded successfully',
      parcels: [parcel1.id, parcel2.id, parcel3.id],
    });
  } catch (error) {
    console.error("Error seeding test data:", error);
    res.status(500).json({ error: "Failed to seed test data" });
  }
});

export default router;
