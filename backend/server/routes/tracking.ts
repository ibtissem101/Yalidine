import { Router, Request, Response } from "express";
import prisma from "../prisma/client";

const router = Router();

// Track parcel by ID or RFID
router.get("/:identifier", async (req: Request, res: Response) => {
  try {
    const { identifier } = req.params;

    const parcel = await prisma.parcel.findFirst({
      where: {
        OR: [{ id: identifier }, { rfidTag: identifier }],
      },
      include: {
        courier: true,
        history: {
          orderBy: { timestamp: "desc" },
        },
      },
    });

    if (!parcel) {
      return res.status(404).json({ error: "Parcel not found" });
    }

    const tracking = {
      parcel: {
        id: parcel.id,
        rfidTag: parcel.rfidTag,
        status: parcel.status,
        recipientName: parcel.recipientName,
        recipientPhone: parcel.recipientPhone,
        recipientAddress: parcel.recipientAddress,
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
      },
      courier: parcel.courier
        ? {
            name: parcel.courier.name,
            phone: parcel.courier.phone,
            location: {
              lat: parcel.courier.currentLocationLat,
              lng: parcel.courier.currentLocationLng,
            },
          }
        : null,
      history: parcel.history,
    };

    res.json(tracking);
  } catch (error) {
    console.error("Error tracking parcel:", error);
    res.status(500).json({ error: "Failed to track parcel" });
  }
});

export default router;
