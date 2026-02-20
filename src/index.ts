import "dotenv/config";
import express from "express";
import cors from "cors";
import dataRouter from "./routes/data.js";
import aiRouter from "./routes/ai.js";

const app = express();
const PORT = parseInt(process.env["PORT"] ?? "3001", 10);

// ─── CORS origin whitelist ───
const ALLOWED_ORIGINS = [
    "http://localhost:5173",           // Vite dev
    "http://localhost:4173",           // Vite preview
    process.env["FRONTEND_URL"],       // Production URL (set in .env)
].filter(Boolean) as string[];

app.use(
    cors({
        origin(origin, callback) {
            // Allow requests with no origin (curl, Postman, server-to-server)
            if (!origin) return callback(null, true);
            if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
            callback(new Error(`Origin ${origin} not allowed by CORS`));
        },
        credentials: true,
    })
);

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
    console.log(`   Allowed origins: ${ALLOWED_ORIGINS.join(", ")}`);
});
