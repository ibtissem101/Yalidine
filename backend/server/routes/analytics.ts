import { Router, Request, Response } from "express";
import prisma from "../prisma/client";

const router = Router();

// Get dashboard analytics
router.get("/dashboard", async (req: Request, res: Response) => {
  try {
    const [inTransit, delivered, registered, exceptions, totalParcels] =
      await Promise.all([
        prisma.parcel.count({ where: { status: "IN_TRANSIT" } }),
        prisma.parcel.count({ where: { status: "DELIVERED" } }),
        prisma.parcel.count({ where: { status: "REGISTERED" } }),
        prisma.parcel.count({ where: { status: "EXCEPTION" } }),
        prisma.parcel.count(),
      ]);

    const [activeCouriers, idleCouriers, totalCouriers] = await Promise.all([
      prisma.courier.count({ where: { status: "ACTIVE" } }),
      prisma.courier.count({ where: { status: "IDLE" } }),
      prisma.courier.count(),
    ]);

    const unresolvedAnomalies = await prisma.anomaly.count({
      where: { resolved: false },
    });

    const recentActivity = await prisma.parcelHistory.findMany({
      orderBy: { timestamp: "desc" },
      take: 10,
    });

    res.json({
      parcels: {
        inTransit,
        delivered,
        registered,
        exceptions,
        total: totalParcels,
      },
      couriers: {
        active: activeCouriers,
        idle: idleCouriers,
        total: totalCouriers,
      },
      security: {
        unresolvedAnomalies,
      },
      recentActivity,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default router;
