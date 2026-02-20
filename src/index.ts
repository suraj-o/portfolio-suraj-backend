import "dotenv/config";
import express from "express";
import cors from "cors";
import dataRouter from "./routes/data.js";
import aiRouter from "./routes/ai.js";

const app = express();
const PORT = parseInt(process.env["PORT"] ?? "3001", 10);

// ─── Middleware ───
app.use(cors());
app.use(express.json());

// ─── Routes ───
app.use("/api/data", dataRouter);
app.use("/api/ai", aiRouter);

// ─── Health check ───
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Start server ───
app.listen(PORT, () => {
    console.log(`🚀 Portfolio backend running on http://localhost:${PORT}`);
    console.log(`   GET  /api/data   — portfolio data`);
    console.log(`   POST /api/ai     — AI agent`);
    console.log(`   GET  /api/health — health check`);
});
