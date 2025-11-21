import { Router, Request, Response } from "express";
import prisma from "../prisma/client";

const router = Router();

// Get all parcels with optional filtering
router.get("/", async (req: Request, res: Response) => {
  try {
    const { status, search } = req.query;

    const where: any = {};

    if (status) {
      where.status = status as string;
    }

    if (search) {
      where.OR = [
        { id: { contains: search as string, mode: "insensitive" } },
        { recipientName: { contains: search as string, mode: "insensitive" } },
      ];
    }

    const parcels = await prisma.parcel.findMany({
      where,
      include: {
        courier: true,
        telemetry: {
          orderBy: { timestamp: "desc" },
          take: 10,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedParcels = parcels.map((p) => ({
      id: p.id,
      rfidTag: p.rfidTag,
      status: p.status,
      recipientName: p.recipientName,
      recipientPhone: p.recipientPhone,
      recipientAddress: p.recipientAddress,
      weight: p.weight,
      dimensions: p.dimensions,
      currentLocation: {
        lat: p.currentLocationLat,
        lng: p.currentLocationLng,
        name: p.currentLocationName,
      },
      destination: {
        lat: p.destinationLat,
        lng: p.destinationLng,
        address: p.recipientAddress,
      },
      assignedCourierId: p.assignedCourierId,
      courierName: p.courier?.name,
      courierPhone: p.courier?.phone,
      assignedToManifest: p.assignedToManifest,
      telemetry: p.telemetry.map((t) => ({
        temperature: t.temperature,
        humidity: t.humidity,
        shock_g: t.shockG,
        light_lux: t.lightLux,
        is_seal_broken: t.isSealBroken,
        timestamp: t.timestamp,
      })),
      notes: p.notes,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }));

    res.json(formattedParcels);
  } catch (error) {
    console.error("Error fetching parcels:", error);
    res.status(500).json({ error: "Failed to fetch parcels" });
  }
});

// Get single parcel by ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const parcel = await prisma.parcel.findUnique({
      where: { id },
      include: {
        courier: true,
        telemetry: {
          orderBy: { timestamp: "desc" },
        },
      },
    });

    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    res.json({
      id: parcel.id,
      rfidTag: parcel.rfidTag,
      status: parcel.status,
      recipientName: parcel.recipientName,
      recipientPhone: parcel.recipientPhone,
      recipientAddress: parcel.recipientAddress,
      weight: parcel.weight,
      dimensions: parcel.dimensions,
      currentLocation: {
        lat: parcel.currentLocationLat,
        lng: parcel.currentLocationLng,
        name: parcel.currentLocationName,
      },
      destination: {
        lat: parcel.destinationLat,
        lng: parcel.destinationLng,
        address: parcel.recipientAddress,
      },
      assignedCourierId: parcel.assignedCourierId,
      courierName: parcel.courier?.name,
      courierPhone: parcel.courier?.phone,
      assignedToManifest: parcel.assignedToManifest,
      telemetry: parcel.telemetry,
      notes: parcel.notes,
      createdAt: parcel.createdAt,
      updatedAt: parcel.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching parcel:", error);
    res.status(500).json({ error: "Failed to fetch parcel" });
  }
});

// Create new parcel
router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      rfidTag,
      recipientName,
      recipientPhone,
      recipientAddress,
      weight,
      dimensions,
      destinationLat,
      destinationLng,
    } = req.body;

    const parcel = await prisma.parcel.create({
      data: {
        id: `YL-${Math.floor(Math.random() * 1000000000)
          .toString()
          .padStart(9, "0")}DZ`,
        rfidTag,
        status: "REGISTERED",
        recipientName,
        recipientPhone,
        recipientAddress,
        weight: parseFloat(weight),
        dimensions,
        currentLocationLat: 36.7528,
        currentLocationLng: 3.042,
        currentLocationName: "Warehouse - Inbound",
        destinationLat: parseFloat(destinationLat),
        destinationLng: parseFloat(destinationLng),
        assignedToManifest: false,
      },
    });

    res.status(201).json(parcel);
  } catch (error) {
    console.error("Error creating parcel:", error);
    res.status(500).json({ error: "Failed to create parcel" });
  }
});

// Update parcel status
router.patch("/:id/status", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes, location } = req.body;

    await prisma.parcel.update({
      where: { id },
      data: {
        status,
        notes: notes || undefined,
        currentLocationName: location || undefined,
        updatedAt: new Date(),
      },
    });

    // Log history
    await prisma.parcelHistory.create({
      data: {
        parcelId: id,
        status,
        location: location || "Unknown",
        notes: notes || "",
        timestamp: new Date(),
      },
    });

    res.json({ success: true, message: "Parcel status updated" });
  } catch (error) {
    console.error("Error updating parcel:", error);
    res.status(500).json({ error: "Failed to update parcel" });
  }
});

// Get parcel history
router.get("/:id/history", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const history = await prisma.parcelHistory.findMany({
      where: { parcelId: id },
      orderBy: { timestamp: "desc" },
    });

    res.json(history);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ error: "Failed to fetch parcel history" });
  }
});

export default router;
