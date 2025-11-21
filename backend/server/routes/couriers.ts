import { Router, Request, Response } from "express";
import prisma from "../prisma/client";

const router = Router();

// Get all couriers
router.get("/", async (req: Request, res: Response) => {
  try {
    const couriers = await prisma.courier.findMany({
      include: {
        parcels: {
          where: {
            status: { not: "DELIVERED" },
          },
          select: {
            id: true,
            status: true,
            recipientName: true,
          },
        },
      },
    });

    const formattedCouriers = couriers.map((courier) => ({
      id: courier.id,
      name: courier.name,
      phone: courier.phone,
      vehicleType: courier.vehicleType,
      vehiclePlate: courier.vehiclePlate,
      currentLocation: {
        lat: courier.currentLocationLat,
        lng: courier.currentLocationLng,
      },
      status: courier.status,
      assignedParcels: courier.parcels.length,
      activeDeliveries: courier.parcels.map((p) => ({
        id: p.id,
        status: p.status,
        recipientName: p.recipientName,
      })),
    }));

    res.json(formattedCouriers);
  } catch (error) {
    console.error("Error fetching couriers:", error);
    res.status(500).json({ error: "Failed to fetch couriers" });
  }
});

// Get single courier
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const courier = await prisma.courier.findUnique({
      where: { id },
      include: {
        parcels: {
          where: { status: { not: "DELIVERED" } },
        },
      },
    });

    if (!courier) {
      return res.status(404).json({ error: "Courier not found" });
    }

    res.json({
      id: courier.id,
      name: courier.name,
      phone: courier.phone,
      vehicleType: courier.vehicleType,
      vehiclePlate: courier.vehiclePlate,
      currentLocation: {
        lat: courier.currentLocationLat,
        lng: courier.currentLocationLng,
      },
      status: courier.status,
      assignedParcels: courier.parcels.length,
    });
  } catch (error) {
    console.error("Error fetching courier:", error);
    res.status(500).json({ error: "Failed to fetch courier" });
  }
});

// Update courier location
router.patch("/:id/location", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { lat, lng } = req.body;

    await prisma.courier.update({
      where: { id },
      data: {
        currentLocationLat: lat,
        currentLocationLng: lng,
        updatedAt: new Date(),
      },
    });

    res.json({ success: true, message: "Location updated" });
  } catch (error) {
    console.error("Error updating location:", error);
    res.status(500).json({ error: "Failed to update location" });
  }
});

// Update courier status
router.patch("/:id/status", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await prisma.courier.update({
      where: { id },
      data: {
        status,
        updatedAt: new Date(),
      },
    });

    res.json({ success: true, message: "Status updated" });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ error: "Failed to update status" });
  }
});

export default router;
