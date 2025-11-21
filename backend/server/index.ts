import express, { Request, Response } from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { createServer } from "http";
import { Server } from "socket.io";
import prisma from "./prisma/client";
import { GoogleGenAI } from "@google/genai";

// Import API Routes
import securityRoutes from "./routes/security";
import parcelsRoutes from "./routes/parcels";
import couriersRoutes from "./routes/couriers";
import trackingRoutes from "./routes/tracking";
import analyticsRoutes from "./routes/analytics";

// Initialize App & Socket.io
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

const PORT = process.env.PORT || 5000;

// Initialize Gemini (Server-Side)
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

app.use(cors());
app.use(bodyParser.json());

// Mount API Routes
app.use("/api/security", securityRoutes);
app.use("/api/parcels", parcelsRoutes);
app.use("/api/couriers", couriersRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api/analytics", analyticsRoutes);

// Health check endpoint
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "Yalidine API Server Running" });
});

// --- WEBSOCKETS ---
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});

// --- SPECIAL ENDPOINTS (TODO: Move to dedicated route files) ---

// IOT Telemetry Endpoint
app.post("/api/iot", async (req: Request, res: Response) => {
  const { parcelId, temp, shock, light } = req.body;
  try {
    await prisma.iotTelemetry.create({
      data: {
        parcelId: parcelId,
        temperature: temp,
        shockG: shock,
        lightLux: light,
      },
    });

    // Check for anomalies immediately (Agent Logic)
    if (light > 100) {
      io.emit("anomaly_alert", {
        type: "SECURITY_BREACH",
        message: `Parcel ${parcelId} opened in transit! Light: ${light} lux.`,
        severity: "CRITICAL",
      });
    }

    io.emit("telemetry_update", { parcelId, temp, shock, light });
    res.status(201).json({ message: "Telemetry received" });
  } catch (err) {
    res.status(500).json({ error: "IoT Ingest Failed" });
  }
});

// Agentic AI Endpoint
app.post("/api/agent/run", async (req: Request, res: Response) => {
  const { agentName, prompt } = req.body;

  try {
    if (!process.env.API_KEY) throw new Error("No API Key");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are ${agentName}, an autonomous logistics agent. 
            Analyze this system state: ${prompt}. 
            Return a JSON action: { "action": "LOCK" | "REROUTE" | "NOTIFY", "reason": "..." }`,
    });

    const result = response.text;

    await prisma.agentLog.create({
      data: {
        agentName: agentName,
        action: "REASONING",
        result: result,
      },
    });

    res.json({ result });
  } catch (e) {
    res.status(500).json({ error: "Agent execution failed" });
  }
});

// Chatbot Query Engine (Natural Language to SQL)
app.post("/api/query", async (req: Request, res: Response) => {
  const { userQuestion } = req.body;

  if (!process.env.API_KEY) {
    return res.status(503).json({ answer: "AI Service Unavailable (No Key)" });
  }

  try {
    const sqlGen = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Convert natural language to SQL for Postgres.
            Tables: parcels(id, status, sender_name, recipient_name), couriers(name, vehicle_id).
            Question: "${userQuestion}"
            Return ONLY the raw SQL query. No markdown.`,
    });

    const sql = sqlGen.text
      ?.replace(/```sql/g, "")
      .replace(/```/g, "")
      .trim();
    if (!sql) throw new Error("Failed to generate SQL");

    // Execute SQL using Prisma raw query
    const dbResult = await prisma.$queryRawUnsafe(sql);

    const answerGen = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Data: ${JSON.stringify(
        dbResult
      )}. User Question: "${userQuestion}". Summarize the answer.`,
    });

    res.json({ answer: answerGen.text, sql });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Query processing failed" });
  }
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
